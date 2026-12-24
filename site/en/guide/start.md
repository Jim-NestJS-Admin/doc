# Run locally for the first time

Sign in and open **System settings → Dictionaries** to see the seeded entries. Already set up? Use the [restart guide](./troubleshooting). If you have an account and a running server, go straight to sign-in.

## 1. Check the tools

Use Git, Node.js 22.13+ and pnpm 10.28.0. Jim requires **MySQL 8 and Redis**. Start your local services and prepare an empty, isolated MySQL database named `jim_admin_local` with a development account that has a nonempty password and can run migrations (create and alter tables, manage indexes) and read and write in that database. If you need both services, choose Docker in step 3.

## 2. Download both projects

Open a terminal in a new folder.

```bash
git clone https://github.com/Jim-NestJS-Admin/server.git
git clone https://github.com/Jim-NestJS-Admin/admin.git
cd server
pnpm install --frozen-lockfile
```

## 3. Configure the local environment

Stay in `server`. **Choose one tab.** Check that your source copy includes `setup:local` in `server/package.json`. For the v1.0.0 release, expand the manual instructions below.

::: code-group
```bash [Existing MySQL and Redis]
pnpm setup:local
```

```bash [New services in Docker]
pnpm setup:local --compose
docker compose -p jim-first-dev --env-file .env -f deploy/docker-compose.yml up -d --wait
```
:::

- **Existing services**　Enter your MySQL port, username and password, then the Redis port and password. Enter accepts a default. Password input stays hidden. The wizard connects only to `127.0.0.1`. It checks access to an empty database and a Redis PING before writing files.
- **Docker**　Start Docker with Compose v2. Use free ports 3306 and 6379 and a fresh project name. The first command generates credentials offline. The second starts both services and waits for them. Existing volumes retain their original passwords.

Check for `server/.env` and `admin/.env.local`. The wizard prepares the frontend proxy, security keys and initial password. Keep both files private.

::: details Manual setup for v1.0.0 or checking an existing configuration

For new Docker volumes on v1.0.0 keep `DB_USER=jim_admin`. Generate separate random values for `DB_PASSWORD`, `REDIS_PASSWORD` and `MYSQL_ROOT_PASSWORD`. After configuring both files below, run only the second command in the Docker tab to start the services.
In a fresh checkout, copy `server/.env.example` to `server/.env`. If a file already exists, preserve its keys. For local services use these settings.

| Variable | Local value |
|---|---|
| `NODE_ENV`, `PORT` | `development`, `3000` |
| `DB_HOST`, `DB_PORT`, `DB_NAME` | `127.0.0.1`, `3306`, `jim_admin_local` |
| `DB_USER`, `DB_PASSWORD` | Existing development database credentials |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` | `127.0.0.1`, `6379`, actual password or empty |
| `AUTH_ADMIN_ORIGINS` | `http://127.0.0.1:8851` |
| `AUTH_JWT_SECRET`, `AUTH_TOTP_KEY` | Separate 64-character random hex strings |
| `BOOTSTRAP_USERNAME`, `BOOTSTRAP_PASSWORD` | Uncomment both, use `admin` and a separate generated password |

Run this once per value. The administrator password must contain letters and digits and be 8 to 72 bytes long. Keep the output private.

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Create `admin/.env.local` with these two lines.

```dotenv
VITE_PORT=8851
VITE_ADMIN_PROXY_TARGET=http://127.0.0.1:3000
```
:::

## 4. Start the server

Confirm the target is your own empty local database. Run the first command **once** to create tables, seed menus and dictionaries and create the admin account.

```bash
pnpm bootstrap:local
pnpm start:dev
```

Open the [API documentation](http://127.0.0.1:3000/docs) and leave this terminal running.

## 5. Start the frontend

Open another terminal in the directory containing `server` and `admin`.

```bash
cd admin
pnpm install --frozen-lockfile
pnpm dev
```

Open the [local admin](http://127.0.0.1:8851). Leave the tenant blank for **default**, enter **admin**, the `BOOTSTRAP_PASSWORD` from `server/.env` and the **4-character code** in the image. The code is case-insensitive. Click the image to refresh it. A fresh installation needs no authenticator code. You should see the dashboard.

[![Profile with account and avatar controls](/images/guides/login-en.png)](/images/guides/login-en.png)

Next, [install Skills](../skills/catalog), [connect the development MCP](../dev-mcp/connect) or [choose a way to build a device register](../quick/prepare).

## FAQ

| Symptom | What to do |
|---|---|
| Existing configuration | The wizard preserves existing files. [Restart](./troubleshooting) an initialized project or use step 3 to complete a missing file manually |
| MySQL or Redis check failed | Check local services, ports and access. Only check containers if you use Docker. Preserve existing volumes |
| Process environment overrides | Retry in a development terminal with no database, Redis or authentication overrides |
| Missing verification challenge | Check API docs and the frontend proxy. Restart the frontend after changing its configuration |
| Login rejected | Use tenant `default`. Repeating initialization keeps existing passwords |

::: details Advanced · Export a new project and rehearse a release

## Create another project from your team template

Start with clean sibling server and admin repositories. Commit reviewed changes first. From server, choose a sibling directory that does not exist.

```sh
pnpm build
pnpm jim init ../demo --modules supplier --setup
pnpm jim init ../demo --modules supplier --setup --apply
```

Review the source revisions, modules and destination before running the command with `--apply`. Keep the generated `server/.env` and `admin/.env.local` private.

From the original `server` directory, switch to the new project and install dependencies.

```bash
cd ../demo
git -C server init
git -C admin init
pnpm --dir admin install --frozen-lockfile
cd server
pnpm install --frozen-lockfile
pnpm build
```

Set `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `REDIS_PORT` and `REDIS_PASSWORD` in the new `server/.env` for separate local MySQL and Redis instances. Keep the generated secrets.

Make an initial Git commit in each new repository. Review the file list first and exclude local configuration, logs and dependencies.

Confirm that `jim_admin_local` is empty on the new instance. Run `pnpm jim doctor --live`. Run `pnpm bootstrap:local` once only after `mysql`, `redis` and `bootstrap.credentials` pass.

## Rehearse a release

1. In isolation, rehearse migration and backup restoration. Run type checks, tests and builds on both sides, then `pnpm smoke:production` in admin.
2. From server run `pnpm jim release-check .env.production` against an untracked candidate configuration. It checks HTTPS origins, development flags, placeholder credentials, build entry points and API digests without connecting to production or printing secrets.
3. Start the isolated API. Replace 3000 in `pnpm jim benchmark 3000` with its port. After one warm-up, eight workers issue 200 health checks. Compare failures, P95 and P99 under identical conditions. Also measure authenticated reads and core transactions. Stop test processes and remove temporary credentials.

Release approval remains a human decision. Verify secrets management, load balancing, real client logout delivery and production capacity separately.
:::
