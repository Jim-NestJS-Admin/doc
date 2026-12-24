# Expose a business resource to MCP

Start with the [system parameter query](../mcp/mcp). Trace that call back to its controller, then add read-only access to a device inventory. The existing CRUD controller handles validation and data access, so most integrations only need a resource declaration and grants.

## 1. Trace a tool call to its controller

Find `SystemParameterController` in `server/src/modules/system-log/controller/admin/system-log.controller.ts`.

| Caller input | How the framework resolves it |
| --- | --- |
| `resource: "system.parameter"` | After removing the admin prefix, `system/parameter` becomes a dotted resource name |
| `name: "query"` | Maps to `page`, the same handler as `POST /admin/system/parameter/page` |
| `input: { page: 1, size: 5 }` | Passes through the original argument pipes and query logic |
| User and client grants | Requires `system:parameter:page` and `system:read`. Row and field restrictions still apply |

`ActionRegistry` discovers admin controllers at startup and invokes actions with Nest guards, interceptors and pipes. It skips platform, development, MCP and anonymous controllers. Actions without permission metadata or with tenant checks disabled are excluded. Routes requiring raw request or response objects, file streams or dynamic path parameters are unsuitable.

Open the blocked resource picker and search for `system.parameter` or 系统参数. Check its state and press Esc. Selecting an entry blocks it.

[![Blocked modules and resources picker](/images/guides/mcp-resource-en.png)](/images/guides/mcp-resource-en.png)

### Map HTTP endpoints to MCP

| Registered action | Tool | Verify with a read-only client |
| --- | --- | --- |
| `page`, `info` | `query`, `get` | Check each action and input schema in `describe_resource` |
| `add`, `update`, `delete` | `create`, `update`, `delete` | Check that write actions are absent on this resource |
| Eligible custom actions | `invoke_action` | Inspect the registered action, declared effects and scope before use |

Compare the [admin API](../reference/api) against `ActionRegistry`, then compare `list_resources` and `describe_resource` for this organization. Count distinct **resource and action** pairs. A common tool name can cover many resources. An OpenAPI route alone proves neither registration nor access. After changing roles, tenant switches or grants, reconnect and check the visible actions again.

For a review list, call `list_resources` with `{"review":true}`. Check the returned `review` entries and their classifications within the current grant. They cover only actions visible in this session.

If you built [the tutorial device](../quick/manual), keep `DeviceEntity` and its `deviceNo` and `deviceName` fields. Skip the alternative controller below and proceed to grants. A limited OAuth grant can restrict a controller with additional actions.

## 2. Declare read-only actions

Assume you created a `Device` entity with a searchable `name` field using the [CRUD guide](../crud/crud). This controller excerpt introduces a sample resource, `asset.device`, that you implement in your project.

```ts
@CrudController({
  prefix: 'asset/device',
  label: 'Device',
  entity: Device,
  api: ['page', 'info'],
  pageQuery: { keyWords: ['name'] },
})
export class DeviceController extends BaseController<Device> {}
```

1. Register the controller and entity in the business module, [sync the API](../backend/contracts) and restart the test server. Verify that `POST /admin/asset/device/page` can search by name from the admin.
2. Give the test role `mcp:use` and `asset:device:page`. Add `asset:device:info` only for details. Allow `asset:read` on the OAuth client and authorize again. Existing grants do not acquire new scopes automatically.
3. Look for `asset.device` in `list_resources`. Check `actions` in `describe_resource` for `page` and the absence of `add`, `update` and `delete`. Replace `D-01` with part of a test device name.

```json
{
  "name": "query",
  "arguments": {
    "resource": "asset.device",
    "input": { "keyword": "D-01", "page": 1, "size": 5 }
  }
}
```

## 3. Pick a tool

| Tool | Resource action | Integration detail |
| --- | --- | --- |
| `query`, `get` | `page`, `info` | Read argument constraints from `actions[].inputSchema` |
| `create`, `update`, `delete` | `add`, `update`, `delete` | The resource must provide the action. Writes also require `requestId` |
| `invoke_action` | Registered custom action | Set `arguments.action` to the discovered action name. Keep permission checks and validation in the original handler |
| `operation_status` | Receipt lookup | Pass `operationId` as a string. Checking status cannot confirm an action |

`OAuthScopesService.scopeFor` derives scopes from permission codes. High-risk actions use the module's `:risk` scope. Ordinary codes ending in `:page`, `:list`, `:info` or `:tree` use `:read`. Other ordinary actions use `:write`. The HTTP verb alone cannot tell you which scope to request.

