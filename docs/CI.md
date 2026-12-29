# CI 流程

GitHub Actions 配置位于 `.github/workflows/ci.yml`。

触发条件：

- 推送到 `main` 或 `master`
- 针对 `main` 或 `master` 创建 Pull Request

自动步骤：

1. 使用 Node.js 22
2. 使用 `npm ci` 安装锁定版本依赖
3. 运行 Vitest 数据校验、任务系统、技能、商店和存档迁移测试
4. 运行 `npm run build` 检查生产构建
5. 安装 Playwright Chromium 及系统依赖
6. 运行 `npm run test:e2e`，覆盖 Village、Battle、Map 和 Settings 浏览器流程
7. 上传 Playwright HTML 报告、JUnit 报告、失败截图、视频和 trace，保留 14 天

本地复现浏览器端 CI 流程可以执行：

```bash
npx playwright install --with-deps chromium
npm run test:e2e
```

GitHub Actions 产物名称为 `playwright-report-<run-id>`。HTML 报告位于 `playwright-report/`，JUnit 报告位于 `test-results/e2e-junit.xml`。即使 Playwright 失败，报告上传和失败摘要步骤仍会执行，最后的状态步骤会让 job 保持失败。

每次运行的 Summary 页面会显示用例总数、失败数、跳过数和失败用例名称。下载 artifact 后可以直接打开 `playwright-report/index.html` 查看 HTML 报告，`test-results/` 中包含 JUnit、trace、截图和视频等调试文件。

## 最近验证结果

- CI run #8：成功，[查看运行记录](https://github.com/timcool0604/jingyong3/actions/runs/52528604718)
- GitHub Pages run #8：成功，[查看运行记录](https://github.com/timcool0604/jingyong3/actions/runs/52528604981)
- 验证提交：`9ad70e2 稳定CI战斗结算时序`
- Pages 地址：[https://timcool0604.github.io/jingyong3/](https://timcool0604.github.io/jingyong3/)
