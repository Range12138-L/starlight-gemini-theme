#!/usr/bin/env sh
set -eu

PLUGIN_ID="starlight-gemini-theme"
SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
TARGET_DIR="${HOME}/.gemini/config/plugins/${PLUGIN_ID}"

echo "============================================================"
echo "  Starlight Gemini Light - Antigravity Plugin Installer"
echo "============================================================"
echo "Source : ${SCRIPT_DIR}"
echo "Target : ${TARGET_DIR}"
echo ""

mkdir -p "${TARGET_DIR}/assets"

for f in plugin.json mcp_config.json README.md LICENSE; do
  if [ -f "${SCRIPT_DIR}/${f}" ]; then
    cp -f "${SCRIPT_DIR}/${f}" "${TARGET_DIR}/${f}"
  fi
done

if [ -f "${SCRIPT_DIR}/assets/logo.svg" ]; then
  cp -f "${SCRIPT_DIR}/assets/logo.svg" "${TARGET_DIR}/assets/logo.svg"
fi

for d in themes runtime assets/wallpapers assets/mascot-rig; do
  if [ -d "${SCRIPT_DIR}/${d}" ]; then
    rm -rf "${TARGET_DIR}/${d}"
    mkdir -p "$(dirname "${TARGET_DIR}/${d}")"
    cp -R "${SCRIPT_DIR}/${d}" "${TARGET_DIR}/${d}"
  fi
done

echo "[OK] Plugin files installed to ${TARGET_DIR}"

if command -v node >/dev/null 2>&1; then
  if node "${TARGET_DIR}/runtime/inject.js" --force >/dev/null 2>&1; then
    nohup node "${TARGET_DIR}/runtime/watcher.js" --replace >/dev/null 2>&1 &
    echo "[OK] Active Antigravity CDP detected; live runtime injected!"
  fi
fi

echo ""
echo "Next steps in Antigravity:"
echo "  1. Enable '星穹晨雾 · Starlight Gemini Light' under Plugins / Customizations (restart if newly added)."
echo "  2. Select '星穹晨雾 · Starlight Gemini' under Settings -> Appearance -> Preset (or click Apply on the plugin page)."
echo "  3. Launch Antigravity with '--remote-debugging-port=0' to enable the animated mascot, ripples, and meteors."
