# 同步前后端接口

后台客户端来自服务端公开给管理端的 OpenAPI 契约。改动参数或返回值后，先更新控制器的操作标识、权限和 DTO，再重新生成。

先找一个可以对照的字段。站点管理表头「默认语言」对应 `defaultLocale`。在网络面板查看 `site/page` 的那一行，再到 `admin/src/api/schema.d.ts` 搜索 `CmsSiteRow`。两边一致时无需重新生成。

[![站点列表中的示例官网及默认语言](/images/guides/sites-zh.png)](/images/guides/sites-zh.png)

## 从仓库父目录执行

先核对 `server/openapi/admin.json` 与生成代码，导出后、切换到管理端前，在后端的本地 Git 仓库保存这次契约变更。只暂存检查过的源码和契约，排除环境文件。没有提交时 `gen:api` 无法确认来源。无 Git 副本只有在持有匹配的后端提交号时，才使用 `node scripts/gen-api.mjs --source-revision <后端提交号>`。

```bash
cd server
pnpm openapi:export
cd ../admin
pnpm gen:api
pnpm gen:api:check
pnpm gen:crud-schema
pnpm gen:crud-schema:check
pnpm typecheck
```

检查后端 `openapi/admin.json` 和前端 `api-source/admin.json` 的差异。生成器会同步客户端、类型与权限映射，避免手改 `src/api`。如果只是调整页面布局，就不需要重新生成。

## 在 Vue 中请求站点

```ts
import { api } from '@/api/client'

const { data } = await api.cmsSitePage({
  body: { page: 1, size: 20 }
})
const sites = data.list
```

分页控制器需要读取 `data.total`。搜索词或站点变化后重置页码。生产页面还应处理加载、空结果、失败和请求取消。

## 常见冲突

若另一分支也改动了接口，先合并服务端 DTO 和控制器的实际变更，再重新生成两端文件。检查新操作是否具有唯一的 `operationId`，以及是否绑定了正确的权限。

## 更新开发文档

后台和会员 OpenAPI 更新后，在与 `server`、`admin` 同级的 `doc` 仓库执行 `npm run sync:api` 和 `npm run check:api`。新增资源需要在 `site/.vitepress/groups.mjs` 分配到唯一的指南。同步两种语言的操作示例，再执行 `npm run build`。可在[接口速查](../reference/api)按操作名核对权限。