For writes, set `arguments.requestId` to 8–64 letters, digits, underscores or hyphens. Retry with the same ID and arguments. Use a fresh ID for each new operation. Mark high-risk actions such as publishing and deleting on the server and follow the [confirmation process](../mcp/mcp). A `pending` receipt means execution is still awaiting a decision.

## 4. Regression checks and source files

- Compare the admin and tool results for the same account, organization and filters. Hidden fields must stay out of tool results.
- Test with a role missing the business permission. Knowing the resource name must not be enough to query it. Repeat with a grant missing the scope.
- See the MCP discovery and high-risk confirmation cases in `server/test/stage6-smoke.e2e-spec.ts`. Prepare an isolated test database using [Testing and debugging](../testing/testing).

```text
server/src/
├── core/endpoint/action-registry.ts
├── modules/oauth/service/oauth-scopes.service.ts
└── modules/mcp/service/
    ├── mcp-runtime.service.ts
    ├── mcp-primitives.service.ts
    └── mcp.service.ts
```

Start with `mcp-runtime` for connections and identity, `mcp-primitives` for tool mappings and `mcp.service` for visibility, idempotency and confirmation. Check `action-registry` if the controller is missing.

## 5. Compare two submissions

Call `tools/list` on the business server again after a change of organization, grants or tenant restrictions. Each request gets its own list and every invocation is authorized separately. The [local development guide](../generator/codegen) runs independently.

Replace these IDs with two workflow instances for the same document, older ID first. You need `workflow:read`, read scope for the source module, both detail permissions and access to both submissions as a participant.

```json
{
  "name": "workflow.compare_submissions",
  "arguments": { "previousInstanceId": "7", "currentInstanceId": "8" }
}
```

Read `structuredContent.data.changes` or the JSON text fallback. A change from 175.00 to 146.50 gives `delta` of `"-28.50"`. With no stable line identifier, `lines.mode` is `side-by-side`. Never assume row order or names identify the same line. Stop if either version is inaccessible.

Declare a custom query with `@Perms('asset:device:info', { effect: 'read' })`. Pass `{"review":true}` to `list_resources` to review visible high-risk and inferred actions. Check classification in `describe_resource`. The values declared, risk and inferred identify explicit metadata, high-risk handling and legacy inference. An effect never grants access or skips a required confirmation.

## 6. Check a workflow before publishing {#check-workflow}

Use this object as the argument to the local development MCP tool `check_workflow`. Alternatively save it as `server/flow.json` and run the same check from the server directory. Replace the sample IDs with actual reviewers in the organization before publishing.

```json
{
  "designer": {
    "schemaVersion": 1,
    "nodes": [
      {
        "id": "warehouse",
        "name": "Warehouse",
        "type": "approve",
        "actor": {
          "type": "users",
          "ids": [
            "12",
            "15"
          ]
        },
        "mode": "any",
        "claimPool": true,
        "notification": "inbox",
        "empty": "stop",
        "skipRepeated": false,
        "allowTransfer": false,
        "rejectTo": "applicant"
      }
    ]
  }
}
```

```sh
pnpm build
pnpm jim workflow-check flow.json
```

The result should have `valid` set to true, `warehouse` in both `queues` and `inboxOnly`, and `restart` set to `full`. Try setting `mode` to `all` to see a configuration error. For a form, supply its `fields` metadata and `delegable` ceiling. Set `designer.smartReview` for selective review on a linear workflow with one fixed reviewer per step.

