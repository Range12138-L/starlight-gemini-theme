#!/usr/bin/env sh
set -eu

PLUGIN_ID="starlight-gemini-theme"
TARGET_DIR="${HOME}/.gemini/config/plugins/${PLUGIN_ID}"

echo "Uninstalling Starlight Gemini Light..."

if command -v node >/dev/null 2>&1 && [ -f "${TARGET_DIR}/runtime/inject.js" ]; then
  node "${TARGET_DIR}/runtime/inject.js" --remove >/dev/null 2>&1 || true
fi

if [ "$(uname -s)" = "Darwin" ]; then
  LOCK_FILE="${HOME}/Library/Application Support/Antigravity/.starlight-gemini-watcher.lock.json"
else
  LOCK_FILE="${XDG_CONFIG_HOME:-${HOME}/.config}/Antigravity/.starlight-gemini-watcher.lock.json"
fi

if [ -f "${LOCK_FILE}" ]; then
  PID="$(sed -n 's/.*"pid":[[:space:]]*\([0-9]*\).*/\1/p' "${LOCK_FILE}" || true)"
  if [ -n "${PID}" ]; then
    kill "${PID}" >/dev/null 2>&1 || true
  fi
  rm -f "${LOCK_FILE}"
fi

if [ -d "${TARGET_DIR}" ]; then
  rm -rf "${TARGET_DIR}"
  echo "[OK] Removed ${TARGET_DIR}"
else
  echo "[INFO] Plugin directory not found: ${TARGET_DIR}"
fi
