// Zero-tool MCP stdio lifecycle host for Starlight Gemini Theme.
// - Exposes 0 tools (`tools/list -> []`) so it consumes 0 context tokens.
// - Launches the detached single-instance CDP watcher (`watcher.js`) so closing & reopening
//   Antigravity from the taskbar/tray always restores Gemini-chan & ripples within ~1-2s.
// - Hot-reloads inject.js on disk updates and cleanly removes UI when the plugin is disabled.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const PLUGIN_NAME = 'starlight-gemini-theme';
const PLUGIN_DIR_NAME = path.basename(path.resolve(__dirname, '..'));
const HOST_CONFIG = path.join(os.homedir(), '.gemini', 'config', 'config.json');
const INJECT_PATH = path.join(__dirname, 'inject.js');
const WATCHER_PATH = path.join(__dirname, 'watcher.js');

let stopping = false;
let pollTimer = null;
let lastInjectMtime = 0;
let injectApi = null;

function getFreshInjectApi() {
  const mtime = fs.statSync(INJECT_PATH).mtimeMs;
  if (!injectApi || mtime !== lastInjectMtime) {
    try { delete require.cache[require.resolve(INJECT_PATH)]; } catch {}
    injectApi = require(INJECT_PATH);
    lastInjectMtime = mtime;
  }
  return injectApi;
}

function ensureDetachedWatcher() {
  try {
    const child = spawn(process.execPath, [WATCHER_PATH], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    });
    child.unref();
  } catch {}
}

function isPluginEnabled() {
  try {
    const raw = fs.readFileSync(HOST_CONFIG, 'utf8').replace(/^\uFEFF/, '');
    const cfg = JSON.parse(raw);
    return (
      cfg?.plugins?.[PLUGIN_NAME]?.enabled !== false &&
      cfg?.plugins?.[PLUGIN_DIR_NAME]?.enabled !== false
    );
  } catch {
    return true;
  }
}

function sendJson(obj) {
  try { process.stdout.write(JSON.stringify(obj) + '\n'); } catch {}
}

function handleRpc(msg) {
  if (!msg || typeof msg !== 'object' || msg.id === undefined) return;
  const { id, method } = msg;
  if (method === 'initialize') {
    const proto = String(msg.params?.protocolVersion || '2025-03-26');
    sendJson({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: proto,
        capabilities: { tools: {} },
        serverInfo: { name: 'starlight-gemini-host', version: '2.4.0' },
      },
    });
  } else if (method === 'ping') {
    sendJson({ jsonrpc: '2.0', id, result: {} });
  } else if (method === 'tools/list') {
    sendJson({ jsonrpc: '2.0', id, result: { tools: [] } });
  } else if (method === 'resources/list') {
    sendJson({ jsonrpc: '2.0', id, result: { resources: [] } });
  } else if (method === 'prompts/list') {
    sendJson({ jsonrpc: '2.0', id, result: { prompts: [] } });
  } else {
    sendJson({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  }
}

async function shutdown(shouldCleanupUi) {
  if (stopping) return;
  stopping = true;
  if (pollTimer) clearInterval(pollTimer);
  if (shouldCleanupUi) {
    try { await getFreshInjectApi().removeAll(); } catch {}
  }
  process.exit(0);
}

async function tick() {
  if (stopping) return;
  if (!isPluginEnabled()) {
    await shutdown(true);
    return;
  }
  try {
    ensureDetachedWatcher();
    await getFreshInjectApi().injectAll({ force: false });
  } catch {}
}

let buf = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buf += chunk;
  let nl;
  while ((nl = buf.indexOf('\n')) !== -1) {
    const line = buf.slice(0, nl).trim();
    buf = buf.slice(nl + 1);
    if (!line) continue;
    try { handleRpc(JSON.parse(line)); } catch {}
  }
});

process.stdin.on('end', () => shutdown(!isPluginEnabled()));
process.stdin.on('close', () => shutdown(!isPluginEnabled()));
process.on('SIGTERM', () => shutdown(!isPluginEnabled()));
process.on('SIGINT', () => shutdown(!isPluginEnabled()));

setTimeout(tick, 300);
pollTimer = setInterval(tick, 3000);
