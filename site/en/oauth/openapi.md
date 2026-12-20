# OpenAPI and debugging

## Inspect a device contract

Export the admin contract in an isolated development workspace. Review and save the backend change before running the frontend commands.

```bash
cd server
pnpm openapi:export
cd ../admin
pnpm gen:api
pnpm gen:api:check
pnpm typecheck
```

Find `/admin/asset/device/page` in `server/openapi/admin.json` and note its method, `operationId` and request schema. Find the same operation in `admin/src/api/schema.d.ts`. Without the device example, use `/admin/order/test/page`.

## Compare with the browser

Change pages and compare requests in Network. Check the page number and total. If generated fields are stale, compare `api-source/admin.json` with the backend revision before regenerating.

An admin session is separate from external authorization. External clients should check the resource and scopes in [OAuth](./oauth) and follow [business MCP](../mcp/mcp) for tools.
