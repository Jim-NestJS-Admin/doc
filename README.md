# Jim NestJS Admin 开发文档

[简体中文](https://jim-nestjs-admin.github.io/doc/) · [English](https://jim-nestjs-admin.github.io/doc/en/)

使用 Node.js 22.12+ 和 npm。执行 `npm ci`、`npm run dev` 预览，提交前执行 `npm run build`。中英文页面分别位于 `site/` 和 `site/en/`，路径一一对应。只提交公开示例，禁止复制内部记录、账号或密钥。

PR 只检查构建。发布时进入 Actions → Developer docs → Run workflow，选择 main。没有 push 自动部署。

Use Node.js 22.12+ and npm. Run `npm ci`, `npm run dev` and `npm run build`. Keep the two language trees in sync. Pull requests only build the site. To deploy, manually run **Developer docs** on main.

## 同步功能与接口 / Keep guides current

每次功能变更都要更新中英文指南和功能地图。通过 `site/.vitepress/groups.mjs` 维护侧栏和接口归属。在与 `server`、`admin` 同级的目录中运行 `npm run sync:api` 生成公开字段快照、页面索引和接口速查，运行 `npm run check:api` 对照源契约与动态页面注册表。业务页变化时同步 `scripts/views.mjs` 中的标题和文件路径。提交前检查差异并执行 `npm run build`。单独检出时，构建仅校验已提交的快照、指南映射和中英文页面。

Update both languages and module maps with every feature change. With sibling `server` and `admin` checkouts, run `npm run sync:api` to regenerate the snapshot, page indexes and API references, then `npm run check:api` to compare with the source contracts and registered views. Review the diff and run `npm run build`. Standalone builds validate the committed snapshot, guide mapping and bilingual pages without a server checkout.
