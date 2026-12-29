# GitHub Pages 发布

工作流位于 `.github/workflows/pages.yml`。

推送到 `main` 或 `master` 后，流程会：

1. 安装锁定依赖
2. 运行自动化测试
3. 构建 Vite 生产版本
4. 上传 `dist/` 到 GitHub Pages
5. 部署静态游戏页面

也可以在 GitHub Actions 页面手动运行 `Deploy GitHub Pages`。

首次启用时，请在仓库设置中将 Pages 来源设为 GitHub Actions。构建使用相对资源路径，因此可以在 `https://<用户名>.github.io/<仓库名>/` 子路径中运行。
