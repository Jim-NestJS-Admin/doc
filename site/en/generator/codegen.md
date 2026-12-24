# Code generation and layouts

**Building a plugin?** In the final wizard step, select **Export plugin manifest → Download plugin.json**, then [check, build and sign](../modules/plugin-development#generator). Export leaves the host source untouched. Original data, permissions, indexes, defaults and length constraints do not transfer.

To run a NestJS source module independently, select **Allow standalone deployment of the full module**. This sets `options.moduleEnabled: true` and generates `@JimModule`. See the [order worker tutorial](../modules/order-service#generate).

Use **Developer tools → Code generation** for a new resource. Use module configuration to change the presentation of an existing resource.

Select **Generate a standalone-capable calculation service** for a separately authorized calculation endpoint. Start locally, then [switch to a worker](../modules/service).

## Preview a module without writing files

1. Start the backend locally in development with `CODEGEN_ENABLED=true`. Use an authorized account and open **开发工具 → 代码生成 → New module**.
2. For a practice equipment register choose **New table**. Import only when the table already exists. To explore existing orders, open the [CRUD example](../crud/crud) instead of regenerating it.

[![Generation wizard with source, table, fields, relations, options and preview](/images/guides/codegen-en.png)](/images/guides/codegen-en.png)

Choose Next, enter `asset_device` and name it Equipment. Check the derived `asset`, `device` and `asset:device` values before choosing Single table.

[![Equipment table, derived permission prefix and template](/images/guides/table-spec-en.png)](/images/guides/table-spec-en.png)

Next, add a text field for the equipment name and enable list display and keyword search. Inspect fields and target files in Preview & generate. Return without writing files.

**Check your result.** For “resource not found”, check backend mode and the flag, then restart locally. A visible menu alone does not load the generator.

## Practice with sample orders

1. Enable the generator in a development environment and verify menu access. Choose a table or import a specification. Review primary keys, types, required fields and filters.
2. Validate and preview both sets of files. In `order/test`, the order number supports keyword search. Quantity, price and state are equality filters. The sample uses hard deletion. Decide on a retention policy before adapting it.
3. Inspect changes and output paths before downloading or writing. Handle database migrations separately, [sync the API](../backend/contracts) and grant menu access. Check custom logic before regenerating.

## Change an existing list

Use the [module configuration guide](../components/page-settings) for columns, pagination and forms. Existing pages can use these settings without regenerating code.

Select the resource in module configuration, adjust field, list or form settings, preview and save. Verify the result as a regular user. Restore an earlier revision from history if needed. If a column is still missing, check personal preferences and field permissions. Presentation settings cannot expand backend grants.

## Developer example

Read generator records. An empty array does not mean the database has no tables.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.devCodegenList({})
console.log(data.length)
```

[Requests and permissions](../reference/api#codegen)

## Use local MCP in an editor

Run `pnpm build` in `server`. Configure your editor's MCP client for stdio with `server` as the working directory, `node` as the command and `dist/scripts/codegen-mcp.js` as the argument. This requires development mode, `CODEGEN_ENABLED=true` and a local database. See `src/scripts/codegen-runtime.ts`.

Call `list_field_types` to inspect field types, `validate_spec` to check the module specification and `preview_spec` to review proposed files. If you choose to write files, `write_spec` requires the preview fingerprint. It does not run migrations or commit code.

## Preview a supplier module

Load `server/.agents/skills/jim-crud/SKILL.md` in an editor that supports project skills. Ask “Use $jim-crud to plan a supplier module with masked phone numbers and organization scope. Preview only.”

1. Read `jim://codegen/guide` and `jim://codegen/examples/supplier`. Tool-only clients can call `get_development_guide`.
2. If prompts are supported, choose `plan_module` and enter the request in `requirement`. The prompt supplies instructions. The client still needs to call the tools.
3. Call `inspect_module` with the spec and `approval: true` to review scope, permissions, fields and approval steps. Then call `validate_spec` and `preview_spec`. Check `purchasing:supplier`, phone masking, organization scope and file conflicts. Export defaults to off in this example. Review module registration, workflow binding and migrations separately.
4. Save the JSON as `supplier.json` and compare the CLI results from server. These commands do not write application files. Run `run_checks` only in a trusted checkout. It runs type checks and lint in both repositories, generator and CLI tests, frontend tests and API and CRUD contract checks. Run builds, the full backend suite and browser verification separately.

```bash
pnpm codegen supplier.json --check
pnpm codegen supplier.json --preview
```

For querying business records, use [server MCP](../mcp/mcp).


[Set up a project and try supplier onboarding](../examples/starter). The bundled example contains custom approval code. Do not overwrite it with the generic template.

## Check module delivery {#module-audit}

Run from server after building. Pass the path to your spec, a JSON array of package permission codes and optionally a sanitized inventory from the same tenant.

```bash
node dist/scripts/jim.js audit .agents/skills/jim-approval/references/access.json --approval --grants grants.json --evidence evidence.json
```

```json
{
  "migrations": ["CreateAssetAccess1831346279810"],
  "components": ["asset/access"],
  "permissions": ["asset:access:page","asset:access:info","asset:access:submit","workflow:instance:add"],
  "publishedSources": ["asset/access"]
}
```

Replace the migration class with the one actually applied. Use permissions for the tested submitter and publishedSources for active workflow bindings. Never include credentials. MCP audit_module accepts spec, approval, grants and evidence as values. When `ready=false`, MCP sets `isError=true` and the CLI exits nonzero. Check missingMenu and missingGrants first. Without grants, package is null and the CLI exits nonzero. Without evidence, runtime is null and ready covers static checks only. This tool does not query tenants, run migrations or grant access. Verify real sign-in, scope, submission and write-back separately.

For a legacy module, check migrations[].metadataProvider. If a registered migration explicitly creates typeorm_metadata first, it can satisfy the dependency for subsequent lines of the same module. Keep applied migration identifiers unchanged. Test a clean install and a second run on a disposable database.

## Localized labels and history queries {#submission-history}

For `asset/access`, merge the following keys into `admin/locales/zh-CN.yaml` and `admin/locales/en.yaml`. Match the Chinese title to the seeded menu name. Administrator overrides are preserved.

```yaml
# zh-CN.yaml
documents:
  asset:
    access:
      title: 设备领用
      device: 设备名称
      reason: 领用事由
      enabled: 启用
```

```yaml
# en.yaml
documents:
  asset:
    access:
      title: Equipment requests
      device: Equipment name
      reason: Reason for request
      enabled: Enabled
```

For approval modules, CLI `plan` and `audit` and local MCP tools `inspect_module` and `audit_module` return a `document` section. Use `localeKeys` for module labels and `sharedLabels` for common fields such as `businessDoc.fields.createdAt`. For applicant and organization fields in `displayFields`, use authorized names from `_display`. Never substitute IDs for hidden, masked or missing names. The `submissionHistory` value names the client method. A successful `ready` check does not verify translations or layout. Switch languages on desktop and at 390px.

Reuse the approval drawer for history. For a custom view, start with the workflow instance `id` the viewer can access. Do not pass a business record ID. The viewer needs `workflow:instance:info` and current document read access. Each page contains up to 20 summaries. Keep the original `id` and pass `next` as `before` for the next page. Load a snapshot only when a row is expanded, using that row’s instance ID.

```ts
import { api } from "@/api/client"

async function submissions(id: string, before?: string) {
  const { data } = await api.workflowInstanceSubmissionHistory({
    body: { id, before }
  })
  return {
    rows: data.list,
    next: data.more ? data.list.at(-1)?.id : undefined
  }
}

async function openSubmission(id: string) {
  const { data } = await api.workflowInstanceDocument({ body: { id } })
  return data.businessSnapshot
}
```

The server filters by tenant, business source, record and participation. Each detail request checks access again. If a snapshot is unavailable or access is denied, show an unavailable state. Never substitute the current business record for an earlier submission.

## Project diagnostics {#project-doctor}

Run in server. Prepare the two sanitized lists from [module delivery](#module-audit). Use `supply/request` for both component and published source. Never send .env, connection strings, tokens or document contents to MCP.

```sh
pnpm jim doctor
pnpm jim doctor .agents/skills/jim-approval/references/supply.json --grants grants.json --evidence evidence.json
pnpm jim doctor .agents/skills/jim-approval/references/supply.json --grants grants.json --evidence evidence.json --live
```

| Failed check | Next step |
| --- | --- |
| git.clean, dependencies or server.env | Inspect git diff, installed packages and required .env settings. The report omits environment values. |
| api.contract | Compare server OpenAPI, the admin source snapshot and the generated digest. Run openapi:export, gen:api and gen:api:check. |
| module.static | Check module and migration registration, menu codes and package grants. Read audit.missingGrants. |
| module.runtime | Check applied migration names, visible components, applicant permissions and published sources. A spec requires evidence to pass. |
| live.guard, mysql, migrations, redis | Check local services and schema. Use --live only in development with both services on 127.0.0.1 or ::1. It reads migration records and sends PING. |

Local MCP exposes `jim://codegen/examples/supply` and the offline tool `project_doctor({spec, grants, evidence})`. Use the CLI for Git and live connectivity. Menu and role checks depend on supplied evidence. Verify access with a test sign-in.

## Build a supply request with line items

Choose **Master detail**. Add required text fields for the subject and purpose. Create a single child table with a required item name, integer quantity and money unit price with two decimals. The template manages approval state and totals.

1. Turn on **Options → Document approval**. This selects organization scope and soft deletion. Click **Add enabled field** if requested.
2. Select subject and purpose in the header. Include name, quantity and unit price in the line fields. Map the integer and money fields. If a choice is missing, check its type, required flag and field permissions. Restricted fields are excluded.
3. Preview the diff. Remove the unit price from the selection. Its mapping clears and server validation fails until you restore it. Disabling approval clears both mappings but retains scope and deletion settings.
4. Review the example and installation plan in server. Substitute your own spec for real work.

```bash
pnpm build
node dist/scripts/jim.js modules member
node dist/scripts/jim.js plan .agents/skills/jim-approval/references/supply.json
node dist/scripts/jim.js docs approval --lang en
node dist/scripts/jim.js read approval --lang en
```

Selecting `member` includes `cms`. Inspect `added` for dependencies and `order` for their order. Follow `installation.steps` to register modules, migrations, client contracts, navigation, translations, menus and workflow. The plan does not execute these steps. Obtain separate permission for migrations and grants.

In a fresh project, run `pnpm openapi:export`, review the backend changes and create a local commit in `server` before running `pnpm gen:api` in `admin`. Running `git init` alone leaves the client without a source revision.

### First prompt in a new AI session

Start a stdio server in server with `node dist/scripts/codegen-mcp.js --offline`. No database or business token is needed.

> Check dependencies with module_dependencies. Use search_guide and read_guide with language en and topic approval. Read jim://codegen/examples/supply. Plan an equipment loan module and validate it with inspect_module. List files and grants that need review. Do not write yet.

The guide digest is `version`. The local OpenAPI digest is `contract`, or null when unavailable. Pass next as the next offset. Documentation never grants permission. Offline mode omits write and command tools. Switch to trusted local development mode for an actual diff.

## Upgrade a generated module

Keep before.json and copy it to after.json. Try adding an optional note to an equipment line. In server, run the first command or send both objects as before and after to local MCP tool `plan_upgrade`.

```sh
pnpm jim upgrade before.json after.json
pnpm jim upgrade before.json after.json --preview preview.json
pnpm jim upgrade before.json after.json --preview fresh.json --check
```

1. Inspect migrations and conflicts. Review removals, permission changes and required fields without defaults. A spec alone leaves converged false.
2. Call preview_spec on after. Save the result containing spec and files as preview.json. Run the second command. Resolve skip-modified files manually and avoid blanket overrides.
3. Review and authorize changes before using write_spec. Preview again into fresh.json and run the last command. All files must be unchanged with no conflicts. This checks the supplied preview. Verify migrations, contracts, grants and the actual page separately.

### Disable and unregister

Preview with `pnpm jim install after.json --disable`, review, then append `--apply DIGEST`. Once disabled with no unarchived required dependents, preview and confirm archival with `--uninstall` separately. Both steps keep source files, migrations and database rows. Rebuild and restart, then review old menus and grants. Registering again supplies default line labels in both languages. Manual translations take priority.

Local tools can subscribe to `jim.module.lifecycle` via Node diagnostics_channel. The same process receives id, event and digest after a successful change. Previews, no-ops and failures do not publish.

## Optional dependencies and existing modules {#adopt}

A purchasing module can show stock when inventory is available. Preview the registration from server.

```bash
pnpm build
pnpm jim install purchase.json --optional stock/item
pnpm jim install purchase.json --adopt --optional stock/item
```

Use `preview_module_sync` and `pnpm jim sync` for modules with `.jim.json`. These install commands cover legacy modules without declarations. Use the first for an unregistered module. Use the last one only to adopt a generated module already registered by hand. The development MCP tool `preview_install` accepts `optional: ["stock/item"]` and `adopt: true`. Check `optionalDependencies`. When available is false, omit the stock feature. Use optional Nest providers and avoid static imports of missing modules. Required dependencies still use `--requires`. Cycles fail validation.

Adoption handles standalone static imports and registration lines. Inspect the removals in app.module.ts, bootstrap-local.ts and navigation.ts alongside the three registry files. Review aliases, conditional imports and additional references manually. After approval append `--apply DIGEST` to the same command, rebuild and check navigation. No database migration, data removal or role update runs.

## Check dependencies in Business modules {#plugin-list}

Suppose creating a purchase requires a stock check. People still need to read past purchases when inventory is offline. This example suspends only the add action. If stock is only a hint, omit `gates`.

### 1. Find your module

Enable `CODEGEN_ENABLED` in development. With `dev:codegen:list`, open the code generator under developer tools and choose **Business modules**. Search by name, permission or dictionary. Expand a row for its path and dependencies. This read-only endpoint is absent in production.

- **Unregistered** means source and a menu were found. **Registered separately** means the running app already exposes the permission. Check whether adoption is appropriate.
- **Out of sync** means the declaration, registry or running service differs. Preview and rebuild. For **Incomplete**, check the entry point and required modules.
- **Limited** lists missing optional modules and affected actions. **Disabled** retains stored data.

### 2. Declare the stock dependency

Generate `lab/stock` and `lab/purchase` with the purchase permission prefix `lab:purchase`. Add `server/src/modules/lab/purchase.plugin.json` beside the generated `purchase.menu.json`. Leave the generated registry files untouched.

```json
{
  "version": 1,
  "optional": ["lab/stock"],
  "gates": [
    { "permission": "lab:purchase:add", "needs": "lab/stock" }
  ],
  "dictionaries": [
    {
      "code": "sys.plugin.lab.purchase.status",
      "name": "Purchase status",
      "items": [{ "value": "draft", "label": "Draft" }]
    }
  ]
}
```

- Register and enable every module in `requires` first. Preview rejects cycles and disabling a required provider while dependants are enabled.
- Use managed module IDs in `optional`. When a provider is absent or disabled, `gates` suspends only declared button permissions of this module. Page permissions, foreign actions and undeclared dependencies are invalid. Use optional injection in services and avoid static imports of missing code.
- Use the component key to form `sys.plugin.<area>.<business>.<name>`. These read-only shared options appear in the generator catalog and CRUD dictionary lookups. Set the field's `dictCode` to the same code. Never put tenant data there. Disabling the module withdraws the options without deleting database records.

### 3. Preview, register and verify

If `.jim.json` is present, review `preview_module_sync` and `pnpm jim sync`, confirm with `pnpm jim sync --apply DIGEST` and verify with `pnpm jim sync --check`. The following commands cover a legacy module without a declaration. Run these commands in server. Use the original ModuleSpec as `purchase.json`.

```bash
pnpm build
pnpm jim discover
pnpm jim install purchase.json
```

For development MCP, call `discover_modules` and then `preview_install`. Review `optionalDependencies`, `blockedPermissions` and file changes. Offline discovery cannot verify a manually registered controller in the running app.

After approval, replace DIGEST with the latest preview value in `pnpm jim install purchase.json --apply DIGEST`. On first installation or after API changes, run `pnpm openapi:export` in server, then `pnpm gen:api` in the adjacent admin checkout. Otherwise the menu may appear while the list has no matching client method. Rebuild both projects. Run migrations and `pnpm menus:local` separately against the approved local database. Review plan and role grants, restart and refresh the session. Registration itself never changes databases or grants access.

| Scenario | Expected result |
| --- | --- |
| Stock and purchase enabled | Authorized users can view and create purchases |
| Preview and apply `pnpm jim install stock.json --disable`, rebuild and restart | Stock disappears. Existing purchases remain readable, Add disappears and a direct add request returns 403 |
| Disable purchases | The menu, effective permissions and dictionary disappear. Data and saved grants remain |
| Register stock and purchase again | After rebuild and restart, only users with current grants regain the actions |

## Module lifecycle and stock receipts {#module-composition}

### Keep members, CMS and files

In development, open Developer tools → Code generation → Module inventory → Dependencies. Select CMS. The required list includes member because it needs sites. Select stock. If purchasing declares stock as optional, purchasing appears under potentially limited modules. Check the module list for affected permissions. The graph is read-only.

Run the first two lines in the built server. Only run the third after review, replacing DIGEST with the second command’s digest.

```sh
pnpm jim profile
pnpm jim profile member,file
pnpm jim profile member,file --apply DIGEST
```

**Supply the complete set of optional modules to keep.** Members bring in CMS. This example disables the sample orders and suppliers. Call the development MCP tool `preview_profile` with `{"modules":["member","file"]}`. Omit modules to inspect the current selection. An empty array means CLI `none`. Disabling file endpoints retains internal storage. Check upload screens first. Rebuild, restart and refresh the session to verify menus and endpoints. Tables are preserved.

### Disable, archive and restore a generated module

1. Keep stock.json and the source files. Preview `pnpm jim install stock.json --disable`. After review append `--apply DIGEST` to the same command. Purchasing should remain readable while the gated add action becomes unavailable.
2. Once no unarchived module requires stock, preview `pnpm jim install stock.json --uninstall`. Review the new digest before applying. A repeated preview should report `unchanged`.
3. Restore with the original spec using `pnpm jim install stock.json`, previewing before applying. After each change rebuild both projects, migrate in the approved environment, run `pnpm menus:local` and restart. Archival flags matching menus and buttons. IDs, grants and business records remain intact. Review old roles before restoring access.

### Recover a write across two modules

Save this as receive.json in server. Run `pnpm jim compose receive.json` or pass the JSON as `plan` to the development MCP tool `plan_composition`. Both validate the plan and show rollback order. Neither checks inventory or posts a receipt.

```json
{
  "name": "receiveStock",
  "mode": "saga",
  "steps": [
    { "action": "purchase.post", "compensate": "purchase.reverse" },
    { "action": "stock.add", "compensate": "stock.remove", "timeoutMs": 5000, "retries": 2 }
  ]
}
```

Import `CompositionModule` in your module and inject `CompositionRunner`. Import the `LocalAction` type from `src/core/composition/runner.ts` and implement the four handlers below. Verify the actor, organization, record scope and approval state in the trusted host before running in a system context. Register normal-risk permissions in code. Keep plans and actions under server control.

```ts
const actions = new Map<string, LocalAction>([
  ['purchase.post', { permission: 'purchase:receipt:add', execute: post }],
  ['purchase.reverse', { permission: 'purchase:receipt:update', execute: reverse }],
  ['stock.add', { permission: 'stock:item:add', execute: addStock }],
  ['stock.remove', { permission: 'stock:item:update', execute: removeStock }]
])
const result = await runner.run(plan, receiptNo, { sku, quantity }, actions)
```

- Handlers receive `{ manager, input, signal, key }`. Use the supplied transaction manager with tenant, row and field checks. Avoid direct notifications, payments or remote writes. A rule like `"when":{"field":"approved","equals":true}` only gates one step. Check prerequisites for the entire receipt in the host.
- Use `atomic` without compensate for a single database transaction. With `saga`, register compensation for every step. Throw `RetryStep` for transient errors. Timeout signals cancellation and waits for the handler to finish before rollback. Set limits on blocking operations too.
- Stock gets up to three attempts here. For `paused`, repeat with the same actor, key, inputs and plan, passing `'resume'` or `'cancel'` as the fifth argument. Permanent business failure compensates committed steps in reverse order. Interrupted compensation stays `compensating`. Restore access or database availability and reuse the same key. The host handles database errors and schedules retries.
- Verify in isolation. Replaying a successful receipt should increment stock just once. Permanent stock failure should reverse the purchase with no stock added. Changing quantity under the same key must fail.

## Ship transfers and inventory together {#parallel-transfer}

Suppose you generated transfers and stock balances. Users must still read transfers when inventory is offline, but creating transfers requires inventory. If execution stops, operators need to know which updates committed and whether they can continue.

### 1. Register both modules

Keep server and admin side by side. The generator now includes `src/modules/transfer/order.jim.json` and `src/modules/warehouse/balance.jim.json` in the respective previews. Look for the full spec under `spec` and the desired state under `state`. Regeneration preserves a disabled or archived target. For older modules, review the original spec and add a missing declaration with `{ "state": "enabled", "spec": … }` only if the module is enabled. Use `order.plugin.json` to gate creation on inventory availability.

1. Run `pnpm build`, then `pnpm jim sync` in server. The development MCP equivalent is `preview_module_sync` with `{}`. Inspect permissions and dictionaries in `events`, registry paths in `files`, newly restricted permissions in `blockedAdded` and lifted restrictions in `blockedRemoved`.
2. After review, substitute the digest in `pnpm jim sync --apply DIGEST`. Run `pnpm jim sync --check` to fail on outstanding differences. The `module.sync` check is also part of `pnpm jim doctor`. Preview again if the digest changes.
3. With approval for the local test database, run `pnpm migration:local` and `pnpm menus:local`. Verify package and role grants. Export OpenAPI, regenerate the admin client, rebuild and restart both applications. Registration leaves the database and grants untouched.
4. Set inventory to `disabled` and repeat the steps above. Check that reading transfers still works while creating them is blocked. To archive, change the disabled module to `archived`. Tables, menu IDs and existing grants remain intact. Restore with `enabled`, sync again and verify menus and dictionaries. Removing a declaration leaves the registration intact.

### 2. Preview a transfer

Save the following as `move-plan.json`. Run `pnpm jim compose move-plan.json` from server or pass its contents as the `plan` argument to the development MCP tool `plan_composition`.

```json
{
  "name": "WarehouseTransfer",
  "mode": "saga",
  "steps": [
    { "action": "transfer.post", "compensate": "transfer.reverse" },
    { "action": "warehouse.out", "after": ["transfer.post"], "compensate": "warehouse.restore" },
    { "action": "warehouse.in", "after": ["transfer.post"], "compensate": "warehouse.remove" },
    { "action": "transfer.close", "after": ["warehouse.out", "warehouse.in"], "compensate": "transfer.reopen" }
  ]
}
```

Expect three batches in `waves`. Post the transfer, update both warehouses in parallel, then close the transfer after both branches finish. Use this only if each warehouse update can commit independently. If both balances must always change together, use `atomic`, omit all `after` and `compensate` properties and run sequentially in one transaction.

- In `saga`, omitting `after` depends on the previous step. An empty array declares a root. Each batch waits for at most four concurrent actions. A skipped condition skips only that action. Unknown, duplicate and circular dependencies are rejected.
- Use the provided manager so the action and its checkpoint commit together. Parallel batches have a 150-second lease. A previous owner cannot commit after takeover. Actions must cooperate with timeout cancellation. Keep external payments and messaging out of these transactions.

### 3. Enable recovery for the original operator

Import `CompositionModule` from `src/core/composition/composition.module.ts`. Inject the registry and register a resolver at startup. This wiring example assumes your module provides `transfers` and `transferActions`. Find the original snapshot by tenant, actor, current organization and `runKey` (SHA-256 of the JSON array containing plan name and original business key). Recheck row access and business state. Do not substitute a modified record for the original input.

```ts
import { CompositionRegistry } from '../../core/composition/monitor.js'

function registerTransfers(registry: CompositionRegistry) {
  registry.register('WarehouseTransfer', async ({ runKey }) => {
    const original = await transfers.loadAuthorizedSnapshot(runKey)
    return {
      plan: original.plan,
      key: original.businessKey,
      input: original.input,
      actions: transferActions
    }
  })
}
```

Open **Task Center → Orchestration**, filter by **Paused**, check the run ID, committed steps and last failure. Fix the cause, click **Resume** and confirm. Recovery verifies the original plan, input, identity, version and current permissions. Compensating runs continue reversing committed steps. You see only your own runs in the current organization.

| Symptom | Check |
| --- | --- |
| Missing menu or empty list | Verify migration 1814906215548, menu registration and `task:composition:page`. Platform sessions can have no current organization. |
| No resume button | Verify `task:composition:resume`, resolver registration, run state and active lease. Completed, compensated and failed are terminal. |
| Recovery rejected | Refresh the row and check snapshot and permissions. Avoid replaying under another key. |

Start an isolated test with 10 units in A and 0 in B. Move 3. If the outbound step commits and the inbound step pauses, balances should be 7 and 0. Cancelling confirmation keeps them unchanged. Successful recovery yields 7 and 3. Permanent rejection of the inbound step should compensate back to 10 and 0.

## Can people still read requests when inventory is disabled? {#module-state}

Assume `request.plugin.json` declares inventory as optional and gates only the create action. In **Developer tools → Code generation → Module list**, expand inventory, choose Disable and preview the impact. Expect two affected modules and only `issue:request:add` newly restricted. Check the gates if reads are restricted too.

1. Saving the declaration requires write access and confirmation. It changes only the desired state in source. For a new enabled declaration preview the full batch directly. Legacy modules without declarations have no state control.
2. Alternatively, preview with `pnpm jim sync --module warehouse/balance --state disabled`. After review append `--apply DIGEST` to that command. Skip this step if you saved in the UI.
3. Run `pnpm jim sync` separately. Inspect `changedModules`, downstream `dependents` and permission differences. After approval use the new batch digest and follow the [build and rollout steps](#parallel-transfer). Verify that existing requests remain visible and creation is denied. Register a disabled state before archiving.
4. Preview again if the digest expires. Check the dependency graph and CLI diagnostic for required dependencies. Resolve those first.

## Configure steps within one module {#module-policy}

Save this as `plan.json`. Only urgent requests add a note. Validation always precedes submission.

```json
{
  "name": "issueApproval",
  "module": "issue",
  "mode": "atomic",
  "steps": [
    { "action": "issue.check" },
    { "action": "issue.note", "when": { "field": "urgent", "equals": true }, "retries": 1 },
    { "action": "issue.submit" }
  ]
}
```

Save `{"scope":"issue","required":["issue.check","issue.submit"]}` as `policy.json`. Run `pnpm jim compose plan.json --policy policy.json` in server or send the same `plan` and `policy` objects to the development MCP tool `plan_composition`. Only `issue.note` should appear under `conditional`. Try adding a condition to the check. Preview should fail.

Enforce the same fixed policy at execution and recovery. This snippet assumes a file in server/src, loaded configuration, an injected runner, server-registered actions and a key derived from the request.

```ts
import { modulePlan } from './core/composition/plan.js'

const plan = modulePlan('issue', ['issue.check', 'issue.submit'], config)
await runner.run(plan, key, { urgent: true }, actions)
```

Only an explicit `RetryStep` or timeout triggers configured retries, up to three. Atomic mode rolls back the entire attempt. See [the transfer example](#parallel-transfer) for cross-module scheduling. Keep host validation in place.

## From generated module to working menu {#module-delivery}

Suppose you generated `issue/request` with an optional dependency on `warehouse/balance`. Keep server and admin in sibling folders, install dependencies in both and enable the generator only in development.

1. Open **Developer tools → Code generation → Install modules**. Check Node, dependencies, the server environment file, registry and API contract. An empty `.env` fails file validation even when the process receives environment variables. Never paste secrets into chat.
2. Review changed files, affected modules and blocked permissions. With inventory disabled, verify that requests remain readable while `issue:request:add` is blocked. Run `pnpm jim sync` in server to investigate conflicts. Review manual registrations for `undeclared` modules before deciding on adoption.
3. Once approved, select **Register changes** or use the commands below in server. Skip the CLI write if you registered through the UI. Repeat the preview if its digest expires.

```sh
pnpm build
pnpm jim delivery
pnpm jim delivery --apply <preview-digest>
pnpm jim delivery
```

4. **Check the local database separately**. With explicit approval, run `pnpm jim delivery --local <new-digest>` in server using the post-registration digest. It rechecks registration, compiles, applies all pending migrations and syncs menus. Only a loopback development database named `jim_admin_local` is allowed. This replaces `pnpm menus:local`. Neither the browser nor MCP runs migrations.
5. Run `pnpm openapi:export` in server, then `pnpm gen:api` and `pnpm gen:crud-schema` in admin. Restart, check package and role grants and data scope, sign in again and test menus and endpoints. Run `pnpm jim delivery --check` for static verification.

### Verify business order in the step designer

Open **Step designer**. Keep atomic mode and module `issue`. Drag or use the arrows to put `issue.check` before `issue.post`. Require both in this order. **Validate and preview** should show two batches. Reverse the actions and verify that validation fails.

- Add conditions only to optional actions. Type a JSON value such as `"approved"` for a string or `true` for a boolean.
- For multiple modules, clear the module, choose Saga and assign a compensation to each step. Steps follow their predecessor by default. Explicit empty dependencies make a parallel root. Select all predecessors for a join.
- Export `plan.json` and, when applicable, `policy.json`. Importing a plan replaces the draft. Select the required steps again. Pin the policy on the server and enforce it at execution and recovery. The browser only previews plans.

### Modular architecture acceptance

Use [proposal #2](https://github.com/Jim-NestJS-Admin/server/issues/2) to check these outcomes.

| Action | Evidence |
| --- | --- |
| Add a compliant module | Automatic registration without manually editing app.module.ts or core |
| Disable, archive and enable | Rebuild and restart. Routes, menus and grants follow state. Menu IDs survive and repeated installs add no records |
| Change dependencies | Optional dependencies gate only dependent actions. Missing required dependencies and cycles block registration |
| Reorder actions | Required order holds and compensation reverses committed actions |
| Check isolation | Verify menus, fields and recovery as a second account. Test [operations](../system/tasks#operations) separately |

Modules are registered at build time. Runtime code injection, distributed transactions across services and automatic business table removal are outside this workflow.

## Upgrade and undo a source change

Compare current and target specs from server. Pass `versions: { from: "1.9.0", to: "1.10.0" }` to plan_upgrade in development MCP. Use three-part release numbers. A nullable addition requires at least a minor bump. Removing a field requires a major bump and explicit conflict review.

```sh
pnpm jim upgrade before.json after.json --from 1.9.0 --to 1.10.0
pnpm jim upgrade before.json after.json --preview preview.json --check
pnpm jim rollback <full-HEAD>
```

Use a fresh preview_spec result in the second step. All files must be unchanged. The last command previews the latest single-module source commit on a clean feature branch. Add `--admin` for frontend changes. Review files and append `--apply <digest>` to that same command. Inspect git diff and test. History and databases stay intact. For migrations, mixed commits or review_schema_first, verify backups and old code compatibility before choosing a forward fix or a manual rollback.

## Check the write plan

Go to **Developer tools → Code generation → New module**. When importing tables, select the parent first. TableIntrospection reads schema metadata. CodegenService owns persistence and file writes.

Review each preview file. For example, four new files and one manually maintained page should show four creates, zero overwrites and one skip. A changed preview fingerprint clears overwrite selections. Review the diff again. Refresh stale previews after editing a spec. See `src/views/dev/codegen/useSpecDelivery.ts` for the client state.

## Enable spreadsheet creation

Use the import field selector in the single-table wizard options. Pick up to 40 distinct regular string, text, boolean or int properties. Include required fields without defaults and exclude fields with field permissions. Omit importFields to keep importing off.

```json
{ "options": { "importFields": ["name", "enabled"] } }
```

Merge this fragment into the full spec. Run `pnpm jim import-plan ./supplier.json` and preview the generated `@CrudController`. Existing deployments need migration `1814906215553-ImportJob`. Use the standard CRUD create path and review hooks for effects outside the transaction. See [import steps](../crud/crud).

## Generate a non-priced inspection report {#inspection-spec}

Copy [inspection.json](https://github.com/Jim-NestJS-Admin/skills/blob/main/skills/jim-crud/references/inspection.json) from the Skills repository. The excerpt below shows only the template and options. The parent has a unique inspection number, an inspector and an `enabled` boolean defaulting to true. The server supplies the child foreign key `inspectionId`.

```json
{
  "template": "masterDetail",
  "options": {
    "scopeEnabled": true,
    "deleteMode": "soft",
    "exportEnabled": false,
    "reviewFields": ["inspectionNo", "inspector"],
    "reviewLines": { "fields": ["item", "result"] },
    "importFields": ["inspectionNo", "inspector"],
    "importDetails": ["item", "result"]
  }
}
```

Choose import columns and review fields independently in the wizard. For inspections, select only the item and result on each line. The snapshot omits monetary totals. Select quantity and unit price together for priced documents such as purchase orders. Save the spec and preview it in the backend with `pnpm jim plan inspection.json --approval`. Check the business source, menu, permissions and migrations before installing the module. [Verify import and approval with three rows](../crud/crud#inspection).

## Deliver a previewed module {#device-delivery}

1. Compare the [device spec](../quick/generate) with [field definitions](./fields). Check uniqueness scope, enabled defaults and required fields. Review migrations, permissions, menus and Vue pages. Stop on filename collisions.
2. Approve the current preview only in a clean development copy. Keep the report and check `git status --short` in both repos. For partial writes, [review conflicts](./updates) and keep manual edits.
3. Register the module as shown in the report. Apply migrations, sync menus and grant access in the isolated development environment. [Sync the contract](../backend/contracts) and restart both processes. Use the [frontend checklist](../frontend/frontend) if the menu is missing.
4. Create one inactive device, filter by status and check isolation with another tenant. Preview the same spec again and check for unintended overwrites.
