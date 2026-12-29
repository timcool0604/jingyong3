# 金庸群侠传3重制版

## 本地运行

```bash
npm install
npm run dev
```

打开 Vite 输出的本地地址即可看到基础启动场景。

## 构建

```bash
npm run build\n\n运行自动化测试\n\n```bash\nnpm test\n```
npm run preview
```

当前启动场景包含村庄探索、NPC 对话、战斗、任务链、任务日志和浏览器本地存档。方向键及 WASD 移动，E 交互，B 进入战斗，Q 查看任务日志，I 查看角色和背包，K 装备精铁剑，H 使用金疮药，L 查看和学习技能，O 打开商店，I 查看背包，K/J 更换装备，M 打开世界地图，F5 保存，F9 读档。地图数据位于 public/assets/maps，使用 Tiled JSON 的 ground、decorations 和 collision 层。任务、技能、敌人、地图、角色、物品和商店数据位于 public/data。启动时会校验数据，包括 ID 重复、数值范围和任务引用。加载错误会显示在主菜单，旧存档会自动迁移。GitHub Actions 会自动运行测试、生产构建和静态产物检查。设备测试清单位于 docs/DEVICE_TEST_CHECKLIST.md。战斗中 1 普攻、2-4 使用武功、5 防御、6 撤退。战斗会显示中毒、眩晕和防御增益状态，并由敌人 AI 选择行动。胜利后显示结算奖励，死亡后可按 R 重试。


























