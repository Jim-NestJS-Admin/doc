# Deploy the order module independently

Use the generated NestJS module when CRUD needs a separate process with shared storage. To install a plugin from the admin UI, see [Plugin management](./plugins).

## 1. Generate a fulfillment order module {#generate}

[Sign in locally](../guide/start) in a practice checkout with `src/core/module-runtime`. Stop the dev servers and keep MySQL and Redis running. Use a dedicated practice database. Set these values in `server/.env` with your own paths and test tenant ID.

```dotenv
NODE_ENV=development
CODEGEN_ENABLED=true
CODEGEN_TENANT_ID=1
CODEGEN_SERVER_ROOT=D:/work/jim/server
CODEGEN_ADMIN_ROOT=D:/work/jim/admin
```

Select **Allow standalone deployment of the full module** in the generator, corresponding to `options.moduleEnabled: true`. For this exercise use the bundled spec in `server` instead of running the wizard twice.

```bash
pnpm build
pnpm jim plan .agents/skills/jim-crud/references/module.json
pnpm codegen .agents/skills/jim-crud/references/module.json --check --json
pnpm codegen .agents/skills/jim-crud/references/module.json --preview --json
```

Verify the table `fulfillment_order` and the proposed files. Replace `FINGERPRINT` with the fingerprint from this preview.

```bash
pnpm codegen .agents/skills/jim-crud/references/module.json --write --confirm FINGERPRINT --json
pnpm jim sync
```

Check that `skipped` and `failed` are empty and review registration. Replace each `DIGEST` below with the digest from its own preview.

```bash
pnpm jim sync --apply DIGEST
pnpm build
node dist/scripts/bootstrap-local.js --migrate-only
node dist/scripts/bootstrap-local.js --menus-only
node dist/scripts/export-openapi.js
```

Run `pnpm gen:api` and `pnpm typecheck` in `admin`. Back in `server`, set `CODEGEN_ENABLED=false`.

## 2. Start in the host {#create}

Run in `server`. Use an available port (default 17901). For a different port, add the same `--port NUMBER` to both lines. Keep the manifest private.

```bash
pnpm jim module init fulfillment-order fulfillment/order
pnpm jim module init fulfillment-order fulfillment/order --apply DIGEST
```

Set `JIM_MODULES_CONFIG=.env.modules.json` in `server/.env`. Run `node dist/main.js` in `server` and `pnpm dev` in `admin`. Add the new menu and buttons to the test tenant’s plan, grant the business role access and sign in again.

Open the order menu, create `QA-001` with quantity 3 and note `fragile` and search by order number.

## 3. Start the worker and restart the host {#remote}

In a separate terminal, keep this process running.

```bash
pnpm jim module start fulfillment-order blue
```

In another terminal check the target, replace `DIGEST` with the fresh digest and confirm. A failed probe leaves the file unchanged.

```bash
pnpm jim module switch fulfillment-order remote
pnpm jim module switch fulfillment-order remote --apply DIGEST
```

**Restart the host** with `node dist/main.js`. The application reads its deployment settings at startup. Open `QA-001`, change the quantity to 5 and verify the detail. A read-only user should be denied writes. Verify tenant isolation.

```bash
pnpm jim module status fulfillment-order
```

Check the worker PID, readiness and call count before and after an operation. Local status checks the on-disk build only. To return to the host, preview and confirm, restart the host and verify it before stopping the worker.

```bash
pnpm jim module switch fulfillment-order local
pnpm jim module switch fulfillment-order local --apply DIGEST
```

## Deployment boundaries {#release}

Use a trusted `@JimModule` and compatible schema. Only declared routes are served. Host and worker share MySQL, Redis, access settings and file storage. Check the result of an uncertain write before retrying with the original idempotency key. Disable automatic write retries at the proxy.

Use the production build with `NODE_ENV=production`. Supply `JIM_MODULES_CONFIG` as an absolute private path in the process environment and configure the shared volume. Set the target version to match the build. For another machine use a private HTTPS origin with a reverse proxy on the worker machine, set `JIM_MODULE_PORT` to its loopback port and restrict ingress. Start and probe in separate terminals.

```bash
node dist/module-main.js start fulfillment-order blue
node dist/module-main.js probe fulfillment-order blue
```

Apply configuration changes by restarting each host. [Plan a multi-instance deployment](../deployment/scale).

## Read-only review with development MCP {#agent}

> Read the module topic with read_guide. Use inspect_modules to find fulfillment-order, then preview_module_change with action remote if local. List missing steps. Do not execute changes, display secrets or access live services.
