// Detached single-instance background CDP watcher for Starlight Gemini Theme.
// Stays alive across closing/reopening Antigravity windows from the taskbar/tray,
// hot-reloads inject.js whenever updated on disk, and exits cleanly when Antigravity exits
// or when the starlight-gemini-theme plugin is disabled.

const fs = require('fs');
const os = require('os');
const path = require('path');

const PLUGIN_NAME = 'starlight-gemini-theme';
const PLUGIN_DIR_NAME = path.basename(path.resolve(__dirname, '..'));
const APP_DATA = process.platform === 'darwin'
  ? path.join(os.homedir(), 'Library', 'Application Support')
  : process.platform === 'win32'
  ? process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming')
  : process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config');
const LOCK_FILE = path.join(APP_DATA, 'Antigravity', '.starlight-gemini-watcher.lock.json');
const HOST_CONFIG = path.join(os.homedir(), '.gemini', 'config', 'config.json');
const INJECT_PATH = path.join(__dirname, 'inject.js');

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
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

function acquireLock() {
  const replace = process.argv.includes('--replace');
  try {
    if (fs.existsSync(LOCK_FILE)) {
      const prev = JSON.parse(fs.readFileSync(LOCK_FILE, 'utf8'));
      if (prev && prev.pid && prev.pid !== process.pid && isPidAlive(prev.pid)) {
        if (replace) {
          try { process.kill(prev.pid, 'SIGTERM'); } catch {}
        } else {
          return false;
        }
      }
    }
  } catch {}
  try {
    fs.mkdirSync(path.dirname(LOCK_FILE), { recursive: true });
    fs.writeFileSync(LOCK_FILE, JSON.stringify({ pid: process.pid, startedAt: Date.now() }), 'utf8');
  } catch {}
  return true;
}

function releaseLock() {
  try {
    if (fs.existsSync(LOCK_FILE)) {
      const cur = JSON.parse(fs.readFileSync(LOCK_FILE, 'utf8'));
      if (cur && cur.pid === process.pid) fs.unlinkSync(LOCK_FILE);
    }
  } catch {}
}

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

if (!acquireLock()) {
  process.exit(0);
}

let missingPortSince = 0;
let busy = false;

async function tick() {
  if (busy) return;
  busy = true;
  try {
    const api = getFreshInjectApi();
    if (!isPluginEnabled()) {
      try { await api.removeAll(); } catch {}
      releaseLock();
      process.exit(0);
    }
    const res = await api.injectAll({ force: false });
    if (!res || !res.ok) {
      if (!missingPortSince) missingPortSince = Date.now();
      // If Antigravity completely exited (no reachable CDP port for 45s), exit cleanly with 0 orphans
      if (Date.now() - missingPortSince > 45000) {
        releaseLock();
        process.exit(0);
      }
    } else {
      missingPortSince = 0;
    }
  } catch {
    if (!missingPortSince) missingPortSince = Date.now();
    if (Date.now() - missingPortSince > 45000) {
      releaseLock();
      process.exit(0);
    }
  } finally {
    busy = false;
  }
}

process.on('SIGTERM', () => { releaseLock(); process.exit(0); });
process.on('SIGINT', () => { releaseLock(); process.exit(0); });
process.on('exit', releaseLock);

tick();
setInterval(tick, 2000);
