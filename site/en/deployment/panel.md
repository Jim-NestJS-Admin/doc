# Deploy with 1Panel

**Import a prebuilt stack by path.** The browser workflow below was tested on 1Panel Community 2.6.1 with OpenResty in host network mode. A single host can run the default stack.

## Option A · New host

1. Place server and admin under `/opt/jim/` on the Linux host. Follow [single-host setup](../deployment/docker) using the final origin such as `https://admin.example.org`. The inner gateway also needs its own valid chain and key.
2. In server, define the `stack` function from the single-host guide. Run the commands below. Select `/opt/jim/server/deploy/stack/docker-compose.panel.yml` in the Compose path picker. Verify the adjacent `.env` and the project name. If interpolation fails, use the CLI to manage the stack. Never paste expanded secrets.
3. Confirm a successful migration exit. Create a reverse proxy site, bind the domain and configure public HTTPS. With host networking, target `https://127.0.0.1:8443`. For an isolated OpenResty network, verify reachability and use a restricted shared network and service DNS. Container loopback reaches the container itself.
4. Preserve Host, verify upstream TLS and send SNI matching the gateway certificate. Forward Upgrade and Connection. Disable API caching and stream buffering. The inner gateway initially sees the proxy IP. Restrict trusted proxies before enabling real client IP handling.

### Generate the path-based Compose file

For the panel path only, set a unique `JIM_PANEL_PROJECT` such as `jim_demo` in `deploy/stack/.env`. Start with a lowercase letter or digit, followed by lowercase letters, digits, underscores or hyphens, up to 63 characters total. Any `COMPOSE_PROJECT_NAME` must match. Run on the target Linux host with its local Docker socket. Use a different directory, name and ports for a second installation.

```bash
chmod 0644 deploy/stack/runtime-user.sh
stack config --quiet
stack build api web
node deploy/stack/panel.mjs
node deploy/stack/panel.mjs --check
docker compose --env-file deploy/stack/.env -f deploy/stack/docker-compose.panel.yml config --quiet
```

The generator only creates a new file. It uses the prebuilt application images, keeps variable references, health checks and migration order, and sets absolute host paths for TLS, gateway configuration and the database bootstrap script. Back up the previous file and compare changes after moving or upgrading. Keep the project name stable for upgrades. Use a separate name and port for restore drills.

### Create and check the project

In **Containers → Compose → Create**, choose the path option. Check the adjacent environment file without copying its contents into logs. Leave forced image pulls off. With legacy files lacking a top-level name, the panel used the parent directory `stack` in our test. This can differ from the CLI project `jim-stack`. Check container labels and volume names before saving. Use a unique directory for each installation. Never switch management tools until the project name and mounts match.

Open the task log. The panel showed **4/5** running because the migration container completed with exit code 0. Confirm the other four services are healthy. If MySQL cannot read its bootstrap script, check its mode and ownership. The script contains no passwords. Keep the environment file and private key restricted. An existing data directory needs the [account upgrade procedure](../deployment/rollback).

After creation or upgrade run `node deploy/stack/panel.mjs --status`. Check the migration exit code, four healthy services, mounts and image tags. During initial provisioning `--check` rejects an already created project. Use `--status` for verification. Static `pnpm jim deployment` and `inspect_deployment` cannot prove runtime ownership.

The generated file fixes the project and database, queue and private volume names. The real path is recorded in `org.jim.stack-dir`. Stop on foreign or unlabeled volumes, missing upgrade volumes or altered binds. Keep legacy installations on the original stack until a separate restore has been tested. Never clear or relabel volumes to get past a failed check.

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

Before saving, make the same changes in the adjacent private `.env` and run `node deploy/stack/panel.mjs --check`. Keep the project and paths stable. Compare both configurations if the panel manages its own environment.

Back up first and pause writes. Build both images under the next tag. In the existing project's environment tab update `JIM_VERSION`, select `JIM_MODE=upgrade`, and remove both initial passwords after rotation. Save and confirm recreation. Check the task log, actual image tags and health before restoring traffic. Verify an existing session, a private attachment and WSS. Keep a tested rollback copy.

Before saving, compare the panel variables with the project’s `.env` and verify the project name. Stop on any directory, project or volume conflict. Keep the original volumes. For both administrators, check that the new passwords work and that old passwords and sessions fail. Removing environment variables does not change existing account passwords.

On an isolated copy, run migrations again and compare migration names and order. Roll back only the images if the old application supports the current schema. Otherwise [restore](./rollback) the database, queue and private files from the same backup point into a separate project. Verify attachment contents and check that a retried job runs only once.

## Option B · Reuse existing services

Review this variant separately. Provision `jim_admin`, a migration user `jim_app` limited to that database, and a `jim_runtime` account with only SELECT, INSERT, UPDATE and DELETE. Give them separate `DB_PASSWORD` and `RUNTIME_DB_PASSWORD` values. Use a dedicated password-protected Redis instance and keep administrator credentials out of the application.

- In a deployment copy, remove bundled mysql and redis services and their volumes. Configure private service addresses, ports and passwords in `x-service.environment`. Replace the migration dependency on bundled services with an external readiness check.
- Check existing history and users on a copy before choosing upgrade. Back up the database, queues, private files and keys separately from the website. Use one management entry point to avoid two Compose projects.

## Acceptance

### Confirm that the build actually changed

1. Save both image IDs from `node deploy/stack/panel.mjs --status`, the old images, configuration and all three volumes. Choose tags for two distinct builds.
2. Check the private environment file beside the Compose file. After preflight, use **Rebuild** on the existing project. Leave **Force pull** off for local images. Keep private configuration out of tickets.
3. Run `--status` again. It compares the image IDs used by the migration, API and web containers with the IDs of the local tags. On `PANEL_IMAGE`, keep traffic drained. Check for a missing image or a moved tag and recreate the affected services. Restarting a container keeps its current image.
4. Compare the local results with the trusted release record to establish provenance. Read an existing attachment with the previous session and verify that replaying a task key produces one result. Repeat after any compatible rollback.

Verify health, sign-in, uploads, long-lived connections, revocation, upgrades and [isolated restore](../deployment/rollback). Package a local application template only once versioned images are available for distribution.

[1Panel · Compose](https://docs.fit2cloud.com/1panel/user_manual/containers/compose/) · [Reverse proxy](https://docs.fit2cloud.com/1panel/user_manual/websites/website-create/) · [Site configuration](https://docs.fit2cloud.com/1panel/user_manual/websites/website-config-basic/)
