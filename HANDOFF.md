# 项目交接摘要

## 1. 项目基本信息

- 项目名称：金庸群侠传3浏览器重制版
- 工作区：`E:\jingyong\jy3-remake`
- GitHub 仓库：<https://github.com/timcool0604/jingyong3>
- Git remote：`origin https://github.com/timcool0604/jingyong3.git`
- 当前分支：`master`
- 最新提交：`136bc06 支持手动触发CI验证`
- 开发目标：优先支持桌面浏览器，固定 1280×720，后续再评估移动端

## 2. 技术栈

- Phaser 3
- TypeScript
- Vite
- Vitest
- Playwright
- GitHub Actions
- GitHub Pages
- 浏览器 IndexedDB 和 localStorage

## 3. 当前架构

- `src/scenes/`：Boot、Menu、Village、Map、Battle、Settings 等 Phaser 场景
- `src/systems/`：InputManager、DataLoader、DataValidator、QuestManager、PlayerState、ShopManager、SceneDataResolver 等系统
- `src/save/`：浏览器存档、读档和版本迁移
- `public/data/`：任务、技能、敌人、地图、角色、物品、商店和 NPC 数据
- `public/assets/maps/`：Tiled JSON 地图资源
- `e2e/`：Playwright 浏览器端端到端测试
- `tests/`：Vitest 数据、存档、系统和 Phaser 场景测试
- `.github/workflows/ci.yml`：测试、构建、Playwright 和报告上传
- `scripts/`：构建产物检查和测试摘要脚本
- `docs/`：CI、设备测试和项目说明

## 4. 已完成能力

- Phaser、TypeScript、Vite 工程初始化
- 村庄可行走地图和主角移动
- NPC 对话和多分支对话
- 战斗场景、回合流程、技能消耗和冷却
- 中毒、眩晕、防御增益等战斗状态
- 敌人 AI、战斗胜负、死亡和重试
- 任务系统、任务事件、任务链、多任务管理
- 任务奖励、经验值、升级和技能学习
- 角色属性、背包、装备、商店和装备更换
- 多地图、区域切换、区域事件和敌人刷新倒计时
- Tiled 图层、装饰、碰撞和区域入口
- 数据从场景代码抽离到 `public/data/`
- 数据加载失败提示和完整数据校验
- ID 唯一性、任务引用、技能条件、敌人 AI 和地图条件校验
- 存档版本迁移和旧存档兼容
- 桌面端 1280×720 UI
- 统一 InputManager、快捷键自定义、冲突检测、导入导出和恢复默认
- 鼠标悬停、点击反馈、右键交互和滚轮缩放
- GitHub Actions CI、Playwright Chromium 安装、测试报告和失败产物上传
- GitHub Pages 自动部署配置

## 5. 本地验证结果

以下命令最近已通过：

```bash
npm test -- --run
npm run build
npm run verify:dist
npm run test:e2e
```

最近结果：

- Vitest：7 个测试文件，24 个测试通过
- Playwright：10 个浏览器端测试通过
- Vite 生产构建通过
- `verify:dist` 通过

构建中仍有 Phaser bundle 超过 500 kB 的提示，当前不影响运行。

## 6. GitHub Actions 状态

已验证远程 workflow 能真实启动。

已知运行：

- [CI run #1](https://github.com/timcool0604/jingyong3/actions/runs/52489341699)
  - 在 `npm test -- --run` 阶段失败
- [CI run #2](https://github.com/timcool0604/jingyong3/actions/runs/52489843440)
  - 单元测试、构建和 Playwright 均执行
  - Playwright 9 个通过，1 个因敌人随机眩晕导致金钟罩状态断言失败

为处理该问题，提交 `028a898` 在端到端测试前清理随机眩晕状态。提交 `136bc06` 增加了 `workflow_dispatch` 手动触发入口。需要继续确认修复提交对应的远程 CI 是否通过。当前不能把远程 CI 记为全绿。

## 7. 当前已知问题

1. 修复后的 GitHub Actions 新运行结果尚未确认
2. GitHub Pages 线上地址尚未完成实际访问验证
3. CI 使用的 GitHub Actions 仍提示部分 action 从 Node.js 20 迁移到 Node.js 24
4. 生产 bundle 较大，需要后续考虑代码分包
5. 移动端暂缓，当前只维护桌面端体验

## 8. 下一步优先级

### P0：确认 CI

1. 查看最新 GitHub Actions 运行记录
2. 确认 Vitest、构建、Playwright 和报告上传全部通过
3. 如有失败，优先修复 Linux CI 与本地环境差异
4. 更新 `docs/CI.md` 记录最终结果

### P1：验证 GitHub Pages

1. 确认 Pages 的发布分支或 Actions 产物
2. 获取实际 Pages 地址
3. 检查桌面浏览器启动、资源加载和场景切换
4. 验证存档、战斗、任务和快捷键流程

### P2：发布质量

1. 增加版本号和提交 SHA 显示
2. 完善资源加载失败提示
3. 检查生产环境下的数据和地图路径
4. 处理 bundle 分包和缓存策略

### P3：内容和画面升级

1. 替换占位地图和角色图形
2. 统一视觉风格和 UI 资源
3. 扩充地图、NPC、任务和敌人
4. 重新评估移动端适配

## 9. 新对话启动提示词

将下面内容作为新对话第一条消息：

> 继续开发 `E:\jingyong\jy3-remake`。这是一个 Phaser 3、TypeScript、Vite 的金庸群侠传3浏览器重制项目。GitHub remote 是 `https://github.com/timcool0604/jingyong3.git`，当前分支是 `master`，最新提交是 `136bc06`。请先读取项目根目录的 `HANDOFF.md`，再检查 `git status` 和最新 GitHub Actions 状态。当前最高优先级是确认修复后的 GitHub Actions，然后验证 GitHub Pages。不要重新实现已完成的系统，除非检查发现回归问题。

## 10. 工作约定

- 桌面端优先，目标分辨率固定为 1280×720
- 修改代码前先读取相关场景、系统和测试
- 每个阶段完成后运行 Vitest、构建检查和相关 Playwright 测试
- 外部服务状态以 GitHub 页面实际结果为准
- 任何未验证的远程状态都要明确标注为“待确认”
