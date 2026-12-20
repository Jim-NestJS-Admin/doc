# Deploy with 1Panel

**Build images on the target host before importing by path.** On an isolated Linux host we verified the 1Panel 2.6.1 sign-in page, a separate Compose project and two HTTPS layers using Nginx. Creating the stack and an OpenResty website through the panel still needs verification.

## Option A · New host

1. Place server and admin under `/opt/jim/` on the Linux host. Follow [single-host setup](../deployment/docker) using the final origin such as `https://admin.example.org`. The inner gateway also needs its own valid chain and key.
2. In server, define the `stack` function from the single-host guide. Run the commands below. Select `/opt/jim/server/deploy/stack/docker-compose.panel.yml` in the Compose path picker. Verify the adjacent `.env` and the project name. If interpolation fails, use the CLI to manage the stack. Never paste expanded secrets.
3. Confirm a successful migration exit. Create a reverse proxy site, bind the domain and configure public HTTPS. With host networking, target `https://127.0.0.1:8443`. For an isolated OpenResty network, verify reachability and use a restricted shared network and service DNS. Container loopback reaches the container itself.
4. Preserve Host, verify upstream TLS and send SNI matching the gateway certificate. Forward Upgrade and Connection. Disable API caching and stream buffering. The inner gateway initially sees the proxy IP. Restrict trusted proxies before enabling real client IP handling.

### Generate the path-based Compose file

```bash
stack config --quiet
stack build api web
node deploy/stack/panel.mjs
docker compose --env-file deploy/stack/.env -f deploy/stack/docker-compose.panel.yml config --quiet
```

The generator only creates a new file. It uses the prebuilt application images, keeps variable references, health checks and migration order, and sets absolute host paths for TLS, gateway configuration and the database bootstrap script. Back up the previous file and compare changes after moving or upgrading. Keep the project name stable for upgrades. Use a separate name and port for restore drills.

## Option B · Reuse existing services

Review this variant separately. Provision `jim_admin`, a migration user `jim_app` limited to that database, and a `jim_runtime` account with only SELECT, INSERT, UPDATE and DELETE. Give them separate `DB_PASSWORD` and `RUNTIME_DB_PASSWORD` values. Use a dedicated password-protected Redis instance and keep administrator credentials out of the application.

- In a deployment copy, remove bundled mysql and redis services and their volumes. Configure private service addresses, ports and passwords in `x-service.environment`. Replace the migration dependency on bundled services with an external readiness check.
- Check existing history and users on a copy before choosing upgrade. Back up the database, queues, private files and keys separately from the website. Use one management entry point to avoid two Compose projects.

## Acceptance

Verify health, sign-in, uploads, long-lived connections, revocation, upgrades and [isolated restore](../deployment/rollback). Package a local application template only once versioned images are available for distribution.

[1Panel · Compose](https://docs.fit2cloud.com/1panel/user_manual/containers/compose/) · [Reverse proxy](https://docs.fit2cloud.com/1panel/user_manual/websites/website-create/) · [Site configuration](https://docs.fit2cloud.com/1panel/user_manual/websites/website-config-basic/)
