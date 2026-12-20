# Run locally for the first time

For a containerized app, see [Docker](../deployment/docker) or [1Panel](../deployment/panel). Here only MySQL and Redis run in containers so you can debug both apps directly.

Sign in to a local test admin and open **System settings → Dictionaries**. You can also [practice without installing](../system/settings). If a teammate supplied a running environment, use its address, tenant code and account directly.

Run these two apps with MySQL and Redis. See [the stack and prerequisites](../guide/stack) for included tools, optional services and how the ports connect.

## 1. Check the tools

Install Git, Node.js 22 (at least 22.13), pnpm 10.28.0 and Docker with Compose. Start Docker. On Windows, use Git Bash. Begin in a new empty directory.

```bash
node -v
corepack enable
pnpm -v
docker compose version
```

Check that Node, pnpm and Compose print their versions. If a command is missing, install the tool and reopen the terminal.

## 2. Download both projects

```bash
git clone https://github.com/Jim-NestJS-Admin/server.git
git clone https://github.com/Jim-NestJS-Admin/admin.git
cd server
cp .env.example .env
```

You are now in `server`, which provides authentication, data and permission checks. Its sibling `admin` contains the browser interface. Keep them side by side for API synchronization.

## 3. Configure the local environment

Open the new `server/.env` in an editor. Edit existing keys in place. Use a fresh development environment and preserve any existing configuration.

| Keys | Values |
| --- | --- |
| `NODE_ENV`, `DB_HOST`, `REDIS_HOST` | `development`, `127.0.0.1`, `127.0.0.1` respectively |
| `DB_NAME` | `jim_admin_local` is required by the bootstrap script |
| `DB_PASSWORD`, `MYSQL_ROOT_PASSWORD`, `REDIS_PASSWORD` | Separate random passwords set before the database first starts |
| `AUTH_JWT_SECRET` | A separate random string of at least 32 characters |
| `AUTH_ADMIN_ORIGINS` | `http://127.0.0.1:8851` to match the browser address |
| `BOOTSTRAP_USERNAME`, `BOOTSTRAP_PASSWORD` | Uncomment or add these keys. Try `demo_admin` and choose your own password. Keep it private |

**Change both template defaults.** Replace the database name `jim_admin` with `jim_admin_local` and the admin origin `http://localhost:8848` with `http://127.0.0.1:8851`. Keep `DB_USER=jim_admin` for the local Compose setup. The database user and your admin sign-in are separate.

Full bootstrap requires `BOOTSTRAP_PASSWORD`. There is no fallback password. Use at least eight characters and at most 72 bytes, include letters and digits, and choose a value different from the username. After building, use `pnpm jim doctor` to check `bootstrap` against the local `.env` only. Run this command separately for each password and signing secret. Copy each result into its own field and keep the output private.

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Keep `.env` out of Git. Leave other services at their defaults. SMS, AI and MCP are optional for this exercise.

Compare these non-secret values with the two files. Keep the credentials and other settings from the steps above. Edit existing keys in place.

```dotenv [server/.env]
NODE_ENV=development
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=jim_admin_local
DB_USER=jim_admin
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
AUTH_ADMIN_ORIGINS=http://127.0.0.1:8851
```

```dotenv [admin/.env.local]
VITE_PORT=8851
VITE_ADMIN_PROXY_TARGET=http://127.0.0.1:3000
```

## 4. Start the server in terminal one

```bash
docker compose --env-file .env -f deploy/docker-compose.yml up -d
docker compose --env-file .env -f deploy/docker-compose.yml ps
```

Look for `mysql` and `redis`. If starting, repeat the second command until both report `healthy`.

```bash
pnpm install --frozen-lockfile
pnpm bootstrap:local
pnpm start:dev
```

`bootstrap:local` runs migrations, seeds menus and dictionaries and creates a development account in an empty database. **Use this for initial setup.** It does not reset existing passwords. Check `http://127.0.0.1:3000/docs` for the API reference and leave this terminal running.

## 5. Start the frontend in terminal two

Open another terminal in the **parent of both repositories**. Check that you saved the frontend settings from step 3 in `admin/.env.local`.

```bash
cd admin
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://127.0.0.1:8851`. Enter **`default`** as the tenant code and use the username and password from step 3. Complete the verification prompt. Open your profile and refresh. If still signed in, open **System settings → Dictionaries** (系统配置 → 字典管理).

Open your profile from the avatar menu. Check the account without changing or saving personal information.

[![Profile with account and avatar controls](/images/guides/login-en.png)](/images/guides/login-en.png)

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Bootstrap rejects the database | Verify environment, host and database name. Keep the local database restrictions in place |
| Cannot connect to the database | Check container health, ports and original initialization passwords. Preserve existing volumes |
| Login page loads without a verification image | Check the first terminal, API docs and proxy address. Restart the frontend after editing its environment |
| Login rejected | Check for a prefilled `platform` tenant. Existing accounts retain their original passwords |
| Missing menus | Verify tenant and organization, then [roles and plan](../permission/access) |

On subsequent starts, start the containers, run `pnpm start:dev` in `server` and `pnpm dev` in `admin`.

Next, [configure a dropdown](../system/settings) or [make your first code change](../guide/first-change).

## Create another project from your team template

Start with clean sibling server and admin repositories. Commit reviewed changes first. From server, choose a sibling directory that does not exist.

```sh
pnpm build
pnpm jim init ../demo --modules supplier --setup
pnpm jim init ../demo --modules supplier --setup --apply
```

Review source revisions and selected modules in the preview. The second init creates both source trees, START.md, server/.env and admin/.env.local. Read the randomly generated initial password only in your local configuration. Never post credentials to chat or Git. The export excludes Git history and existing database credentials.

Follow START.md to install dependencies separately. Use a unique Compose project and fresh volumes. Check MySQL, Redis, API and UI ports. Keep the proxy and allowed origins consistent. Verify the isolated database before initializing. Run `pnpm jim readiness` to locate missing prerequisites. See [development MCP](../mcp/mcp-development) and [sign-in](../security/login).

## Rehearse a release

1. In isolation, rehearse migration and backup restoration. Run type checks, tests and builds on both sides, then `pnpm smoke:production` in admin.
2. From server run `pnpm jim release-check .env.production` against an untracked candidate configuration. It checks HTTPS origins, development flags, placeholder credentials, build entry points and API digests without connecting to production or printing secrets.
3. Start the isolated API. Replace 3000 in `pnpm jim benchmark 3000` with its port. After one warm-up, eight workers issue 200 health checks. Compare failures, P95 and P99 under identical conditions. Also measure authenticated reads and core transactions. Stop test processes and remove temporary credentials.

Release approval remains a human decision. Verify secrets management, load balancing, real client logout delivery and production capacity separately.
