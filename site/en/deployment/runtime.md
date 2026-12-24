# Runtime and health checks

Install signed plugins in [Platform → Plugin management](../modules/plugins). For a NestJS module with a separate process, see the [order deployment guide](../modules/order-service).

Before launch, use `pnpm jim deployment` or `inspect_deployment` in development MCP to check the inputs in `deploy/stack/`. After launch check `/health` and business operations. See [installation](../deployment/docker), [split mode](../deployment/scale) and [rollback](../deployment/rollback).

If messages lag, separate backend health from live updates. Check health first. Then ask a platform admin to open **平台管理 → 实时通信**. An offline socket does not mean the backend is down.

[![Connection state and test button with real-time updates off](/images/guides/realtime-en.png)](/images/guides/realtime-en.png)

## Upgrade an existing development environment

Back up local data and check `DB_NAME` and the connection target. For first-time setup see [Local setup](../guide/start). Run these commands in `server` when needed.

| Command | Use case |
| --- | --- |
| `pnpm migration:local` | Apply new migrations to the local development database |
| `pnpm menus:local` | Sync local menus and permission caches after adding modules |

Sign in again and check plans and roles. Keep local initialization commands away from production.

## Check configuration by feature

| Feature | Server settings |
| --- | --- |
| Browser origins | Set `AUTH_ADMIN_ORIGINS`, `CORS_WEB_ORIGINS` and `CORS_APP_ORIGINS` separately |
| Developer tools | Production startup rejects `SWAGGER_ENABLED=true`, `CODEGEN_ENABLED=true` and `OPENAPI_EXPORT=true`. Remove legacy overrides before upgrading |
| Third-party integrations | Store `INTEGRATION_MASTER_KEY` separately from the OAuth master key |
| Authorization | `OAUTH_ENABLED`, `OAUTH_ISSUER`, signing and encryption keys |
| MCP | `MCP_ENABLED`, `MCP_ALLOWED_ORIGINS`, tenant settings and role admission |

See `server/.env.example` for variable names. Keep secrets on the server. Use HTTPS for sign-in and authorization callbacks. Verify origins and trusted proxies behind a reverse proxy.

Set `NODE_ENV` explicitly before running the server. The release image accepts only `production`. A production project file cannot be downgraded through a conflicting process flag. In a disposable build run `node test/production-tools.mjs` after building the server to check CLI, development MCP, export and local initialization refusals. Do not use production credentials for the check. `RUNTIME_ACCOUNT_PERMISSIONS` means the MySQL initialization script is not a regular file or may not be readable in the container.

## Inspect the current instance

Sign in with a platform account and open **Platform → Runtime monitor**. The page takes one sample when opened. Press **Refresh** to sample again. If the menu is missing, check the local menu sync and the role's `platform:monitor:info` permission.

**Business services** shows the current host’s calculation services, targets, versions and call counts. Try a [calculation](../modules/service), then refresh. Check [independent CRUD workers](../modules/order-service) separately using the CLI and a real test request.

- **Process uptime** resets after a restart. Behind a load balancer, successive requests can reach different instances.
- **Resident memory** reports physical memory used by this process. The heap numbers show used and allocated bytes converted to MiB. The second value does not indicate host capacity.
- **Database and Redis** reflect the latest probes. On failure, check the dependency and backend logs. The elapsed time covers both probes running concurrently.

### What if a refresh fails?

| What you see | What to do |
| --- | --- |
| “Check failed” next to Redis or the database | The snapshot arrived. Check the sample time, then investigate that service. |
| “Could not load the snapshot” | Check your connection to the backend and select **Refresh**. A missing snapshot alone cannot tell you whether Redis or the database is down. |
| “Your session changed” | The previous sample was cleared. Check your account and organization, then select **Refresh**. |
| “You don't have permission to access this page” | Check that you are using a platform account and ask the administrator to verify your monitor permission. Business tenants cannot access this page. |

After you change organizations or lose access, a delayed response from the previous session cannot repopulate the monitor.

Read the same snapshot with the generated client. The response omits host names, connection details and exception traces.

```ts
const { data } = await api.platformMonitorInfo({})
console.log(data.sampledAt, data.database, data.redis)
```

## Health and retries

Call `GET /health` on the backend. A healthy response has `status` set to `ok`. A failed check produces HTTP 503. Inspect `checks` for individual results. Health checks live outside the admin OpenAPI.

For writes covered by the idempotency interceptor, reuse the same `Idempotency-Key` when retrying a request. Use a new key for a different action. On a version conflict, reload the data and review changes with the user.

## Try it in a terminal

Run in a terminal and adjust the backend port as needed. Expect HTTP 200 and `status` equal to `ok`.

```bash
curl -i http://127.0.0.1:3000/health
```
