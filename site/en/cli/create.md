# Create a project

Use `pnpm jim plugin --help` to [build an installable plugin](../modules/plugin-development) or `pnpm jim module --help` to [deploy a source module](../modules/order-service).

Use this path to verify a standalone admin with a single resource. You need two clean sibling checkouts, server and admin. Follow [local setup](../guide/start) first. Confirm the source is a development workspace. Keep the new directory outside both repositories.

To separate a calculation from an existing project, run `pnpm jim service --help` and try [initializing and starting the worker](../modules/service).

## Preview and create

Run the first two commands in server. Check that the destination is new, `selected` contains only `file`, `withExamples` is false and `created` is false. Run the last command only after review.

```bash
pnpm build
pnpm jim init ../base --setup
pnpm jim init ../base --setup --apply
```

For a different profile, pass the same flags during preview and creation. For example, `--modules member` includes CMS. If neither is selected, a fresh database gets no member or CMS tables. Existing tables and migration records remain intact. The shared source and OpenAPI types stay available.

Add `--with-examples` only to copy the removable `server/examples/` scripts. This does not activate modules. Skill reference specifications remain available as planning inputs.

## Initialize the new project

From the original `server` directory, switch to the new project and install dependencies.

```bash
cd ../base
git -C server init
git -C admin init
pnpm --dir admin install --frozen-lockfile
cd server
pnpm install --frozen-lockfile
pnpm build
```

Set `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `REDIS_PORT` and `REDIS_PASSWORD` in the new `server/.env` for separate local MySQL and Redis instances. Keep the generated secrets.

Make an initial Git commit in each new repository. Review the file list first and exclude local configuration, logs and dependencies.

Confirm that `jim_admin_local` is empty on the new instance. Run `pnpm jim doctor --live`. Run `pnpm bootstrap:local` once only after `mysql`, `redis` and `bootstrap.credentials` pass.

## Generate one entry

Follow the [generator setup](../quick/generate) using the **new** server and admin paths. Run these commands in the new server.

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
