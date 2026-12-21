// Independent CDP injector for Starlight Gemini Theme v2.4.0 (zero changes to Claude Studio).
// Uses Node >= 22 built-in fetch & WebSocket (zero external dependencies).

const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const BUNDLE_FILE = path.join(__dirname, 'browser-bundle.js');
const RIG_DIR = path.join(ROOT_DIR, 'assets', 'mascot-rig');
const PARTS_DIR = path.join(RIG_DIR, 'parts');
const MANIFEST_FILE = path.join(RIG_DIR, 'rig-manifest.json');
const APP_DATA = process.platform === 'darwin'
  ? path.join(os.homedir(), 'Library', 'Application Support')
  : process.platform === 'win32'
  ? process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming')
  : process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config');
const PORT_FILE = path.join(APP_DATA, 'Antigravity', 'DevToolsActivePort');

let cachedPayload = null;
let cachedStamp = '';

function buildInjectionScript() {
  const bStat = fs.statSync(BUNDLE_FILE);
  const mStat = fs.existsSync(MANIFEST_FILE) ? fs.statSync(MANIFEST_FILE) : { mtimeMs: 0 };
  const stamp = `${bStat.mtimeMs}:${mStat.mtimeMs}`;
  if (cachedPayload && cachedStamp === stamp) return cachedPayload;

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
  const parts = {};
  for (const poseSpec of Object.values(manifest)) {
    for (const bone of poseSpec.bones || []) {
      if (bone.src && !parts[bone.src]) {
        const fp = path.join(PARTS_DIR, bone.src);
        if (fs.existsSync(fp)) {
          parts[bone.src] = `data:image/webp;base64,${fs.readFileSync(fp).toString('base64')}`;
        }
      }
    }
  }
  const rigData = { manifest, parts };
  const raw = fs.readFileSync(BUNDLE_FILE, 'utf8');
  cachedPayload = raw.replace('/*__SG_RIG_DATA__*/ {}', JSON.stringify(rigData));
  cachedStamp = stamp;
  return cachedPayload;
}

function readCdpPort() {
  try {
    const raw = fs.readFileSync(PORT_FILE, 'utf8').trim().split(/\r?\n/)[0];
    const port = parseInt(raw, 10);
    if (Number.isInteger(port) && port > 0 && port < 65536) return port;
  } catch {}
  return null;
}

async function listPageTargets(port) {
  const res = await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(2500) });
  if (!res.ok) return [];
  const list = await res.json();
  if (!Array.isArray(list)) return [];
  return list.filter((t) => {
    if (!t || t.type !== 'page' || !t.webSocketDebuggerUrl) return false;
    const url = String(t.url || '');
    if (!/^https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?\//i.test(url)) return false;
    return true;
  });
}

function evalInTarget(wsUrl, expression) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        try { ws.close(); } catch {}
        reject(new Error('CDP evaluate timeout'));
      }
    }, 6000);

    ws.addEventListener('open', () => {
      ws.send(JSON.stringify({
        id: 1,
        method: 'Runtime.evaluate',
        params: {
          expression,
          returnByValue: true,
          awaitPromise: false,
        },
      }));
    });

    ws.addEventListener('message', (ev) => {
      try {
        const msg = JSON.parse(String(ev.data));
        if (msg.id === 1 && !settled) {
          settled = true;
          clearTimeout(timer);
          try { ws.close(); } catch {}
          if (msg.result?.exceptionDetails) {
            reject(new Error(msg.result.exceptionDetails.text || 'Runtime exception'));
          } else {
            resolve(msg.result?.result?.value);
          }
        }
      } catch {}
    });

    ws.addEventListener('error', (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(err);
      }
    });
  });
}

async function injectAll({ force = false } = {}) {
  const port = readCdpPort();
  if (!port) return { ok: false, reason: 'no-cdp-port', injected: 0 };
  const targets = await listPageTargets(port);
  const script = buildInjectionScript();
  let injected = 0;
  let skipped = 0;

  for (const t of targets) {
    try {
      const check = await evalInTarget(
        t.webSocketDebuggerUrl,
        `({ isHost: Boolean(document.querySelector('.surface-composer-card, [data-testid="agent-input-box"], .agy-shell, .agy-home')), ver: window.__starlightGeminiVersion || '' })`
      );
      if (!check || !check.isHost) continue;
      if (check.ver === '2.4.0' && !force) {
        skipped++;
        continue;
      }
      await evalInTarget(t.webSocketDebuggerUrl, script);
      injected++;
    } catch {}
  }
  return { ok: true, port, targets: targets.length, injected, skipped };
}

async function removeAll() {
  const port = readCdpPort();
  if (!port) return { ok: false, removed: 0 };
  const targets = await listPageTargets(port);
  let removed = 0;
  for (const t of targets) {
    try {
      const did = await evalInTarget(
        t.webSocketDebuggerUrl,
        `typeof window.__starlightGeminiCleanup === 'function' ? (window.__starlightGeminiCleanup(), true) : false`
      );
      if (did) removed++;
    } catch {}
  }
  return { ok: true, removed };
}

module.exports = { injectAll, removeAll, readCdpPort };

if (require.main === module) {
  const isRemove = process.argv.includes('--remove');
  const force = process.argv.includes('--force') || !isRemove;
  (isRemove ? removeAll() : injectAll({ force }))
    .then((res) => console.log(JSON.stringify(res)))
    .catch((err) => {
      console.error(err?.message || err);
      process.exit(1);
    });
}
