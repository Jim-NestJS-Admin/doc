# Project and releases

## v1.0.0

Use **v1.0.0** for all four repositories. Keep the [server](https://github.com/Jim-NestJS-Admin/server) and its CLI and MCP tools together with the matching [admin UI](https://github.com/Jim-NestJS-Admin/admin), [Skills](https://github.com/Jim-NestJS-Admin/skills) and [documentation](https://github.com/Jim-NestJS-Admin/doc). Check `version` in each package.json and the `VERSION` file in Skills. The UI's upstream Pure Admin version is 6.2.0.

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
