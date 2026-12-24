<script setup>
import ModuleMap from '../../.vitepress/theme/ModuleMap.vue'
</script>

# Module map

Choose a goal and follow one branch. Select any step to open its guide. [Jump to the module index](#directory).

<ModuleMap />

**How to use the examples**　Select a screenshot in a guide to preview it here. Use the toolbar to zoom, the arrow keys to switch images and Esc to close. Screenshots come from an isolated installation with sample data. The English interface retains some Chinese menu and field names supplied by the server. Match those names in the images. Start with a test tenant. Stop before saving shared settings, connecting providers or publishing. Developer examples use the [generated admin client](../backend/contracts).

## Introduction {#directory}

- [Connect your MCP client](../dev-mcp/connect)
- [Project overview](../guide/overview)
- [Tech stack and prerequisites](../guide/stack)
- [When to choose Jim](../guide/why)
- [Local setup](../guide/start)
- [Your first code change](../guide/first-change)

## System settings

- [Dictionaries and parameters](../system/settings)
- [Automatic numbering](../system/numbering)
- [Module configuration and history](../components/page-settings)

## Development

- [Request lifecycle](../architecture/architecture)
- [Layout, routes and locales](../frontend/frontend)
- [Page source index](../reference/views)
- [CRUD and sample orders](../crud/crud)
- [Code generation](../generator/codegen)
- [Project setup and supplier onboarding](../examples/starter)
- [Sync the API](../backend/contracts)

## Identity and access

- [Sign-in and profile](../security/login)
- [Tenants and plans](../permission/tenant)
- [Organizations and roles](../permission/access)
- [Members and devices](../member/members)

## Business workflows

- [Forms and submissions](../form/forms)
- [Workflows and approvals](../workflow/workflow)
- [Tutorial: multi-form approvals](../examples/node-forms)
- [Inbox and pending tasks](../system/inbox)
- [Files and storage](../system/files)
- [Sites, languages and menus](../cms/sites)
- [Nuxt delivery](../cms/cms)
- [CMS document review](../cms/approval)

## Integrations

- [WeCom, DingTalk and Feishu](../integration/integrations)
- [OAuth, SSO and grants](../oauth/oauth)
- [First MCP query and approvals](../mcp/mcp)
- [Expose a resource to MCP](../mcp/mcp-development)

## Operations

- [Schedules and queues](../system/tasks)
- [WebSocket updates](../integration/realtime)
- [Logs and diagnostics](../system/audit)
- [Plugin management](../modules/plugins) · [Plugin development](../modules/plugin-development)
- [Runtime and health checks](../deployment/runtime)
- [Testing and debugging](../testing/testing)
- [API reference](../reference/api)

## Verify a new module

Generate a module such as `studio/widget` in an isolated copy. Leave app.module.ts and core untouched. Review every preview and digest before applying an authorized change. Rebuild, synchronize migrations and menus, restart and check the result.

| Action | Expected result |
| --- | --- |
| Enable | An authorized account sees the menu, can list records and can use the module dictionary. |
| Disable | The page and actions disappear, module permissions are unavailable and the route returns 404. |
| Archive twice | No further changes on the second run. Owned menus and buttons are archived and module dictionaries stay unloaded. |
| Restore | Menu IDs remain stable. Recheck account access. |

The module supplies its dictionaries. Archiving retains source files, business data and grant relationships. Preview reordered steps in the composition editor. The host validates mandatory order. Missing required dependencies and cycles block assembly.

## Verify deactivation

In an isolated project, record menu and button IDs, routes, permissions and dictionaries. Preview and apply disable, archive, repeated archive and restore. Rebuild, sync test menus and restart each time. Disabled routes return 404. Menus, permissions and module dictionaries disappear. Archiving preserves records. The second archive should produce no registry changes. Check original IDs and business data after restoration. Built-in examples use a separate profile. Selecting member includes CMS. Internal storage remains available when the file center UI is disabled.

### What the lifecycle checks prove

| Check | Evidence and boundary |
| --- | --- |
| Register a module | Run `jim sync --check` and inspect the generated registries. A new module should leave AppModule and core unchanged. |
| Disable a built-in feature | `jim profile` and `preview_profile` distinguish public file controllers from internal attachment storage under `fileCenter`. Confirm routes, menus and permissions after rebuilding and restarting. |
| Archive and restore | A second archive can return an `unchanged` preview. Expect no file changes, affected modules or repeat lifecycle notifications. Verify dictionary availability and original menu IDs after restoration. |
| Change step order | Only registered steps can be reordered. Required steps retain their ordering constraints. |
| Check dependencies | Missing required modules and cycles block assembly. Optional dependencies can disable specific actions. |
| Check access | Repeat tenant, field permission and generated module tests on an isolated database. A preview with `runtimeVerified: false` does not establish runtime access. |

### Restart the inspection example {#inspection-state}

Use a disposable local copy with the generated inspection module. Next to `inspection.jim.json`, save this `inspection.plugin.json` fixture.

```json
{"version":1,"dictionaries":[{"code":"sys.plugin.equipment.inspection.status","name":"Status","items":[{"value":"ok","label":"OK"}]}]}
```

1. In server preview `pnpm jim sync --module equipment/inspection --state STATE` for enabled, disabled, archived, archived again and enabled in that order. Review each change and only apply approved diffs with `--apply DIGEST`. Preview and approve the separate `pnpm jim sync` registry update with its own digest.
2. At each step run `pnpm jim sync --check` and rebuild. After approved local migrations and menu sync, run `node test/inspection-state.mjs STATE`. The script starts and closes a loopback application. Compare the identity digest across all five runs. Expect HTTP 401, 404, 404, 404 and 401 respectively.
3. The check covers nine permissions, menu archive flags, a module dictionary and the client view. Repeated archive should have an empty diff. Finish with [approval testing](../testing/testing#inspection).

## Upgrading an existing inspection module {#inspection-upgrade}

Copy `.agents/skills/jim-crud/references/inspection.json` to `inspection-v2.json` in server. Keep the original. Append this nullable field to the main `fields` array.

```json
{"property":"location","column":"location","type":"string","label":"巡检地点","length":80,"nullable":true}
```

Build server and run the read-only comparison.

```sh
pnpm jim upgrade .agents/skills/jim-crud/references/inspection.json inspection-v2.json --from 1.0.0 --to 1.1.0
node dist/scripts/codegen-mcp.js --offline
```

Call `plan_upgrade` with both JSON objects as `before` and `after` and the same `versions.from` and `versions.to`. Compare the digest, `minimumBump=minor`, `add:equipment_inspection.location` and `databaseChanged=false`.

Use `preview_spec` in the full development MCP to check actual files. Back up and reconcile each `skip-modified` file or move custom logic to an extension. Review the SQL. Save only `spec` and the complete list of file keys and actions (`files[].key`, `files[].action`) in a local `preview.json`. Keep write tokens out of the file. Pass it to the CLI with `--preview preview.json` or as the `preview` object in `plan_upgrade`. Review `compatibility`. The `migrationOrder` list covers only this preview and may contain just Update.

After an authorized write, run `pnpm jim audit inspection-v2.json --approval` in server. Check the full `migrations` list in order, starting with CreateEquipmentInspection, then CreateEquipmentLine, then UpdateEquipmentInspection. Review the new `pnpm jim sync` plan and confirm registration with its digest. Repeat the preview, refresh `preview.json` and add `--check` to the upgrade command. The generator never executes migrations. An unchanged preview still requires checking migration records and old data.

**Rollback** requires a separate check that the previous code can use the new schema. Keep applied migrations and compatible columns when reverting code. Test backup restoration and reconcile subsequent writes before recovering data. A down migration can discard new values.

[Verify old data in an isolated export](../testing/testing#inspection-live)

### Three inspection releases and migration history

Keep all three specifications. V2 adds a nullable 80-character string named `location` to the parent. Copy V2 to V3 and append the following field to `children[0].fields`. Check both labels, 巡检备注 and Remark.

```json
{"property":"remark","column":"remark","type":"string","label":"巡检备注","length":120,"nullable":true}
```

Upgrade one version at a time. Review local edits and the generated diff before authorizing registration, builds and versioned migrations. Use `pnpm jim audit v3.json --approval` to verify registration. Without `--grants`, `checks.package` is `null` and the command can exit with code 1 even when registration is complete. Inspect `checks.migrations` and each migration’s `registered` flag separately. Resolve other blockers before treating the module as ready. In `history.json`, set `registered` to this module’s registered filenames in timestamp order, including `.ts`. Set `applied` to the class names for this module alone, in execution order from the database migration table. Include both Create files and both Update files. Keep the actual execution order when comparing it with the plan.

```sh
pnpm jim upgrade v2.json v3.json --from 1.1.0 --to 1.2.0 --preview preview.json --history history.json --check
```

Pass the same `before`, `after`, `versions`, `preview`, `history` and `check: true` to development MCP `plan_upgrade`. Compare the digests. Offline checks rely on the supplied lists. Without history, a clean preview cannot verify database state. Resolve diverging history against the actual schema and migration records. Review `remainingMigrations` for pending files. Check for partially applied DDL before retrying. Never fabricate records or overwrite manual edits. Disabling and re-enabling should preserve manifest formatting.

On an isolated copy, verify repeatability, old records and approval snapshots, null defaults and new writes. Restore a backup into a second empty copy. Compare parents, details, snapshots and migration records, then read the old fields. Check compatibility separately before a code rollback.

### Check new columns against migration records

Build in the exported server first. The audit can return exit code 1 without `--grants`. Confirm that the JSON belongs to this module and inspect each check before continuing.

```sh
node dist/scripts/jim.js audit v3.json --approval > audit.json
node dist/scripts/jim.js upgrade v2.json v3.json --history history.json --audit audit.json > report.json
```

Optionally add an `observed` array alongside `registered` and `applied` in `history.json`. Include one entry per new column using your actual migration filename. V2 to V3 adds only the line remark.

```json
{
  "table": "equipment_line",
  "column": "remark",
  "migration": "1866886546296-UpdateEquipmentLine-48378d3b48.ts",
  "actual": { "type": "varchar(120)", "nullable": true }
}
```

Read `COLUMN_TYPE` and `IS_NULLABLE` from `information_schema.columns` on the disposable copy. Set `actual: null` only after confirming the table exists and the column is absent. Omit `observed` when there is no inspection. Include location when comparing V1 with V3. Pass the same `history` and `audit` objects to MCP `plan_upgrade`. In the preview step, open “Review upgrade report” and paste the CLI JSON or the structured MCP report. Exclude credentials and write tokens.

- For `grants_unknown`, audit again with a package grant list and check roles and field access separately.
- For `registration` or `diverged`, compare files, module registration and database history in execution order.
- `pending` identifies unrecorded migrations. Stop replay if `schema` or `blocked` is present. An existing column without its migration record produces `schema:unrecorded`. Preserve the affected copy. Restore the previous backup into another empty database, run versioned migrations and repeat to verify no new changes. Compare documents, lines and approval snapshots using the previous build.
- Newly generated incremental migrations check every column to be added before the first change. If a column already exists, inspect the backup and migration records before retrying. Previously generated files keep their original behavior.
- Offline checks only compare supplied evidence. A valid plan cannot establish release readiness. The tool never edits the database, inserts migration records or grants access.

### Upgrade reports and schema checks

Create the preview from the exact target spec. Run `jim upgrade before.json after.json --preview preview.json --history history.json --audit audit.json` or pass `before`, `after`, `preview`, `history` and `audit` to the development MCP tool `plan_upgrade`. Keep the full preview local because it carries the write confirmation value.

In `diagnostics.version=3`, `target` and `preview` contain digests of the target spec and preview fingerprint. The wizard needs a secure context to compute them. Check both values even for the same module. Regenerate older reports and supply the current preview, audit, migration history and applicable observations. Offline checks cannot establish live readiness or access.

The CLI (`jim upgrade`) and development MCP (`plan_upgrade`) share the v3 report. Check `evidence.columns` and `evidence.indexes` separately. Title and label edits need neither (`not_applicable`). Supply `history.observed` for new columns and `history.indexes` for added or removed unique indexes. Each index entry takes a registered filename in `migration`, a `table`, a `column` and an `actual` value. Use `null` for an absent index or `{"unique":true,"columns":["tenant_id","code","active_guard"]}` with the real column in place of code. Mixed changes need both sets. Supply `missing` evidence and stop replay on `conflict`. A `verified` result covers only the supplied data. Column edits and unique constraint changes still need review.

New incremental migrations acquire a named lock per table on one connection and check structure and duplicate active rows before DDL. Only cooperating runners honor that lock. Pause other writers and rehearse restoration from a separate backup. If DDL took effect without a migration record, stop replay and compare approval snapshots and migration history against the backup.

New incremental migrations read the schema before the first DDL statement. They check added columns, previous definitions of changed columns, and index names, column order and uniqueness for index creation and removal. Stop on drift. Check migration order and restore an independent backup. Verify existing documents and approval snapshots before resuming. Preserve delivered migrations and execution records. These checks cannot undo MySQL DDL or prevent concurrent changes after inspection.