This offline structural check cannot verify membership, data access, channel configuration or live status. It never publishes anything. Keep real documents, tokens and passwords out of the input. After publishing, [test claims and handovers](../workflow/workflow#continuity) with separate accounts.

## Look up a ticket's supplier {#pipeline}

Assume ticket 42 references a supplier. Use `describe_resource` as a regular tenant user to check both resources and their fields. Substitute your registered names for the examples. Save the following as plan.json.

```json
{
  "steps": [
    { "name": "ticket", "resource": "work.ticket", "id": "42",
      "fields": ["supplierId", "active"], "pause": true },
    { "name": "vendor", "resource": "supply.vendor",
      "id": { "from": "ticket", "field": "supplierId" },
      "when": { "from": "ticket", "field": "active", "equals": true },
      "fields": ["name"] }
  ]
}
```

From server run `pnpm build` and `pnpm jim pipeline plan.json`, or pass this JSON as plan to the development MCP tool `plan_pipeline`. This validates projections and order for up to 16 steps offline. Step two reads the supplier name only for an active ticket. Forward references, scripts and writes are rejected.

Use the project's RedisService in a trusted Node host. Supply a Buffer of at least 32 bytes from separate secret configuration and an authorized business client. Bind tenantId, userId, orgId and clientId in identity to that same verified session. Never let the model choose them.

```ts
import { McpPipeline } from './dist/scripts/mcp-pipeline.js'

const runner = new McpPipeline(redisService, hostKey)
const runId = crypto.randomUUID()
const get = (name, args) => client.callTool({ name, arguments: args })
const first = await runner.run(identity, runId, plan, get)
```

The first call pauses after the ticket. Retain runId and the original plan. After the operator requests continuation or reviews an interrupted job, resume with the current version.

```ts
const current = await runner.status(identity, runId)
if (current && current.state !== 'completed' && operatorApproved) {
  const result = await runner.run(identity, runId, plan, get, current.version)
}
```

Redis keeps the version and keyed digests for 24 hours after each successful update. No bearer tokens or row contents are stored. Recovery replays read-only get calls and skips acknowledged pauses. Changed values, restricted fields, revoked access and concurrent version changes prevent continuation. Start a newly approved run if the checkpoint expires. Submission still requires the normal human confirmation flow.

**Revocation exercise** Complete PKCE as a regular test tenant user. Check that hidden fields are absent from get. Pause the run and revoke that business grant under the personal authorizations page. The old token should return 401 and the supplier step must stop.

### Check permissions before disabling a module

Pass `{"target":{"source":"warehouse/balance","state":"disabled"}}` to the development MCP tool `preview_module_sync`. Ask for direct changes, dependents and newly restricted permissions separately. Preview never saves or grants access. Check mandatory steps using the `policy` option of `plan_composition`. See the [inventory example](../generator/codegen#module-state).

## Ask MCP to diagnose integration first

Build server and start the development MCP server. Begin with a read-only prompt.

> Call diagnose_delivery. List failed checks, affected modules and next steps. Do not write files, migrate or change grants.

```json
{"name":"diagnose_delivery","arguments":{}}
```

Use `checks[].hint` to address dependencies, environment and contract issues. For a failed `module.manifest`, run `pnpm jim sync`. Inspect `undeclared` modules with `preview_install`. For `degraded` modules, review permissions in `blocked`. Use `preview_module_sync` for the full diff. Follow [module installation](../generator/codegen#module-delivery) for separate registration and local migration steps.

CLI `staticReady` corresponds to MCP `valid`. Legacy warnings and optional dependency degradation can coexist with a static pass. A response with `runtimeVerified: false` lacks runtime evidence. Check grant evidence with `audit_module` and test with actual accounts.

## First request after connecting

Call `inspect_readiness` with `{}` on the development MCP server. The business MCP server does not expose this tool. It reads the development workspace and takes no path, password or token.

- If `ready` is false, address `blockers[0]` first. For api.contract, export and review OpenAPI, synchronize the admin snapshot and digest, then repeat.
- For core.dependencies, inspect architecture.violations. Keep implementations in modules and inject an interface into core. The largest files are review hints.
- Once clear, call inspect_module and preview_spec, review individual changes before writing, then use project_doctor with grants and runtime evidence. runtimeVerified stays false until you independently verify the application in a browser.

Run `pnpm jim readiness` locally for the same report. Blockers produce a nonzero CLI exit code.

## Check module registration first

Call the development MCP tool `inspect_readiness` with `{}` or run `pnpm jim readiness --check` after building server. For example, after adding a warehouse module, read `structuredContent.assembly`.

| State | Next action |
| --- | --- |
| aligned | The declarations match the registry. Review blockers and test the actual role menu. |
| drift | Preview changes with preview_module_sync or pnpm jim sync. Review files and dependencies before applying. |
| invalid | Check sibling directories, schema errors, missing dependencies and cycles. |

`declared` counts declarations. `enabled` counts enabled registry entries. The report lists up to 20 affected modules. Resolve blockers on a nonzero exit. Even a ready report leaves runtimeVerified false. Run the [module acceptance checks](../reference/modules).

## Ask an Agent to review import settings

Call `inspect_import` with the full ModuleSpec as `spec`. Compare candidates, enabled fields and the create permission. The offline `pnpm jim import-plan supplier` sample defaults to disabled. The actual supplier controller opts into name and enabled. Download the target environment's template to check current access. Keep files and business rows in the admin UI. The development MCP tool cannot submit an import.

Pass the original baseline and current JSON objects to `compare_benchmark` for offline comparison. It makes no network requests. See [testing](../testing/testing).

## Which modules need testing after a shared CRUD change?

Call `inspect_impact` on the development MCP server. Supply up to 20 repository-relative paths under `server/src` or `admin/src`.

```json
{"files":["server/src/core/crud/base.service.ts"]}
```

1. Check the total, missing paths and up to 50 affected files. The CLI equivalent is `pnpm jim impact server/src/core/crud/base.service.ts` from the backend. Static edges include type imports. Confirm actual calls before treating a cycle as a runtime issue.
2. Use `audit_module` to check registration, grants and acceptance evidence. For imports, send the spec to `inspect_import` and keep the workbook local.
3. Once authorized to execute project scripts, call `run_checks` or run `pnpm jim verify` from the backend. Both projects run type checks, lint and unit tests. The admin also checks API and CRUD contracts. Skips count as incomplete. After all eight pass, test access across accounts, imports and review submission.
4. Pass the two [business test](../testing/testing#business-probe) JSON objects to `compare_business` as `current` and `baseline`. Omit scripts, logs, tokens and raw business records.

## How do I investigate a dependency cycle? {#dependency-review}

Place the server and admin source trees side by side. Run these commands from the backend. The first builds the CLI. The following checks leave the source unchanged.

```sh
pnpm build
pnpm jim review
pnpm jim impact admin/src/router/static.ts
```

In development MCP, use `inspect_readiness` and read `architecture` for a project overview. For one file, call `inspect_impact` with `{"files":["admin/src/router/static.ts"]}`. Each entry in `review.findings` includes the rule, severity, files and a suggested fix.

| Result | Next step |
| --- | --- |
| `complete: false` | Check the working directory and confirm both source trees are present. |
| `references` | Counts resolved local type, lazy and static value references. Reverse impact follows all three. |
| `cyclic` and `valueCycles` | The first includes all references, the second only static values. Both group files by feature directory. Check public interfaces and export direction. |
| `cycleEdges` | Inspect up to 50 pairs of relative `from` and `to` paths on cycles between feature directories. If `cycleEdgesTruncated` is true, inspect the remaining imports in source. |
| `fileCycles` | Follow up to 20 sample paths through static value imports. Use `import type` for types alone. Preserve decorators, injection tokens and side effects. |
| `severity` | Resolve `error` findings for missing inputs or core dependencies on business modules first. Inspect `review` findings for cycles, duplicates and files of at least 1,000 lines manually. |

The TypeScript compiler scans source files and Vue scripts. Computed paths, some bundler aliases, runtime registration and the NestJS injection graph require separate checks. Rerun impact after editing, then verify route restoration, application startup and user access.

### Diagnosing a failed check

The CLI and `run_checks` report the project, command, UTC start time and `durationMs` for each step. Run the failed command in that project. If Vitest reports a test timeout, inspect the cold run with `pnpm test --reporter=verbose`. A process timeout is a separate 120-second limit. Check for missing directories, missing executables or the 1 MiB output limit before rerunning. The diagnostic returns a reason, a hint and an exit code when available. Keep raw logs local. Skipped steps prevent a successful result.

### Local bootstrap and diagnostics

Set `BOOTSTRAP_PASSWORD` locally before a full bootstrap. Use at least eight characters, at most 72 bytes, letters and digits, and a value different from the username. `BOOTSTRAP_USERNAME` defaults to `admin`. `jim init --setup` generates a random password. The `bootstrap` field of `jim doctor` and `project_doctor` checks the local `.env` without displaying credentials. Existing passwords stay unchanged. Remove the password after setup if desired. Migration and menu sync alone do not require it.

For a cold start, compare `reason`, `durationMs` and optional `suites` in `run_checks` or `jim verify`. Only recognized built-in suites are identified. Keep raw logs private. `compare_business` accepts matching [concurrency reports](../testing/testing#business-probe).

## Export the action inventory {#registry-report}

In a development checkout with `--mcp-report` support, run these commands in server. No database connection or business login is required.

```bash
pnpm build
node dist/scripts/export-openapi.js --mcp-report
```

The final JSON line counts admin contract operations in `adminOperations`, matches registry entries by HTTP method and path in `matched`, and counts distinct matched resource names in `resources`. Inspect `rows` for paths, actions, read flags and permission codes. This mode leaves contract files untouched.

Search for `/admin/system/parameter/page` and check the `page` action on `system.parameter`. Multipart upload routes are excluded. Registration does not grant access. Check identity, grants and field scope in the [first business query](./mcp).
