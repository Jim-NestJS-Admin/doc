# Create a project

Use this path to verify a standalone admin with a single resource. You need two clean sibling checkouts, server and admin. Follow [local setup](../guide/start) first. Confirm the source is a development workspace. Keep the new directory outside both repositories.

## Preview and create

Run the first two commands in server. Check that the destination is new, `selected` contains only `file`, `withExamples` is false and `created` is false. Run the last command only after review.

```bash
pnpm build
pnpm jim init ../base --setup
pnpm jim init ../base --setup --apply
```

For a different profile, pass the same flags during preview and creation. For example, `--modules member` includes CMS. If neither is selected, a fresh database gets no member or CMS tables. Existing tables and migration records remain intact. The shared source and OpenAPI types stay available.

Add `--with-examples` only to copy the removable `server/examples/` scripts. This does not activate modules. Skill reference specifications remain available as planning inputs.

## Generate one entry

1. In `base`, review `START.md` and `jim-project.json`. Initialize Git in each project and install with `pnpm install --frozen-lockfile`. Keep local credentials out of Git. Build server, check `pnpm jim doctor`, verify isolated MySQL and Redis targets, then run `pnpm bootstrap:local`.
2. Follow the [generator setup](../quick/generate) using the **new** server and admin paths. Run these commands in the new server.

```bash
pnpm jim plan .agents/skills/jim-crud/references/resource.json
node dist/scripts/codegen.js .agents/skills/jim-crud/references/resource.json --preview --json
```

Check the table `catalog_entry`, permission prefix `catalog:entry`, scope and phone masking. With offline MCP, read `jim://codegen/examples/resource` and call `inspect_module`. Reconnect without `--offline` to validate and preview. Choose one writer. After approval repeat the CLI command with `--write --confirm FINGERPRINT` in place of `--preview`, or call `write_spec` with the same spec and fingerprint.

## Register and verify

If `failed` or `skipped` contains files, inspect the Git diff and preserve manual edits. Preview again before retrying. Completed writes remain on disk.

1. Run `pnpm jim sync`, inspect the file list and permissions, then apply with `pnpm jim sync --apply DIGEST`. A second preview should report no changes.
2. Rebuild server. After checking the target and backup, run `pnpm bootstrap:local --migrate-only`, then `pnpm bootstrap:local --menus-only`. Export with `pnpm openapi:export`, review and commit the server contract locally. In admin run `pnpm gen:api` and `pnpm typecheck`.
3. Restart both services. Check package, role and organization access for a test tenant. Create an entry and open its details in English at 390 px. Verify another tenant cannot see it. After revocation, retry list and export with the old session.
4. For [disable and restore](../modules/lifecycle), first preview and apply the declaration with `jim sync --module catalog/entry --state disabled` or `enabled`. Then preview and apply the full registry with a new digest. Rebuild and verify the records. Stop on unknown migration history and check the matching version and backup.

When adding an optional, nullable string such as `note`, compare `openapi/admin.json` with `admin/src/api/schema.d.ts`. Check create, update, list and recycle bin models. The client should expose `note?: string | null` in all four. If an older template produced an object, preview the entity diff, preserve local edits, merge the field type annotation and regenerate the contract and client. Leave generated type files untouched.

For business MCP access, grant a test role `mcp:use`, page and detail access. Request only `catalog:read` for the client. Compare rows and masked phones across the UI, API and MCP with synthetic data in two tenants and separate organizations. Confirm export is denied before granting a separate CSV permission in admin. Revoke entry access and retry with the original token. Discovery and reads should no longer expose entries.
