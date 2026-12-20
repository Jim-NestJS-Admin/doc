# Project and releases

## Deployment and device tutorial

New installations can [verify panel volumes](../deployment/panel) and [configure two upstreams](../deployment/proxy). Review the [refresh-token revocation procedure](../oauth/oauth). New generated pages honor boolean defaults. For existing projects compare the [device page](../frontend/list) with local edits before merging.

## Version compatibility

This edition adds a dedicated Docker stack, a migration job and offline checks. The single-process Node entry point remains available. Legacy guide URLs redirect with their fragments intact.

Pin both source revisions and image versions before following [upgrade and rollback](../deployment/rollback). See [multiple instances](../deployment/scale) for deployment limits.

## Repositories and feedback

[Server](https://github.com/Jim-NestJS-Admin/server) · [Admin](https://github.com/Jim-NestJS-Admin/admin) · [Skills](https://github.com/Jim-NestJS-Admin/skills) · [Docs](https://github.com/Jim-NestJS-Admin/doc)

Include revisions, topology, reproduction steps and redacted logs when reporting an issue. Review the LICENSE in each repository before redistributing it.
