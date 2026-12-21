<p align="center">
  <img src="./assets/preview/banner.svg" alt="Starlight Gemini Light" width="880" />
</p>

<h1 align="center">Starlight Gemini Light (星穹晨雾)</h1>

<p align="center">
  <strong>An Atmospheric Light Starry Theme &amp; Animated Multi-Bone Chibi Gemini-chan Companion Plugin for Google Antigravity</strong>
</p>

<p align="center">
  <a href="./README.md">简体中文</a> | English
</p>

<p align="center">
  <img alt="Version" src="https://img.shields.io/badge/Version-2.4.0-4D6BFE?style=flat-square" />
  <img alt="Platform" src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-6D4EC9?style=flat-square" />
  <img alt="Zero Deps" src="https://img.shields.io/badge/Dependencies-Zero_(Node_22%2B)-147D59?style=flat-square" />
  <a href="./LICENSE"><img alt="License" src="https://img.shields.io/badge/License-MIT-F04E80?style=flat-square" /></a>
</p>

---

## ✨ Highlights

### 1. Atmospheric Light Starlight Theme (Native `/theme` Layer)
- **Clean, Eye-Friendly Reading Column**: A 13-stop Gaussian bell-curve veil (`#F6F8FE`) smoothly feathers into the starry wings with zero harsh borders.
- **Seamless Sidebar Fusion**: Eliminates visual seams and rounded-frame dividers between the sidebar and conversation pane.
- **Pastel Aurora Sky & Twinkling Constellations**: Multi-color Gemini jewel stars (sky blue, warm gold, coral rose, mint teal, prism lavender) twinkle gently in place along feathered constellation filaments (zero drifting clutter, no text labels).
- **WCAG AA+ Light Prism Syntax Palette**: Crisp, balanced code highlighting tailored for light mode.

### 2. Interactive Sky Effects (Zero-Dependency CDP Companion)
- **Global Starlight Click Ripples**: Clicking anywhere in the conversation pane spawns subtle Gemini-palette concentric rings and 3 gentle sparkles (`pointer-events: none`, 0% idle CPU).
- **Full-Sky Non-Repeating Fleeting Meteors**: Stratified 12-zone randomized meteors (with a 6-zone anti-repeat history) glide gracefully across the entire sky — including over the center prose — every 4.5–9.5 seconds.

### 3. Painterly Multi-Bone Animated Chibi Gemini-chan Mascot
<p align="center">
  <img src="./assets/preview/mascot-poses.png" alt="Gemini-chan 6 Animated Poses" width="880" />
</p>

- **60fps Skeletal Bone Rig**: Independently articulated hands, waving arm, swinging legs, cat tail, spring-damped ahoge, and natural blinking across 6 states (`Idle`, `Typing`, `Thinking`, `Happy`, `Sleeping`, `Alert`) with zero seam artifacts.
- **Smart Activity Detection**: Automatically switches to `Typing` on user input, AI streaming, **and AI file writing/editing tool execution**; reacts to thinking, task completion, approval prompts, and 60s idle sleep.
- **Direct Manipulation**:
  - **Hold & Drag**: Move Gemini-chan anywhere in the viewport with inertia sway and persisted position.
  - **Continuous Resize**: `64px–180px` slider in the right-click menu or `Ctrl + Mouse Wheel` over the mascot.
  - **Right-Click Menu**: Preview poses, toggle ripples/meteors, hide mascot, or reset default position.
- **Zero-Conflict & Self-Healing**:
  - Zero MCP context tokens (`tools/list -> []`), zero host file patching, and automatic recovery when reopening Antigravity from the taskbar/tray.
  - Designed to coexist seamlessly with `agy-claude-studio` (keeping the periodic-table model selector intact) and `gemini-neko-cockpit`.

---

## 📦 Installation

### Option 1: One-Click Install from Release ZIP (Recommended)
1. Download `starlight-gemini-theme-v2.4.0.zip` from **Releases** and extract it.
2. Run the installer (zero external dependencies):
   - **Windows**: Double-click `install.bat`
   - **macOS / Linux**: Run `sh install.sh`

### Option 2: Clone Directly into Antigravity Plugins Directory
```bash
# macOS / Linux
git clone https://github.com/<your-username>/starlight-gemini-theme.git ~/.gemini/config/plugins/starlight-gemini-theme

# Windows PowerShell
git clone https://github.com/<your-username>/starlight-gemini-theme.git "$env:USERPROFILE\.gemini\config\plugins\starlight-gemini-theme"
```

### Activation
1. Open Antigravity → **Plugins / Customizations** and enable **星穹晨雾 · Starlight Gemini Light** (restart Antigravity if newly added).
2. Click **Apply** on the theme card (or select **星穹晨雾 · Starlight Gemini** under **Settings → Appearance → Preset**).
3. **Interactive Mascot & Effects**: Launch Antigravity with `--remote-debugging-port=0` (Antigravity `2.33.0+` disables CDP by default). If you also use **Claude Studio**, simply set its palette to **Host** (`palette: "host"`) so both plugins work harmoniously together.

---

## 🧹 Uninstallation

- **Temporary Disable**: Toggle the plugin off in Antigravity's Plugins page; all injected UI and background watchers clean up automatically.
- **Full Removal**: Run `uninstall.bat` (Windows) or `sh uninstall.sh` (macOS / Linux).

---

## 📄 License

Released under the [MIT License](./LICENSE).
