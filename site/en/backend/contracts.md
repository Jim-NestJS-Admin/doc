# Sync the API

The admin client is generated from the backend OpenAPI contract. When inputs or outputs change, update the operation ID, permission and DTO before generating code.

Pick one field to trace. In 站点管理, 默认语言 corresponds to `defaultLocale`. Compare a row in the `site/page` response with `CmsSiteRow` in `admin/src/api/schema.d.ts`. Skip regeneration if the contract is current.

[![Sample site and default language in the site list](/images/guides/sites-en.png)](/images/guides/sites-en.png)

## Start in the parent directory

Review the generated code and `server/openapi/admin.json`. After export, commit the reviewed source and contract locally in the backend before switching to the admin directory. Exclude environment files. With no commit, `gen:api` cannot identify the source. For an archive use `node scripts/gen-api.mjs --source-revision <backend-commit>` only if you know the matching revision.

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

Review `openapi/admin.json` in the backend and `api-source/admin.json` in the frontend. The generator updates the client, types and permission map. Keep `src/api` generated. Layout-only edits do not require regeneration.

## Request sites from Vue

```ts
import { api } from '@/api/client'

const { data } = await api.cmsSitePage({
  body: { page: 1, size: 20 }
})
const sites = data.list
```

Use `data.total` for pagination and reset the page when changing sites or keywords. Handle loading, empty results, errors and cancellation in the page component.

## Resolve conflicts

When two branches change the API, reconcile the actual DTO and controller changes first, then regenerate both sets of files. Check that each new operation has a unique `operationId` and the intended permission.

## Update the guides

After changing the admin or member OpenAPI, run `npm run sync:api` and `npm run check:api` in the `doc` repository alongside `server` and `admin`. Map new resources to exactly one guide in `site/.vitepress/groups.mjs`. Update the examples in both languages and run `npm run build`. Check the permission by operation ID in the [API reference](../reference/api).
