# Jim NestJS Admin 开发文档

**Jim NestJS Admin v1.0.0** · [四仓配套版本](https://jim-nestjs-admin.github.io/doc/changelog/releases.html) · [Compatible versions](https://jim-nestjs-admin.github.io/doc/en/changelog/releases.html)

[许可说明](LICENSE.md) · 原创文档采用 CC BY 4.0，原创代码示例采用 MIT。第三方内容保留原许可。
[Licensing](LICENSE.md) · Original documentation uses CC BY 4.0 and original code examples use MIT. Third-party content retains its own terms.

[简体中文](https://jim-nestjs-admin.github.io/doc/) · [English](https://jim-nestjs-admin.github.io/doc/en/)

使用 Node.js 22.12+ 和 npm。执行 `npm ci`、`npm run dev` 预览，提交前执行 `npm run build`。中英文页面分别位于 `site/` 和 `site/en/`，路径一一对应。只提交公开示例，禁止复制内部记录、账号或密钥。

PR 只检查构建和站内链接。合入 `main` 后，GitHub Actions 会重新构建并自动发布中英文 GitHub Pages。需要重新发布时，在 Actions → Developer docs → Run workflow 选择 `main`。其他分支不能发布。

Use Node.js 22.12+ and npm. Run `npm ci`, `npm run dev` and `npm run build`. Keep the two language trees in sync. Pull requests only build the site and check internal links. Every push to `main` rebuilds and publishes both languages to GitHub Pages. To redeploy, run **Developer docs** manually on `main`. Other branches cannot deploy.

## 同步功能与接口 / Keep guides current

每次功能变更都要更新中英文指南和功能地图。`site/.vitepress/data/manual.mjs` 维护中英文目录、分区和旧网址映射，`nav/index.mjs` 生成顶部导航和侧栏。`groups.mjs` 保留原页面键和接口归属。构建后校验实际页面、图片和章节锚点。在与 `server`、`admin` 同级的目录中运行 `npm run sync:api` 生成公开字段快照、页面索引和接口速查，运行 `npm run check:api` 对照源契约与动态页面注册表。业务页变化时同步 `scripts/views.mjs` 中的标题和文件路径。提交前检查差异并执行 `npm run build`。单独检出时，构建仅校验已提交的快照、指南映射和中英文页面。

Edit bilingual routes and legacy aliases in `site/.vitepress/data/manual.mjs`. Keep API resource ownership in `groups.mjs`. The production build writes redirect pages that preserve query parameters and fragments. Check both language trees in `npm run preview`.

Update both languages and module maps with every feature change. With sibling `server` and `admin` checkouts, run `npm run sync:api` to regenerate the snapshot, page indexes and API references, then `npm run check:api` to compare with the source contracts and registered views. Review the diff and run `npm run build`. Standalone builds validate the committed snapshot, guide mapping and bilingual pages without a server checkout.

功能地图在 `site/.vitepress/theme/map.data.ts` 维护任务、双语节点和相对路径。构建时从同一份数据生成 Mermaid 流程图和窄屏步骤。正文截图用 Markdown 图片，链接到原图时可在页内放大，链接到其他教程时仍然跳转。

Edit task paths and bilingual labels in `site/.vitepress/theme/map.data.ts`. The build generates Mermaid diagrams and compact steps from the same data. Markdown screenshots support inline preview, including images linked to their originals. Images linking to other guides keep their navigation.
