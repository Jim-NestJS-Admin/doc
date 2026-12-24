# Build your own service

For independent CRUD, follow the [order module tutorial](./order-service).

Run the parcel weight calculation in a separate process while the host continues to handle data and permissions. For the generator walkthrough, [sign in locally](../guide/start) in an isolated training project. Leave MySQL and Redis running, stop both dev processes and run commands in `server` unless stated otherwise.

## 1. Generate the parcel module

Select **Generate a standalone-capable calculation service** in **Developer tools → Code generation**, or use the CLI below. Choose one path. The bundled `server/.agents/skills/jim-crud/references/service.json` sets `options.serviceEnabled: true`.

::: details Copy the full spec if the fixture is missing

```json
{
  "version": 1,
  "moduleName": "warehouse",
  "businessName": "parcel",
  "title": "包裹台账",
  "permissionPrefix": "warehouse:parcel",
  "tableName": "warehouse_parcel",
  "template": "single",
  "options": {
    "scopeEnabled": true,
    "deleteMode": "soft",
    "exportEnabled": false,
    "serviceEnabled": true
  },
  "fields": [
    {
      "property": "parcelNo",
      "column": "parcel_no",
      "label": "包裹编号",
      "type": "string",
      "length": 40,
      "unique": true
    },
    {
      "property": "quantity",
      "column": "quantity",
      "label": "件数",
      "type": "int"
    },
    {
      "property": "unitValue",
      "column": "unit_value",
      "label": "单件重量（克）",
      "type": "int"
    },
    {
      "property": "enabled",
      "column": "enabled",
      "label": "启用",
      "type": "boolean",
      "defaultValue": true
    }
  ]
}
```
:::

Update the existing entries in `server/.env` for your checkout and test tenant. Use absolute paths, keep existing credentials and confirm the practice database has the `sys_codegen` table.

```dotenv
NODE_ENV=development
CODEGEN_ENABLED=true
CODEGEN_TENANT_ID=1
CODEGEN_SERVER_ROOT=D:/work/jim/server
CODEGEN_ADMIN_ROOT=D:/work/jim/admin
```

```bash
pnpm build
pnpm jim plan .agents/skills/jim-crud/references/service.json
pnpm codegen .agents/skills/jim-crud/references/service.json --check --json
pnpm codegen .agents/skills/jim-crud/references/service.json --preview --json
```

Review the file list and table `warehouse_parcel`. Replace `FINGERPRINT` with this preview’s `fingerprint`.

```bash
pnpm codegen .agents/skills/jim-crud/references/service.json --write --confirm FINGERPRINT --json
pnpm jim sync
```

Check that `skipped` and `failed` are empty and the registration plan only affects the intended module. Replace **each** `DIGEST` with the value from the preview of that same operation. Initial registration adds a controller, menus and a table, so it needs a build and migrations.

```bash
pnpm jim sync --apply DIGEST
pnpm build
node dist/scripts/bootstrap-local.js --migrate-only
node dist/scripts/bootstrap-local.js --menus-only
node dist/scripts/export-openapi.js
```

Review the exported contract. Run `pnpm gen:api` and `pnpm typecheck` in `admin`. Set `CODEGEN_ENABLED` back to `false` in `server/.env`.

## 2. Start in the host {#create}

Run in `server`. Use an available port (default 17801). For a different port, add the same `--port NUMBER` to both lines. Keep the manifest private.

```bash
pnpm jim service init warehouse-parcel warehouse/warehouse-parcel
pnpm jim service init warehouse-parcel warehouse/warehouse-parcel --apply DIGEST
```

Set `JIM_SERVICES_CONFIG=.env.services.json` in `server/.env`. Run `node dist/main.js` in `server` and `pnpm dev` in `admin`. Add the new menu and buttons to the test tenant’s plan, grant the business role access and sign in again.

Grant `warehouse:parcel:calculate`. In the [local API docs](http://127.0.0.1:3000/docs), authenticate as the test user, send `{"quantity":3,"unitValue":125}` to `POST /admin/warehouse/parcel/calculate` and expect `data.total = 375`.

## 3. Start the worker and restart the host {#remote}

In a separate terminal, keep this process running.

```bash
pnpm jim service start warehouse-parcel blue
```

In another terminal check the target, replace `DIGEST` with the fresh digest and confirm. A failed probe leaves the file unchanged.

```bash
pnpm jim service switch warehouse-parcel remote
pnpm jim service switch warehouse-parcel remote --apply DIGEST
```

**Restart the host** with `node dist/main.js`. The application reads its deployment settings at startup. Run the same calculation, expect 375 and check the service under Platform → Runtime monitoring.

```bash
pnpm jim service status warehouse-parcel
```

Check the worker PID, readiness and call count before and after an operation. Local status checks the on-disk build only. To return to the host, preview and confirm, restart the host and verify it before stopping the worker.

```bash
pnpm jim service switch warehouse-parcel local
pnpm jim service switch warehouse-parcel local --apply DIGEST
```

## Existing calculations {#custom}

For a trusted pure calculation, follow `server/src/modules/code-rule/service/code-preview.service.ts`. Declare `@JimService` on the provider and `@JimMethod` with input, output and sample on one safe method. To exercise the bundled preview use `pnpm jim service init code-preview code-rule/code-preview`, then repeat the commands above with `code-preview`. Preview a number without consuming a sequence. Keep registration, authorization, transactions and side effects in the host.

## Read-only review with development MCP {#agent}

> Read the service topic with read_guide. Use inspect_services to find warehouse-parcel, then preview_service_change with action remote if local. List missing steps. Do not execute changes, display secrets or access live services.
