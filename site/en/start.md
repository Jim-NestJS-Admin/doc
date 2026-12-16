# Run locally for the first time

Sign in to a local test admin and open **System settings → Dictionaries**. You can also [practice without installing](./settings). If a teammate supplied a running environment, use its address, tenant code and account directly.

## 1. Check the tools

Install Git, Node.js 22 (at least 22.13), pnpm 10 and Docker with Compose. Start Docker. On Windows, use Git Bash. Begin in a new empty directory.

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

Keep `.env` out of Git. Leave other services at their defaults. SMS, AI and MCP are optional for this exercise.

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

Open another terminal in the **parent of both repositories**. Add `VITE_ADMIN_PROXY_TARGET=http://127.0.0.1:3000` to `admin/.env.local` so the frontend can reach the server.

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
| Missing menus | Verify tenant and organization, then [roles and plan](./access) |

On subsequent starts, start the containers, run `pnpm start:dev` in `server` and `pnpm dev` in `admin`.

Next, [configure a dropdown](./settings) or [make your first code change](./first-change).
