# Tech stack and prerequisites

**A local sign-in needs two applications and two services.** Run `admin` and `server` with MySQL and Redis. The included Docker Compose file starts both services. You can skip the documentation site, cloud storage, SMS, enterprise apps and AI providers for now.

[Run locally](../guide/start) · [Upgrade an existing setup](../deployment/runtime) · [Find a guide by task](../reference/modules)

Each repository maintains a separate lockfile. The frontend uses Vite 7.3.8 and the backend test tools use Vite 8.3.7. Both include the [Vite development server security fix](https://github.com/advisories/GHSA-p4f5-76q4-ffq7). Run `pnpm install --frozen-lockfile` and `pnpm audit` in each directory to include development and production dependencies.

## Follow a sign-in request

1. Open `http://127.0.0.1:8851`. The browser loads the sign-in screen from `admin`. Vite forwards requests under `/admin`, including the captcha and sign-in requests, to `server` on port `3000`.
2. NestJS uses TypeORM to read tenants, accounts and permissions from MySQL. Redis keeps session state and backs the job queue. Start Redis even if you have no scheduled jobs.
3. After signing in, open your profile from the avatar menu and check the account. Refresh the page. If your profile still loads, the frontend can make authenticated requests.

[![Check the signed-in account in your profile](/images/guides/login-en.png)](/images/guides/login-en.png)

## What to install

| Component | Recommended local setup | How to check |
| --- | --- | --- |
| Source and dependencies | Git, Node.js 22.13 or later in the 22.x line, pnpm 10.28.0 | `git --version`, `node -v`, `pnpm -v`. Install dependencies separately in each repository |
| Database | MySQL 8.4 on `3306` | Create the local database, then run migrations for tables. It stores records, permissions and workflows |
| Sessions and queues | Redis 7.4 on `6379` | Local Compose requires a password. The server health check should report `redis` as healthy |
| API | `server` on `3000` | `GET /health` checks dependencies. Swagger is available at `/docs` by default in development |
| Admin UI | `admin` on `8851` | Open the sign-in page and check that the captcha loads |

The service versions come from the [local Compose file](https://github.com/Jim-NestJS-Admin/server/blob/main/deploy/docker-compose.yml). Docker with Compose can provision both containers and the database. If you already run isolated local services, prepare an empty database, a user with migration privileges and a dedicated Redis instance. Skip the container startup commands. Keep initialization away from shared databases.

## Where settings belong

| Location | What to check before first use |
| --- | --- |
| `server/.env` | Copy the [server template](https://github.com/Jim-NestJS-Admin/server/blob/main/.env.example). Set the database name, credentials, JWT signing secret, admin origin and bootstrap account. Compose reads the same file |
| `admin/.env.local` | See the [frontend template](https://github.com/Jim-NestJS-Admin/admin/blob/main/.env.example). Set the API proxy target and optionally the frontend port. Only use public values for `VITE_` variables because browsers can receive them |
| Admin UI after sign-in | Administrators manage system parameters, dictionaries, roles, tenant plans and module switches here. For missing menus check [access](../permission/access) |

**Which URL goes where?** The server's `AUTH_ADMIN_ORIGINS` lists the frontend origin you open in the browser. The frontend's `VITE_ADMIN_PROXY_TARGET` points to the API. If you move the UI to `8852`, allow `http://127.0.0.1:8852` on the server and keep the proxy target at `http://127.0.0.1:3000`. Restart the affected processes. See [local setup](../guide/start) for exact values and commands.

Check the API directly from a terminal, bypassing the frontend proxy.

```bash
curl -i http://127.0.0.1:3000/health
```

Expect HTTP 200 with `status` set to `ok` and both `database` and `redis` set to `ok` under `checks`. For a 503, check the failing service's host, port and password. If the API is healthy but the captcha is missing, verify the frontend proxy and the browser origin.

## What you can reuse

| Goal | Included tools | Starting point |
| --- | --- | --- |
| Add an endpoint | NestJS 12, TypeScript, TypeORM, Swagger / OpenAPI | Find a similar module in `server/src/modules`. Follow the [request lifecycle](../architecture/architecture) and [API contract](../backend/contracts) |
| Build an admin page | Vue 3, Vite 7, Pure Admin, Element Plus, Pinia, Axios | [Edit a page](../guide/first-change) in `admin/src/views` and reuse [CRUD](../crud/crud) |
| Build forms and approvals | PlusProComponents, FormCreate and the approval engine | Configure fields for a [standard editor](../crud/crud), design [dynamic forms](../form/forms) or collect [forms across departments](../examples/node-forms) |
| Control access and investigate issues | JWT, nestjs-cls request context, Pino logging, tenant and field permissions | Check [access rules](../permission/access) and compare [audit records](../system/audit) |
| Run background jobs | NestJS Schedule, BullMQ, Redis, WebSocket | Check [job history](../system/tasks) and enable [live updates](../integration/realtime) separately |
| Serve sites and apps | Multilingual, multi-site CMS and independent member sessions | Manage data with [sites and models](../cms/sites), build your own UI and integrate [member sign-in](../member/members) |
| Connect apps and AI assistants | oidc-provider and the MCP TypeScript SDK | Configure [app authorization](../oauth/oauth), then [expose an MCP resource](../mcp/mcp-development) |

## What can wait

| Feature | Additional setup |
| --- | --- |
| [File storage](../system/files) | Local storage needs a writable directory. COS, OSS and S3 need a private bucket, credentials and `INTEGRATION_MASTER_KEY` |
| [WeCom, DingTalk and Feishu](../integration/integrations) | Register a provider app, prepare a callback URL and `INTEGRATION_MASTER_KEY`, then configure sign-in for the tenant |
| [Built-in AI](../integration/ai) | Set `AI_MASTER_KEY`. For Anthropic check `AI_ANTHROPIC_API_KEY` and `AI_DEFAULT_MODEL`. Basic sign-in never needs a model call |
| [OAuth](../oauth/oauth) and [MCP](../mcp/mcp) | Both default to off. OAuth requires `OAUTH_ENABLED`, `OAUTH_ISSUER`, `OAUTH_JWKS`, `OAUTH_COOKIE_KEYS`, `OAUTH_MASTER_KEY` and the admin origin. MCP requires OAuth. Also check `MCP_ENABLED`, `MCP_ALLOWED_ORIGINS`, tenant settings and role access. External MCP assistants can work independently of built-in AI |

Each of `AI_MASTER_KEY`, `INTEGRATION_MASTER_KEY` and `OAUTH_MASTER_KEY` takes a separate 64-character hexadecimal string. Generate them only for the features you use.

Consult [server validation](https://github.com/Jim-NestJS-Admin/server/blob/main/src/core/config/env.validation.ts) and the [Vite proxy](https://github.com/Jim-NestJS-Admin/admin/blob/main/vite.config.ts) for implementation details. Continue to the [five setup steps](../guide/start).
