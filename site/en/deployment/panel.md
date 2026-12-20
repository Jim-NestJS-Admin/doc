# Deploy with 1Panel

**Start with path-based Compose.** Reuse the project files to retain versioning, dependency checks and rollback instructions. This procedure still requires verification in a live 1Panel installation.

## Option A · New host

1. Place server and admin under `/opt/jim/` on the Linux host. Follow [single-host setup](../deployment/docker) using the final origin such as `https://admin.example.org`. The inner gateway also needs its own valid chain and key.
2. Run `stack config --quiet` and `stack build api web` in server. In container orchestration select the path `/opt/jim/server/deploy/stack/docker-compose.yml`. Verify the working directory, adjacent `.env`, build paths and volume names. If the panel copies files or changes path resolution, start from the original CLI directory and monitor from the panel.
3. Confirm a successful migration exit. Create a reverse proxy site, bind the domain and configure public HTTPS. With host networking, target `https://127.0.0.1:8443`. For an isolated OpenResty network, verify reachability and use a restricted shared network and service DNS. Container loopback reaches the container itself.
4. Preserve Host, verify upstream TLS and send SNI matching the gateway certificate. Forward Upgrade and Connection. Disable API caching and stream buffering. The inner gateway initially sees the proxy IP. Restrict trusted proxies before enabling real client IP handling.

## Option B · Reuse existing services

Treat this as a separately reviewed variant. Provision an empty `jim_admin` database and a `jim_app` user scoped to it. Use a dedicated password-protected Redis instance. Keep shared service administrator credentials out of the application.

- In a deployment copy, remove bundled mysql and redis services and their volumes. Configure private service addresses, ports and passwords in `x-service.environment`. Replace the migration dependency on bundled services with an external readiness check.
- Check existing history and users on a copy before choosing upgrade. Back up the database, queues, private files and keys separately from the website. Use one management entry point to avoid two Compose projects.

## Acceptance

Verify health, sign-in, uploads, long-lived connections, revocation, upgrades and [isolated restore](../deployment/rollback). Package a local application template only once versioned images are available for distribution.

[1Panel · Compose](https://docs.fit2cloud.com/1panel/user_manual/containers/compose/) · [Reverse proxy](https://docs.fit2cloud.com/1panel/user_manual/websites/website-create/) · [Site configuration](https://docs.fit2cloud.com/1panel/user_manual/websites/website-config-basic/)
