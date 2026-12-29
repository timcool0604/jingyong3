# 三平台测试清单

每次发布前先执行：

```bash
npm ci
npm test
npm run build
npm run verify:dist
npm run preview -- --host 127.0.0.1 --port 4173
```

## 桌面 Chrome、Edge、Firefox

- [ ] 打开首页并看到主菜单
- [ ] 点击“进入村庄”
- [ ] 键盘方向键和 WASD 可移动
- [ ] NPC 对话可打开和关闭
- [ ] 可进入战斗并完成结算
- [ ] `Q`、`I`、`L`、`S`、`M` 面板可打开
- [ ] `F5` 保存，`F9` 读档
- [ ] 刷新页面后存档仍可读取
- [ ] 浏览器控制台无资源 404

## Android Chrome

建议使用真实 Android 设备或 Chrome DevTools 设备模拟。记录设备型号、Android 版本、Chrome 版本和屏幕方向。

- [ ] 横屏打开页面，画布完整显示
- [ ] 竖屏打开页面，没有页面滚动
- [ ] 虚拟方向键可移动角色
- [ ] 交互按钮可触发 NPC、地图事件和战斗
- [ ] 战斗按钮可点击
- [ ] 商店、背包、任务和技能面板不被裁剪
- [ ] IndexedDB 保存和读档正常
- [ ] 切换横竖屏后游戏不丢失状态

## iOS Safari

建议使用真实 iPhone 或 iPad。记录设备型号、iOS 版本和 Safari 版本。

- [ ] 横屏打开页面，安全区域显示正常
- [ ] 竖屏打开页面，地址栏变化不遮挡画布
- [ ] 虚拟方向键可移动角色
- [ ] 交互按钮和战斗按钮可点击
- [ ] 页面不会因触控上下滚动或回弹
- [ ] IndexedDB 保存和读档正常
- [ ] 从后台恢复后页面仍可继续运行
- [ ] 刷新后存档仍然存在

## 自动化检查范围

`npm run verify:dist` 会检查：

- `dist/index.html`
- JavaScript 和 CSS 构建目录
- 任务、技能、敌人、地图、角色、物品和商店 JSON
- 三张 Tiled 地图
- SVG 图块集
- index.html 使用相对资源路径

真实移动端触控、设备旋转、Safari 地址栏和 IndexedDB 仍需在真实设备或设备模拟器中执行。
