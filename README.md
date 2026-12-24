# Jim NestJS Admin 开发文档

**Jim NestJS Admin v1.1.0** · [四仓配套版本](https://jim-nestjs-admin.github.io/doc/changelog/releases.html) · [Compatible versions](https://jim-nestjs-admin.github.io/doc/en/changelog/releases.html)

[许可说明](LICENSE.md) · 原创文档采用 CC BY 4.0，原创代码示例采用 MIT。第三方内容保留原许可。
[Licensing](LICENSE.md) · Original documentation uses CC BY 4.0 and original code examples use MIT. Third-party content retains its own terms.

[简体中文](https://jim-nestjs-admin.github.io/doc/) · [English](https://jim-nestjs-admin.github.io/doc/en/)

## 从这里开始 / Start here

| 第一次使用 | 简体中文 | English |
| --- | --- | --- |
| 登录本地后台 | [快速启动](site/guide/start.md) | [Run locally](site/en/guide/start.md) |
| 业务插件 | [安装与使用](site/modules/plugins.md) · [开发与签发](site/modules/plugin-development.md) | [Install and use](site/en/modules/plugins.md) · [Build and sign](site/en/modules/plugin-development.md) |
| 微服务 | [独立订单进程](site/modules/order-service.md) · [包裹称重](site/modules/service.md) | [Order worker](site/en/modules/order-service.md) · [Parcel calculation](site/en/modules/service.md) |
| 开发设备台账 | [三条路线](site/quick/prepare.md) | [Three development paths](site/en/quick/prepare.md) |
| 让 Agent 检查代码 | [安装 Skills](site/skills/catalog.md) · [开发 MCP](site/dev-mcp/connect.md) | [Install Skills](site/en/skills/catalog.md) · [Development MCP](site/en/dev-mcp/connect.md) |
| 查询授权数据 | [业务 MCP](site/mcp/mcp.md) | [Business MCP](site/en/mcp/mcp.md) |
| 核对数据 | [资料输入实测](site/ai-development/usage.md) | [Measure token usage](site/en/ai-development/usage.md) |

## 维护站点 / Maintain this site

使用 Node.js 22.12+ 和 npm。执行 `npm ci`、`npm run dev` 预览，提交前执行 `npm run build`。中英文页面分别位于 `site/` 和 `site/en/`，路径一一对应。只提交公开示例，禁止复制内部记录、账号或密钥。

PR 只检查构建和站内链接。合入 `main` 后，GitHub Actions 会重新构建并自动发布中英文 GitHub Pages。需要重新发布时，在 Actions → Developer docs → Run workflow 选择 `main`。其他分支不能发布。

Use Node.js 22.12+ and npm. Run `npm ci`, `npm run dev` and `npm run build`. Keep the two language trees in sync. Pull requests only build the site and check internal links. Every push to `main` rebuilds and publishes both languages to GitHub Pages. To redeploy, run **Developer docs** manually on `main`. Other branches cannot deploy.

## 同步功能与接口 / Keep guides current

每次功能变更都要更新中英文指南和功能地图。`site/.vitepress/data/manual.mjs` 维护中英文目录、分区和旧网址映射，`nav/index.mjs` 生成顶部导航和侧栏。`groups.mjs` 保留原页面键和接口归属。构建后校验实际页面、图片和章节锚点。在与 `server`、`admin` 同级的目录中运行 `npm run sync:api` 生成公开字段快照、页面索引和接口速查，运行 `npm run check:api` 对照源契约与动态页面注册表。业务页变化时同步 `scripts/views.mjs` 中的标题和文件路径。提交前检查差异并执行 `npm run build`。单独检出时，构建仅校验已提交的快照、指南映射和中英文页面。

Edit bilingual routes and legacy aliases in `site/.vitepress/data/manual.mjs`. Keep API resource ownership in `groups.mjs`. The production build writes redirect pages that preserve query parameters and fragments. Check both language trees in `npm run preview`.

Update both languages and module maps with every feature change. With sibling `server` and `admin` checkouts, run `npm run sync:api` to regenerate the snapshot, page indexes and API references, then `npm run check:api` to compare with the source contracts and registered views. Review the diff and run `npm run build`. Standalone builds validate the committed snapshot, guide mapping and bilingual pages without a server checkout.

功能地图在 `site/.vitepress/theme/map.data.ts` 维护任务、双语节点和相对路径。构建时从同一份数据生成 Mermaid 流程图和窄屏步骤。正文截图用 Markdown 图片，链接到原图时可在页内放大，链接到其他教程时仍然跳转。

Edit task paths and bilingual labels in `site/.vitepress/theme/map.data.ts`. The build generates Mermaid diagrams and compact steps from the same data. Markdown screenshots support inline preview, including images linked to their originals. Images linking to other guides keep their navigation.

## 跟随版本更新 / Keep releases reproducible

- 发布后在两种语言的 `changelog/releases.md` 补充真实日期、四仓标签链接、迁移与回滚说明。保留历史标题锚点。路由调整时检查旧地址及语言切换。
- Skills 指南或切片命令变更后，按 `ai-development/usage.md` 重新计数，同步两种语言的结果表和 `site/.vitepress/data/measurements.mjs`。保留版本号、分词器和采集范围。无法复测时保留旧版本标注，不能将资料输入对照当作整体开发成本。
- After a release, update both changelogs with the date, all four tags, migration steps and rollback instructions. Keep historical anchors, redirects and language links working.
- When guides or topic selection change, repeat the measurement described in `ai-development/usage.md`. Update both tables and `site/.vitepress/data/measurements.mjs` together. Retain version, tokenizer and scope. Label historical results explicitly and report full-task costs separately.
