# ARCHITECTURE

## 总体结构

```text
浏览器
  └─ Phaser 游戏运行时
      ├─ 场景层 scenes
      ├─ 实体层 entities
      ├─ 系统层 systems
      ├─ 战斗层 combat
      ├─ UI 层 ui
      ├─ 数据层 data
      ├─ 音频层 audio
      └─ 存档层 save
```

## 技术栈

- 游戏引擎：Phaser 3
- 语言：TypeScript
- 构建：Vite
- 地图：Tiled JSON 或等价格式
- 图片：PNG、WebP、纹理图集
- 音频：OGG、MP3
- 存档：IndexedDB
- 版本管理：Git

## 模块职责

### scenes

管理主菜单、地图、战斗、对话、背包和其他游戏场景。

### systems

管理输入、事件、任务、属性、碰撞、资源加载和全局状态。

### entities

管理主角、队友、NPC、敌人和可交互对象。

### combat

管理回合流程、行动选择、伤害计算、状态效果和战斗结算。

### data

读取和校验角色、武功、物品、地图、任务、敌人及 NPC 数据。角色 JSON 定义初始物品、初始装备和成长曲线，物品 JSON 定义装备属性，敌人 JSON 定义 AI、战斗奖励和任务事件，技能 JSON 定义学习条件，地图 JSON 定义资源路径、区域解锁、地图事件和敌人刷新点，NPC JSON 定义按任务状态组合匹配的多分支对话。场景集成测试使用无头 Phaser 游戏实例验证基础生命周期，Playwright 使用真实 Chromium 验证 Village、Battle 和 Map 场景流程，包括键盘输入、NPC 任务链、战斗胜利结算、区域切换、敌人重生倒计时和存档迁移。

### save

管理存档、读档、存档版本、旧版本迁移和 JSON 导入导出。

## 数据流

```text
JSON 数据 → 数据加载器 → 游戏状态 → 场景和 UI → 用户操作 → 游戏状态更新 → 存档
```

## 待确定事项

- [ ] 是否使用 Tiled 作为地图编辑器
- [ ] 是否支持移动端触控
- [ ] 是否支持桌面封装版本
- [ ] 是否需要兼容原版存档
- [ ] 最终美术风格和目标分辨率












