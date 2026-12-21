<p align="center">
  <img src="./assets/preview/banner.svg" alt="星穹晨雾 · Starlight Gemini Light" width="880" />
</p>

<h1 align="center">星穹晨雾 · Starlight Gemini Light</h1>

<p align="center">
  <strong>专为 Google Antigravity 打造的浅色星穹氛围主题 &amp; 厚涂多骨骼动态 Q 版 Gemini 娘桌面伴侣</strong>
</p>

<p align="center">
  简体中文 | <a href="./README.en.md">English</a>
</p>

<p align="center">
  <img alt="Version" src="https://img.shields.io/badge/Version-2.4.0-4D6BFE?style=flat-square" />
  <img alt="Platform" src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-6D4EC9?style=flat-square" />
  <img alt="Zero Deps" src="https://img.shields.io/badge/Dependencies-Zero_(Node_22%2B)-147D59?style=flat-square" />
  <a href="./LICENSE"><img alt="License" src="https://img.shields.io/badge/License-MIT-F04E80?style=flat-square" /></a>
</p>

---

## ✨ 特性一览

### 1. 浅色昼夜星穹氛围主题（原生 `/theme` 层）
- **纯净高可读阅读区**：中间正文区域采用 13 段高斯钟形曲线超宽无缝羽化月白面纱（`#F6F8FE`），长文阅读柔和不刺眼，零硬边界。
- **侧栏无缝融色**：消除左侧边栏与对话区之间的色差与圆角边框割裂感，呈现浑然一体的晨雾星穹视效。
- **丰富极光星穹 & 柔光星座**：两侧铺陈淡极光渐层与柔和羽化星座丝线（无冗余文字标签），点缀遵循 Gemini 宝石色系（天蓝、暖金、珊瑚玫红、薄荷青、棱镜紫）的**原地呼吸闪烁星辰**（零杂乱飞星）。
- **WCAG AA+ 浅色语法高亮**：为代码块与行内代码定制高对比度 Prism 配色。

### 2. 全对话区互动氛围层（零依赖 CDP 伴生层）
- **星尘点击波纹**：在对话区域任意位置点击均可触发柔和的 Gemini 多色同心波纹与三枚绽放星芒（`pointer-events: none`，空闲 0% CPU）。
- **划空随机流星**：全天空随机生成的淡彩星光流星（允许优雅划过正文阅读区），采用 12 区域分层 + 6 区域防重复算法，每 4.5–9.5 秒一闪而过，不喧宾夺主。

### 3. 厚涂插画风多骨骼动态 Q 版 Gemini 娘
<p align="center">
  <img src="./assets/preview/mascot-poses.png" alt="Gemini-chan 6 Animated Poses" width="880" />
</p>

- **类 Live2D / Spine 独立多骨骼动画**：60fps 独立驱动打字双手、挥手手臂、摆动双腿、摇曳猫尾、弹性呆毛与自然眨眼，彻底无白线、无断肢、无整图抖动。
- **全自动状态联动**：
  - `Idle`（待机）：柔和呼吸、踢腿摇尾、自然眨眼
  - `Typing`（工作）：在你打字、模型流式输出、以及 **AI 写入或编辑文件时** 自动切换为忙碌打字
  - `Thinking`（思考）：推理/深度思考时托腮歪头
  - `Happy`（开心）：任务完成或左键轻戳宠物时开心欢呼
  - `Sleeping`（休眠）：静置 60 秒后进入打盹模式
  - `Alert`（提醒）：等待审批或接管时挥手提醒
- **丝滑交互控制**：
  - **按住拖拽**：鼠标按住宠物即可拖动到视口任意位置（带惯性摆动与位置记忆）
  - **自由缩放**：右键菜单拖动 `64px–180px` 滑块，或在宠物上 `Ctrl + 滚轮` 缩放
  - **右键快捷菜单**：一键切换/预览姿态、开关流星/点击波纹、隐藏宠物、恢复默认位置
- **持久自愈 & 零冲突共存**：
  - 关闭窗口后从任务栏/托盘重开 Antigravity，后台守护进程在 1–2 秒内自动恢复宠物与特效。
  - **不修改宿主文件**，零 MCP 上下文 Token 占用（`tools/list -> []`），与 `agy-claude-studio`（含输入框下方元素周期表模型选择器）及 `gemini-neko-cockpit` 零冲突共存。

---

## 📦 安装方式

### 方式一：下载 Release 压缩包一键安装（最推荐）
1. 前往本仓库 **Releases** 页面下载 `starlight-gemini-theme-v2.4.0.zip` 并解压。
2. 运行对应平台的一键安装脚本（无需 Python，无需 `npm install`）：
   - **Windows**：双击 `install.bat`
   - **macOS / Linux**：在终端执行 `sh install.sh`
3. 安装脚本会将插件文件复制到 `~/.gemini/config/plugins/starlight-gemini-theme/`。

### 方式二：手动克隆或解压到插件目录
将整个仓库目录直接放到 Antigravity 全局插件目录即可：
```bash
# macOS / Linux
git clone https://github.com/Range12138-L/starlight-gemini-theme.git ~/.gemini/config/plugins/starlight-gemini-theme

# Windows PowerShell
git clone https://github.com/Range12138-L/starlight-gemini-theme.git "$env:USERPROFILE\.gemini\config\plugins\starlight-gemini-theme"
```

