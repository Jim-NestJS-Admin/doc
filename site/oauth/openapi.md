# OpenAPI 与接口调试

## 用一条设备请求检查契约

在隔离开发环境的 `server` 中导出管理端契约。审核并保存后端变更后再执行前端步骤。

```bash
cd server
pnpm openapi:export
cd ../admin
pnpm gen:api
pnpm gen:api:check
pnpm typecheck
```

在 `server/openapi/admin.json` 查找 `/admin/asset/device/page`，记录方法、`operationId` 和请求模型。在 `admin/src/api/schema.d.ts` 找同名操作。若没装设备模块，可以改查 `/admin/order/test/page`。

## 浏览器对照

打开列表，在网络面板比较翻页前后的请求，确认页码变化、返回总数与页面一致。生成客户端出现旧字段时先核对 `api-source/admin.json` 与后端提交，不要手改生成文件。

管理端会话不能直接当外部授权使用。外部应用按[OAuth](./oauth)核对资源和范围，工具调用按[业务 MCP](../mcp/mcp)完成授权。
