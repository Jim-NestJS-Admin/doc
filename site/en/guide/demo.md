<script setup>
import DeviceExample from '../../.vitepress/components/DeviceExample.vue'
</script>

# Screenshots and source code {#demo-and-source-code}

## Preview the interface

[Browse screenshots](./features) or [try filtering two local records](../components/library). There is no shared admin login. To sign in and save changes, [run a local copy](./start) with synthetic data.

## Find the disabled projector

1. Enter `projector` below and select **Disabled**. Only the hall projector should remain.
2. Select **DEV-003**. Check the selected number and the `false` value of `eq.enabled` in the page request.
3. Choose **Reset** to restore both entries. The request is illustrative. This exercise runs entirely in your browser.

<DeviceExample />

Next, [edit a dictionary option](../system/settings#dictionary) or [build the device register](../quick/prepare).

## Get the source

Clone the two repositories as siblings in an empty directory.

```bash
git clone https://github.com/Jim-NestJS-Admin/server.git
git clone https://github.com/Jim-NestJS-Admin/admin.git
```

See [Skills](https://github.com/Jim-NestJS-Admin/skills) for tools and [doc](https://github.com/Jim-NestJS-Admin/doc) for the manual. Rename extracted archives to `server` and `admin` if needed. Retain Git history for development and generation.

## A short tour

Follow [local setup](./start), sign in to the default tenant and try search and pagination on the order example. [Add a hint](./first-change). For a shared evaluation, follow [single-host deployment](../deployment/docker) and keep development ports private.

## Host a team demo {#hosting}

Use a static site for a walkthrough. For multiple sign-ins, form submissions or permission tests, use an isolated Linux host with Jim, MySQL, Redis and a private file volume. Verify the setup on your test machine first. Check architectures, regional availability and quotas before choosing a free plan.

| Option | Free limits | Suitable use |
|---|---|---|
| [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | 1 GB published site, 100 GB soft monthly bandwidth limit and [HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) | Docs, screenshots and interactive examples like this page. Host the API separately |
| [Oracle Cloud A1](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm) | 1,500 OCPU hours and 9,000 GB hours per month, roughly 2 OCPUs and 12 GB RAM. Boot and block volumes share 200 GB in the home region. [Card verification applies](https://www.oracle.com/cloud/free/faq/). Instances meeting the idle criteria over seven days may be reclaimed | ARM candidate. Verify application and database images, migrations and recovery first. The single-host guide covers amd64 |
| [Render Free](https://render.com/docs/free) | 750 instance hours per workspace per month. [Each web instance has 0.1 CPU and 512 MB](https://render.com/docs/compute-plans). Services sleep after 15 idle minutes and have no persistent disk. Without a payment method, overages may suspend service | Lightweight preview with [onrender.com and TLS](https://render.com/docs/tls). Free Postgres expires after 30 days and free Key Value loses data on restart. Jim still needs MySQL and durable queues |

Prefer a test subdomain you control and a certificate with automatic renewal. For a temporary address, [No-IP free hostnames](https://www.noip.com/free) require no card. Confirm every 30 days to avoid deletion. Configure HTTPS separately. Check the providers’ current terms, charges and expiry rules before provisioning.

### Before granting access

- Use dedicated databases, Redis, private files and keys with synthetic data. Expose only HTTPS. Keep databases and development ports private.
- Give guests a read-only tenant role. For write access, isolate each session in a separate tenant. Limit uploads, exports, request rates and concurrency. Disable development tools, outbound messages and third-party callbacks.
- On expiry, revoke sessions, block new writes and drain running jobs before restoring the isolated demo from a consistent baseline. Check permissions, files, queues and session revocation. Keep the interactive preview available during recovery.