### 启用主题与动效
1. 打开 Antigravity → **Plugins / Customizations（插件管理）**，确认 **星穹晨雾 · Starlight Gemini Light** 已启用（首次安装如未显示，请重启一次 Antigravity）。
2. 在插件详情页点击主题卡片上的 **Apply（应用）**，或在 **Settings → Appearance → Preset** 中选择 **星穹晨雾 · Starlight Gemini**。
3. **开启宠物、流星与点击波纹的 CDP 端口前提**：
   - Antigravity `2.33.0+` 默认关闭本地调试端口，启动时需带 `--remote-debugging-port=0` 参数（可在快捷方式目标末尾追加该参数）。
   - 如果你已安装 **Claude Studio**（`agy-claude-studio`），它通常已自动配置好 CDP 快捷方式；只需在 Claude Studio 设置中将**配色（Palette）**设为 **跟随宿主（Host）**（并建议关闭 Studio 的首页波纹），即可完整保留元素周期表选模、三栏控制室与全部功能，同时完美呈现星穹背景与 Gemini 娘！

---

## 🖱️ 快捷交互说明

| 操作 | 效果 |
| --- | --- |
| **左键轻点** Gemini 娘 | 触发开心招手/欢呼互动动画 |
| **按住拖拽** Gemini 娘 | 自由移动到窗口任意位置（自动记住偏移量） |
| **右键点击** Gemini 娘 | 打开控制菜单：连续调大小（`64px–180px`）、预览各姿态、开关波纹/流星、重置位置 |
| 宠物上 **`Ctrl + 滚轮`** | 快捷无级缩放宠物大小 |
| **点击对话区任意空白/文本** | 触发柔和的 Gemini 多色星尘波纹 |

---

## 🏗️ 架构概览

本插件采用**双层解耦架构**，不修改 Antigravity 安装目录，也不侵入任何第三方插件：

```mermaid
flowchart LR
    subgraph Native["Layer A · 原生 /theme 层"]
        T["themes/starlight-gemini-light.json<br/>浅色配色 + Prism 语法高亮"]
        W["assets/wallpapers/*.svg<br/>极光星穹 + 柔光星座 + 羽化阅读面纱"]
    end

    subgraph Runtime["Layer B · 零依赖 CDP 伴生层 (Node 22+)"]
        M["runtime/mcp-host.js<br/>0-Tool 生命周期宿主 (0 Token)"]
        D["runtime/watcher.js<br/>单实例后台自愈守护"]
        I["runtime/inject.js<br/>动态内嵌骨骼图集并无损注入"]
        B["runtime/browser-bundle.js<br/>60fps 多骨骼宠物 + 流星 + 波纹 + 侧栏融色"]
    end

    M --> D --> I --> B
```

### 目录结构
```text
starlight-gemini-theme/
├── plugin.json                        # Antigravity 插件清单
├── mcp_config.json                    # 0-Tool 生命周期 MCP 配置
├── themes/
│   └── starlight-gemini-light.json    # 原生浅色星穹主题与壁纸配置
├── assets/
│   ├── logo.svg                       # 插件矢量图标
│   ├── wallpapers/                    # 3 张动态 SVG 星穹/面纱壁纸
│   ├── mascot-rig/                    # 6 态基础图 + 26 个无白线骨骼部件 + rig-manifest.json
│   └── preview/                       # README 展示图
├── runtime/
│   ├── browser-bundle.js              # 渲染端交互与动画引擎
│   ├── inject.js                      # 零依赖 CDP 注入器 (Node 22+)
│   ├── watcher.js                     # 任务栏重开自愈守护进程
│   └── mcp-host.js                    # 零工具 MCP 宿主
├── scripts/                           # Windows 安装/卸载 PowerShell 脚本
├── install.bat / uninstall.bat        # Windows 一键安装/卸载入口
├── install.sh / uninstall.sh          # macOS / Linux 一键安装/卸载入口
├── CHANGELOG.md
└── LICENSE
```

---

## 🧹 卸载与还原

- **临时关闭**：在 Antigravity 插件页关闭本插件开关即可，注入的宠物、波纹、流星与样式会在数秒内自动清理，不留痕迹。
- **彻底卸载**：
  - **Windows**：双击 `uninstall.bat`
  - **macOS / Linux**：运行 `sh uninstall.sh`
  - 然后在 **Settings → Appearance → Preset** 切回默认主题即可。

---

## ❓ 常见问题

**Q：应用了主题后看到了星空背景，但没看到 Gemini 娘宠物或点击波纹？**  
A：星空背景由原生 `/theme` 层直接渲染，而宠物/波纹/流星依赖本机 CDP 通道。请确认启动 Antigravity 时带有 `--remote-debugging-port=0`（且系统已安装 Node.js 22+ 或使用 Antigravity 内置 Node）。

**Q：同时使用 Claude Studio 时，为什么背景还是 Claude 的配色？**  
A：请在 Claude Studio 的设置中将**配色（Palette）**切换为 **跟随宿主（Host）**，这样主题配色与星穹壁纸会交由本主题接管，同时完整保留元素周期表模型选择器和所有 Studio 工具。

**Q：Antigravity 12 月冬季时输入框四角出现淡蓝色冰霜毛刺？**  
A：那是 Antigravity 官方自带的冬季节日特效（Holiday Frost / Snow Overlay），将鼠标悬停在输入框上沿积雪处点击右上角 `×`（「隐藏季节特效」）即可关闭。

---

## 📄 开源协议

本项目基于 [MIT License](./LICENSE) 开源。
