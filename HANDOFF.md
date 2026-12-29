# 项目交接摘要

## 1. 项目基本信息

- 项目名称：金庸群侠传3浏览器重制版
- 工作区：`E:\jingyong\jy3-remake`
- GitHub 仓库：<https://github.com/timcool0604/jingyong3>
- Git remote：`origin https://github.com/timcool0604/jingyong3.git`
- 当前分支：`master`
- 最新提交：`9ad70e2 稳定CI战斗结算时序`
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
- `docs/`：CI、设备测试、项目说明和现代武侠美术风格样板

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
- Linux CI 战斗结算时序稳定化
- GitHub Pages Actions 发布源配置和线上部署验证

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

远程 workflow 已验证通过，当前 CI 与 GitHub Pages 均为绿色。

已知运行：

- [CI run #8](https://github.com/timcool0604/jingyong3/actions/runs/52528604718)
  - 成功
  - Vitest、构建、静态产物检查和 Playwright 全部通过
- [GitHub Pages run #8](https://github.com/timcool0604/jingyong3/actions/runs/52528604981)
  - 成功
  - Pages artifact 构建和部署全部通过
- 验证提交：`9ad70e2 稳定CI战斗结算时序`
- 线上地址：[https://timcool0604.github.io/jingyong3/](https://timcool0604.github.io/jingyong3/)

## 7. 当前已知问题

1. 部分 GitHub Actions 仍提示 action 从 Node.js 20 迁移到 Node.js 24
2. 生产 bundle 较大，需要后续考虑代码分包
3. 当前美术资源仍以占位内容为主，需要建立现代武侠美术方向并逐步替换
4. 移动端暂缓，当前只维护桌面端体验

## 8. 下一步优先级

### P0：推进现代美术方向

1. 制作主角、NPC、敌人、村庄地图和战斗界面的风格样板
2. 确定角色比例、色彩、光照、阴影和 UI 规范
3. 建立资源目录、命名、导出和授权记录
4. 优先替换主角、主要 NPC、村庄地图和战斗界面占位资源

### P1：扩充可玩内容

1. 扩充村庄、山林和渡口任务
2. 增加 NPC、队友、门派和武功内容
3. 增加敌人、地图事件和战斗反馈
4. 为新增内容补充数据校验、自动化测试和存档迁移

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

> 继续开发 `E:\jingyong\jy3-remake`。这是一个 Phaser 3、TypeScript、Vite 的金庸群侠传3浏览器重制项目。GitHub remote 是 `https://github.com/timcool0604/jingyong3.git`，当前分支是 `master`，最新提交是 `9ad70e2`。请先读取项目根目录的 `HANDOFF.md`，再检查 `git status` 和最新 GitHub Actions 状态。CI #8 和 GitHub Pages #8 已成功，线上地址是 `https://timcool0604.github.io/jingyong3/`。当前最高优先级是推进现代武侠美术风格样板和占位资源替换。不要重新实现已完成的系统，除非检查发现回归问题。

## 10. 工作约定

- 桌面端优先，目标分辨率固定为 1280×720
- 修改代码前先读取相关场景、系统和测试
- 每个阶段完成后运行 Vitest、构建检查和相关 Playwright 测试
- 外部服务状态以 GitHub 页面实际结果为准
- 任何未验证的远程状态都要明确标注为“待确认”
