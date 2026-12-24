# Project and releases

## v1.1.0

**24 December 2026 · Plugins and developer experience**

- The [dashboard](../frontend/frontend) shows sign-in and activity trends, pending tasks and unread messages. Customize the layout and add [plugin metrics](../modules/plugin-development#dashboard). Open [account settings](../frontend/frontend#account-navigation) from the avatar at the bottom of the sidebar.
- [Third-party sign-in](../integration/integrations#social-login) now has its own page under **Apps and access**, separate from messaging. The platform tenant supports [WeCom QR sign-in](../integration/wecom-login). Business tenants can also configure DingTalk and Feishu.
- [Upload policy](../system/files#upload-policy) controls size and formats per tenant. Drop files into the main Files area and [pause, resume or queue uploads](../system/files#resume) in the bottom-right panel. [Preview checks](../system/files#viewer) run separately. Some files only support authorized downloads.
- [Local setup](../guide/start) can generate development settings. Compare [three ways to build a module](../quick/prepare).
- [Plugin management](../modules/plugins) supports signed packages, installation, enable, disable, online upgrades, rollback and uninstall. [Build a plugin](../modules/plugin-development) using the CLI or generator. Development MCP checks public manifests offline.
- [Run an order module separately](../modules/order-service) with the generator or `@JimModule`. Share MySQL and Redis and restart the host after deployment changes.
- [Distributed deployment](../deployment/scale) covers single-host scaling and multiple hosts. A single process remains the default. Independent modules use bounded connection pools and reuse validated routing configuration.
- The built-in AI menu and endpoints have been removed. External agents can still use Skills, [development MCP](../dev-mcp/connect) and business MCP. The [input token comparison](../ai-development/usage) covers one guide lookup. Savings across a full development task remain unmeasured.

### Upgrade from v1.0.0

Finish uploads, pause writes and back up the database, Redis, private files and runtime settings. Follow [upgrade and rollback](../deployment/rollback#v110) to widen the MIME column and create the upload policy table in order. Existing AI data stays in the database. Check custom clients for dependencies on the removed endpoints before upgrading.

Update the server before the admin UI and Skills. Check the runtime monitor's `services` field and regenerate any custom API clients. Monoliths need no new manifest. Before switching to a worker, verify permissions and idempotency keys. Code rollback keeps committed orders.

### Get the v1.1.0 sources

For `jim init`, clone the matching repositories with Git history.

| Release notes | Source |
| --- | --- |
| [server v1.1.0](https://github.com/Jim-NestJS-Admin/server/releases/tag/v1.1.0) | [ZIP](https://github.com/Jim-NestJS-Admin/server/archive/refs/tags/v1.1.0.zip) |
| [admin v1.1.0](https://github.com/Jim-NestJS-Admin/admin/releases/tag/v1.1.0) | [ZIP](https://github.com/Jim-NestJS-Admin/admin/archive/refs/tags/v1.1.0.zip) |
| [skills v1.1.0](https://github.com/Jim-NestJS-Admin/skills/releases/tag/v1.1.0) | [ZIP](https://github.com/Jim-NestJS-Admin/skills/archive/refs/tags/v1.1.0.zip) |
| [doc v1.1.0](https://github.com/Jim-NestJS-Admin/doc/releases/tag/v1.1.0) | [ZIP](https://github.com/Jim-NestJS-Admin/doc/archive/refs/tags/v1.1.0.zip) |

## v1.0.0

**21 December 2026 · First stable release** · [Release notes](https://github.com/Jim-NestJS-Admin/server/releases/tag/v1.0.0)

Start a multi-tenant NestJS and Vue 3 project with the CLI. Try the [device register](../quick/prepare) by hand, with the generator or with AI. Connect [development MCP](../dev-mcp/connect) to your local code or [business MCP](../mcp/mcp) to authorized resources.

### Get matching sources

Use the same tag for all four repositories. The ZIP files contain source code. To create projects with `jim init`, clone the server and admin repositories with Git history. This release includes no public container images or npm package.

| Repository | Release | Commit | Source |
| --- | --- | --- | --- |
| Backend, CLI and MCP | [server v1.0.0](https://github.com/Jim-NestJS-Admin/server/releases/tag/v1.0.0) | [`b25fc0e`](https://github.com/Jim-NestJS-Admin/server/commit/b25fc0e3ea6ad9e034efb8d1715e9396464e9679) | [ZIP](https://github.com/Jim-NestJS-Admin/server/archive/refs/tags/v1.0.0.zip) |
| Admin UI | [admin v1.0.0](https://github.com/Jim-NestJS-Admin/admin/releases/tag/v1.0.0) | [`8595e64`](https://github.com/Jim-NestJS-Admin/admin/commit/8595e64480857f7c842c633a68b6549319699ba1) | [ZIP](https://github.com/Jim-NestJS-Admin/admin/archive/refs/tags/v1.0.0.zip) |
| Agent skills | [skills v1.0.0](https://github.com/Jim-NestJS-Admin/skills/releases/tag/v1.0.0) | [`6851334`](https://github.com/Jim-NestJS-Admin/skills/commit/68513348b15e3a48075b260cecbdf6f4372f74b1) | [ZIP](https://github.com/Jim-NestJS-Admin/skills/archive/refs/tags/v1.0.0.zip) |
| Bilingual docs | [doc v1.0.0](https://github.com/Jim-NestJS-Admin/doc/releases/tag/v1.0.0) | [`fb99434`](https://github.com/Jim-NestJS-Admin/doc/commit/fb99434638ad7e6f508982e28800d82d2d8ad2e4) | [ZIP](https://github.com/Jim-NestJS-Admin/doc/archive/refs/tags/v1.0.0.zip) |

```bash
git clone --branch v1.0.0 https://github.com/Jim-NestJS-Admin/server.git
git clone --branch v1.0.0 https://github.com/Jim-NestJS-Admin/admin.git
```

Cloning a tag checks out a fixed revision. Create a local branch before making changes. The [tagged documentation](https://github.com/Jim-NestJS-Admin/doc/tree/v1.0.0/site/en) preserves the original instructions. Check `version` in each package.json or the Skills `VERSION` file. The UI is based on Pure Admin 6.2.0.

### Upgrade and rollback

Start with a [minimal project](../cli/create). For an upgrade, back up first. Run `pnpm jim doctor --live` in an isolated development copy to check database access and missing migrations. Review local edits before regenerating the API client. Verify that nullable properties such as `note?: string | null` keep their scalar type. Changing the version alone requires no new migration.

[Licensing](https://github.com/Jim-NestJS-Admin/doc/blob/main/LICENSE.md) · Original documentation uses CC BY 4.0 and original code examples use MIT. Third-party content retains its original terms.

- **Generator** — Use `--lang en` for CLI previews and writes or `"lang": "en"` with the development MCP. Preview again after switching languages. Manual edits remain protected.
- **Roles** — New roles default to `enabled: true` and an empty `customOrgIds` array. A custom data scope still requires at least one organization.
- **Deployment** — Choose [one Node process](../guide/start), [single-host Docker](../deployment/docker) or [path-based Compose in 1Panel](../deployment/panel). See [scaling](../deployment/scale) for failure scenarios involving multiple instances.

Record the tags and actual image IDs for both builds. Pause writes and back up the database, queue and private files at the same point in time. Store keys separately. After upgrading, check migration order, existing sessions, private downloads and job retries. Roll back images alone only if the previous application supports the upgraded schema. Otherwise [restore all three volumes](../deployment/rollback) from the same backup point into an isolated project.

## Deployment and device tutorial

New installations can [verify panel volumes](../deployment/panel) and [configure two upstreams](../deployment/proxy). Review the [refresh-token revocation procedure](../oauth/oauth). New generated pages honor boolean defaults. For existing projects compare the [device page](../frontend/list) with local edits before merging.

## Version compatibility

This edition adds a dedicated Docker stack, a migration job and offline checks. The single-process Node entry point remains available. Legacy guide URLs redirect with their fragments intact.

Pin both source revisions and image versions before following [upgrade and rollback](../deployment/rollback). See [multiple instances](../deployment/scale) for deployment limits.

## Repositories and feedback

[Server](https://github.com/Jim-NestJS-Admin/server) · [Admin](https://github.com/Jim-NestJS-Admin/admin) · [Skills](https://github.com/Jim-NestJS-Admin/skills) · [Docs](https://github.com/Jim-NestJS-Admin/doc)

Include revisions, topology, reproduction steps and redacted logs when reporting an issue. Review the LICENSE in each repository before redistributing it.
