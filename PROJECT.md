# 金庸群侠传3重制项目

## 项目目标

将《金庸群侠传3》重构为可在现代浏览器运行的 2D 武侠 RPG，并逐步升级画面、交互和技术架构。

## 当前阶段

- 阶段：项目初始化
- 版本：0.0.0
- 目标平台：现代桌面浏览器
- 首选技术栈：Phaser 3、TypeScript、Vite

## 核心目标

1. 在现代浏览器中稳定运行
2. 保留原版核心玩法和内容结构
3. 建立数据驱动的角色、武功、任务和地图系统
4. 支持浏览器本地存档和存档导入导出
5. 逐步替换或重制画面、动画、UI 和音频

## 当前非目标

- 第一阶段不追求完整内容迁移
- 第一阶段不追求全平台发布
- 第一阶段不追求完整 3D 化

## 项目文档

- [ARCHITECTURE.md](ARCHITECTURE.md)
- [ROADMAP.md](ROADMAP.md)
- [TODO.md](TODO.md)
- [DECISIONS.md](DECISIONS.md)
- [GAME_DESIGN.md](GAME_DESIGN.md)
- [ASSET_INDEX.md](ASSET_INDEX.md)
- [docs/ART_STYLE.md](docs/ART_STYLE.md)

## 开发约定

- 所有可调整的游戏内容优先放在 `data/`
- 所有新代码放在 `src/`
- 原始资源、转换脚本和生成资源分开保存
- 每次重要技术选择都记录到 `DECISIONS.md`
- 每完成一个阶段更新 `ROADMAP.md` 和 `TODO.md`

## 版权和授权记录

原版 SWF、角色、剧情、音乐和其他素材的授权状态需要在公开发布前确认。开发阶段使用的原始资源应单独标记来源和用途。
