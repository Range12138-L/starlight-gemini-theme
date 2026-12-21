# GitHub 上传与发布指南

桌面上已经为你准备好了两份开箱即用的交付物：

1. **完整 GitHub 仓库源码目录**：`Desktop\starlight-gemini-theme\`
2. **可直接安装 / 用于 GitHub Releases 的插件压缩包**：`Desktop\starlight-gemini-theme-v2.4.0.zip`

---

## 1. 创建 GitHub 仓库

1. 登录 GitHub，点击右上角 **+** → **New repository**。
2. 建议仓库名填：`starlight-gemini-theme`（保持公开 Public 即可被其他用户直接克隆安装）。
3. **不要**勾选 "Add a README file" / ".gitignore" / "Choose a license"（本目录已全部准备完善）。
4. 点击 **Create repository**。

---

## 2. 上传项目文件（任选其一）

### 方式 A：网页端直接上传（无需安装 Git）
1. 在刚创建的空仓库页面，点击 **"uploading an existing file"**。
2. 打开桌面的 `starlight-gemini-theme` 文件夹，**全选里面的所有文件与子文件夹**，直接拖进网页上传框。
3. 填写 Commit 信息（例如：`feat: initial release v2.4.0`），点击 **Commit changes**。

### 方式 B：使用 GitHub Desktop / VS Code / Git 命令行
若后续安装了 Git，在 `Desktop\starlight-gemini-theme` 目录执行：
```bash
git init -b main
git add .
git commit -m "feat: initial release v2.4.0"
git remote add origin https://github.com/<你的用户名>/starlight-gemini-theme.git
git push -u origin main
```

---

## 3. 发布 Release（提供一键下载安装包）

1. 进入仓库主页右侧的 **Releases** → 点击 **Create a new release**。
2. **Tag** 填 `v2.4.0`，**Release title** 填 `v2.4.0 · 星穹晨雾 Starlight Gemini Light`。
3. 将桌面的 `starlight-gemini-theme-v2.4.0.zip` 拖入底部 **Attach binaries** 区域。
4. 点击 **Publish release** 即可！

---

## 4. 可选收尾（替换仓库链接）

上传完成后，可顺手将以下两处的 `<你的用户名>` / `<your-username>` 替换为你的真实 GitHub 用户名：
- `README.md` 与 `README.en.md` 中的 `git clone` 命令链接
- （可选）在 `plugin.json` 中补充 `"homepage"` 与 `"repository"` 字段：
  ```json
  "homepage": "https://github.com/<你的用户名>/starlight-gemini-theme",
  "repository": "https://github.com/<你的用户名>/starlight-gemini-theme"
  ```
