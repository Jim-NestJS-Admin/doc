# Deploy with 1Panel

**Import a prebuilt stack by path.** The browser workflow below was tested on 1Panel Community 2.6.1 with OpenResty in host network mode. A single host can run the default stack.

## Option A · New host

1. Place server and admin under `/opt/jim/` on the Linux host. Follow [single-host setup](../deployment/docker) using the final origin such as `https://admin.example.org`. The inner gateway also needs its own valid chain and key.
2. In server, define the `stack` function from the single-host guide. Run the commands below. Select `/opt/jim/server/deploy/stack/docker-compose.panel.yml` in the Compose path picker. Verify the adjacent `.env` and the project name. If interpolation fails, use the CLI to manage the stack. Never paste expanded secrets.
3. Confirm a successful migration exit. Create a reverse proxy site, bind the domain and configure public HTTPS. With host networking, target `https://127.0.0.1:8443`. For an isolated OpenResty network, verify reachability and use a restricted shared network and service DNS. Container loopback reaches the container itself.
4. Preserve Host, verify upstream TLS and send SNI matching the gateway certificate. Forward Upgrade and Connection. Disable API caching and stream buffering. The inner gateway initially sees the proxy IP. Restrict trusted proxies before enabling real client IP handling.

### Generate the path-based Compose file

```bash
chmod 0644 deploy/stack/runtime-user.sh
stack config --quiet
stack build api web
node deploy/stack/panel.mjs
docker compose --env-file deploy/stack/.env -f deploy/stack/docker-compose.panel.yml config --quiet
```

The generator only creates a new file. It uses the prebuilt application images, keeps variable references, health checks and migration order, and sets absolute host paths for TLS, gateway configuration and the database bootstrap script. Back up the previous file and compare changes after moving or upgrading. Keep the project name stable for upgrades. Use a separate name and port for restore drills.

### Create and check the project

In **Containers → Compose → Create**, choose the path option. Check the adjacent environment file without copying its contents into logs. Leave forced image pulls off. With no top-level name, the panel used the parent directory `stack` in our test. This can differ from the CLI project `jim-stack`. Check container labels and volume names before saving. Use a unique directory for each installation. Never switch management tools until the project name and mounts match.

Open the task log. The panel showed **4/5** running because the migration container completed with exit code 0. Confirm the other four services are healthy. If MySQL cannot read its bootstrap script, check its mode and ownership. The script contains no passwords. Keep the environment file and private key restricted. An existing data directory needs the [account upgrade procedure](../deployment/rollback).

### Configure OpenResty

Install OpenResty from the app store. If a pull times out, use an approved registry or [1Panel mirror](https://1panel-dev.github.io/docs/v2/user_manual/containers/setting/), verify the exact tag and digest, then rebuild. Under **Websites → Create → Reverse proxy** choose HTTPS and enter `127.0.0.1:8443` for host networking. Configure the public certificate under HTTPS. Use the public origin including any nonstandard port.

In the reverse proxy source, keep the WebSocket headers and replace the existing Host and TLS directives. Substitute your own upstream certificate name and a trusted CA bundle readable **inside** OpenResty. Keep the CA file outside the public web root.

```nginx
proxy_set_header Host $http_host;
proxy_ssl_server_name on;
proxy_ssl_name admin.example.org;
proxy_ssl_verify on;
proxy_ssl_trusted_certificate /www/sites/admin.example.org/upstream-ca.pem;
proxy_buffering off;
```

### Upgrade without switching volumes

Back up first and pause writes. Build both images under the next tag. In the existing project's environment tab update `JIM_VERSION`, select `JIM_MODE=upgrade`, and remove both initial passwords after rotation. Save and confirm recreation. Check the task log, actual image tags and health before restoring traffic. Verify an existing session, a private attachment and WSS. Keep a tested rollback copy.

## Option B · Reuse existing services

Review this variant separately. Provision `jim_admin`, a migration user `jim_app` limited to that database, and a `jim_runtime` account with only SELECT, INSERT, UPDATE and DELETE. Give them separate `DB_PASSWORD` and `RUNTIME_DB_PASSWORD` values. Use a dedicated password-protected Redis instance and keep administrator credentials out of the application.

- In a deployment copy, remove bundled mysql and redis services and their volumes. Configure private service addresses, ports and passwords in `x-service.environment`. Replace the migration dependency on bundled services with an external readiness check.
- Check existing history and users on a copy before choosing upgrade. Back up the database, queues, private files and keys separately from the website. Use one management entry point to avoid two Compose projects.

## Acceptance

Verify health, sign-in, uploads, long-lived connections, revocation, upgrades and [isolated restore](../deployment/rollback). Package a local application template only once versioned images are available for distribution.

[1Panel · Compose](https://docs.fit2cloud.com/1panel/user_manual/containers/compose/) · [Reverse proxy](https://docs.fit2cloud.com/1panel/user_manual/websites/website-create/) · [Site configuration](https://docs.fit2cloud.com/1panel/user_manual/websites/website-config-basic/)
