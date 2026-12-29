# 浏览器验证记录

日期：2026-12-29

## 已完成验证

使用 `vite preview --host 127.0.0.1 --port 4173` 启动生产产物后，以下资源均返回 HTTP 200：

- `/`
- `/data/quests/quests.json`
- `/data/skills/skills.json`
- `/assets/maps/village.json`
- `/assets/maps/world_tiles.svg`

自动化测试和生产构建均通过。

## 尚未完成

当前执行环境没有可用的本地浏览器控制接口，也没有连接 Android 或 iOS 设备，因此以下项目需要在真实设备上验证：

- Android Chrome 横屏和竖屏
- iOS Safari 横屏和竖屏
- 虚拟方向键触控热区
- 交互按钮触控
- 战斗按钮触控
- iOS 安全区域和地址栏缩放
- 移动端 IndexedDB 存档

## Pages 状态

仓库当前没有配置 Git remote，无法从本地确认 GitHub Pages 实际部署 URL 或远程 Actions 结果。Pages 工作流已配置在 `.github/workflows/pages.yml`，启用后应检查 Actions 日志和部署环境 URL。
