# Project and releases

## Compatible revisions and upgrade checks

The following revisions work together. Back up existing projects before upgrading. For a new installation, start with a [minimal project](../cli/create).

[admin `b589169`](https://github.com/Jim-NestJS-Admin/admin/commit/b589169e9dfe414ebcde4e66ae51f347d5c0cbdc) · [server `92c6f38`](https://github.com/Jim-NestJS-Admin/server/commit/92c6f3807cd72a28ce91f808ac40ed47d2724b7b) · [skills `57c3a3d`](https://github.com/Jim-NestJS-Admin/skills/commit/57c3a3ddaf7a52d1f4761070f66cde0d9454eb4d) · [doc `3343493`](https://github.com/Jim-NestJS-Admin/doc/commit/3343493cde1e3f49d11f811d417826406198a778)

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
