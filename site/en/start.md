# Local setup

Use Node.js 22, pnpm 10 and Docker. Keep the two repositories next to each other so the frontend generator can read the API export. The commands below use Bash.

## Get the code

```bash
corepack enable
git clone https://github.com/Jim-NestJS-Admin/server.git
git clone https://github.com/Jim-NestJS-Admin/admin.git
cd server
cp .env.example .env
```

## Start the backend

Use a fresh local development database. Set `DB_NAME` to `jim_admin_local` and generate independent random secrets for MySQL, Redis and `AUTH_JWT_SECRET`. Set `AUTH_ADMIN_ORIGINS` to `http://127.0.0.1:8851`. Keep environment files out of Git.

```bash
docker compose --env-file .env -f deploy/docker-compose.yml up -d
pnpm install --frozen-lockfile
pnpm bootstrap:local
pnpm start:dev
```

The bootstrap runs migrations, seeds the catalog and creates a local administrator. Open `http://127.0.0.1:3000/docs` to inspect the development API. If you change the port, update the proxy below.

## Start the admin

In a second terminal, open `admin`. Set `VITE_ADMIN_PROXY_TARGET=http://127.0.0.1:3000` in `.env.local`.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Visit `http://127.0.0.1:8851`. Sign in with the local administrator and change the initial password. Open your profile and refresh to check that the session survives a reload. Next, [trace a request](./architecture).
