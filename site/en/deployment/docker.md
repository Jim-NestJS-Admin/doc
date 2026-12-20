# Single-host Docker deployment

Serve the admin over HTTPS on one Linux host. Nginx serves static assets and forwards API calls and long-lived connections. One NestJS process handles HTTP and background work. MySQL, Redis and private files use separate volumes. The [single-process Node setup](../guide/start) remains available.

::: warning Verification scope
Single-host startup and recovery, [1Panel updates](../deployment/panel) and [application VM failure](../deployment/scale) were tested. The database and queue replicas required a controlled handover. Physical host loss and incompatible schema changes require separate drills.
:::

## Prepare a clean environment

The tested amd64 MySQL 8.4 image needs x86-64-v2. If the container reports `CPU does not support x86-64-v2`, check the VM CPU model. Include the tracked `patches/` directory in the admin build.

Check out matching server and admin revisions in sibling directories and record both SHAs. Use Docker Engine, Compose v2 or later and Node 22.13+. Run these commands in server. For existing data, start with [upgrades](../deployment/rollback) and skip first-time provisioning.

```bash
docker compose version
chmod 0644 deploy/stack/runtime-user.sh
node deploy/stack/configure.mjs https://admin.example.org:8443 release-1
mkdir -p deploy/stack/tls
```

Replace the example domain, port and unique release tag. The generator creates a new `deploy/stack/.env` without overwriting. Protect it. Place the certificate chain and matching key under `deploy/stack/tls/` as `fullchain.pem` and `privkey.pem`. Restrict key access and keep all three files out of Git. The listener defaults to `127.0.0.1:8443`. Use a tunnel or [1Panel proxy](../deployment/panel). For direct access, set `JIM_BIND` to an approved interface and check the firewall and `PUBLIC_ORIGIN`.

## Build and start

```bash
stack() { docker compose --env-file deploy/stack/.env -f deploy/stack/docker-compose.yml "$@"; }
stack config --quiet
stack build api web
stack up --no-build -d --wait --wait-timeout 240
stack ps -a
```

Keep the shell function for subsequent steps. `JIM_MODE=init` provisions accounts only in an empty schema. After dependency health checks, `migrate` takes the migration lock and must exit successfully before startup. Investigate failures without removing volumes.

| Tenant | Account | Initial credential |
| --- | --- | --- |
| default | admin | BOOTSTRAP_PASSWORD |
| platform | admin | PLATFORM_PASSWORD |

Sign in separately, rotate both passwords and back up essential keys. Remove both initial password entries, set `JIM_MODE=upgrade`, recreate the migration job and verify the old passwords fail. The development generator and demo tenant are disabled.

### Database and tooling isolation

MySQL creates `jim_runtime` on a fresh volume. API and Worker use `RUNTIME_DB_PASSWORD` with SELECT, INSERT, UPDATE and DELETE on `jim_admin`. Keep `jim_app` and `DB_PASSWORD` for migrations. For existing volumes follow the [account upgrade](../deployment/rollback). Production omits the test order module and retains migration history. `/docs` and unregistered development endpoints should return 404.

## Verify and troubleshoot

```bash
stack ps -a
stack logs --tail=50 migrate
curl -fsS https://admin.example.org:8443/health
```

With the backend built, run `pnpm jim deployment` from source or call `inspect_deployment` in development MCP. It checks inputs and TLS identity without contacting Docker. Share redacted error codes only. Verify sign-in, deep links, file round trips, WebSocket after enabling realtime, logout and rejection of the old session.

For a 502 check API health and service DNS. For sign-in issues compare the external HTTPS origin and port. Test and reload Nginx after certificate rotation. OAuth and business MCP are off by default. Follow the [authorization guide](../oauth/oauth).

## When the login screen never appears

Inspect `/platform-config.json` in Network. Expect a 200 response containing JSON with a `Title` property. HTML indicates a route fallback. For a 403 check whether the build preserved mode 0600 on public files. Rebuild with the updated `admin/Dockerfile`. Limit permission changes to public assets and protect keys, environment files and private attachments.
