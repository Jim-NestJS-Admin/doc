# Connect your MCP client

For [plugin development](../modules/plugin-development#agent), call `read_guide` with topic `plugin` and `inspect_plugin` with the public manifest. Omit scripts, file references, packages and keys. Operators sign offline and install in the UI.

For [self-managed order workers](../modules/order-service#agent), `inspect_modules` and `preview_module_change` read the local manifest and preview changes without probing targets or changing live traffic.

Build a loan request with approvals, starting with a read-only plan. The first exercise needs **no admin account, database or model API key**.

| Goal | Transport | What you should see |
| --- | --- | --- |
| Read project examples and plan a module | Local stdio with `--offline` | `search_guide`, `inspect_module`, `preview_module_sync` |
| Generate source against a development database | Local stdio without `--offline` | Additional tools including `preview_spec` and `write_spec` |
| Read business records or request submission | Streamable HTTP at the backend's `/mcp` | `list_resources` and tools available to your grant |

[Skills](https://github.com/Jim-NestJS-Admin/skills) guide the Agent through the development and verification steps. MCP connects the Agent to project tools. The CLI lets a developer review and apply the plan. Start with the offline server alone.

For services, use `inspect_services` for registered targets and `preview_service_change` to preview routing. Both leave traffic unchanged. [Copy the prompt](../modules/service#agent).

## 1. Connect to your local checkout

After [installing Skills](../skills/catalog#install), choose **one** client below. [Codex](#codex) uses TOML. [Claude Code](#claude-code) uses its CLI. Only use the JSON sample if your client accepts that format. The client starts Node for you. First check the server build, then configure your client and run the [connection test](#probe).

Follow [local setup](../guide/start) for Node and pnpm. Place server and admin side by side. From **server**, run the following commands.

```bash
pnpm install --frozen-lockfile
pnpm build
node dist/scripts/jim.js modules member
```

Look for `cms` followed by `member` in `order`. Add a stdio server to your editor. This example uses the `mcpServers` and `cwd` keys. Replace both absolute paths. If your client cannot set a working directory, launch it from server and verify that its child process inherits that directory.

```json
{
  "mcpServers": {
    "jim-dev": {
      "command": "node",
      "args": ["D:/code/jim-nestjs-admin/server/dist/scripts/codegen-mcp.js", "--offline"],
      "cwd": "D:/code/jim-nestjs-admin/server"
    }
  }
}
```

### Test your connection {#probe}

Reconnect, expand the tool list and try the following request.

> Use only jim-dev. Call module_dependencies with {"modules":["member"]}. Call read_guide with {"topic":"generator","language":"en"}. Explain the dependency order and next steps. Do not write files.

Expect cms → member and a guide excerpt. Starting the stdio process alone will leave it waiting for the client. It does not open a website.

### Codex

In a trusted project, put this entry in `.codex/config.toml`. Replace the sample working directory with the absolute path to your built backend. If the server name already exists, compare the configuration before editing.

```toml
[mcp_servers.jim-dev]
command = "node"
args = ["dist/scripts/codegen-mcp.js", "--offline"]
cwd = "D:/work/jim/server"
```

Use `codex mcp list` and run the dependency check above. See [Codex MCP configuration](https://developers.openai.com/codex/mcp/).

### Claude Code

For local use, start in the backend directory. Keep the arguments after `--` with the Node command.

```bash
cd D:/work/jim/server
claude mcp add --transport stdio --scope local jim-dev -- node dist/scripts/codegen-mcp.js --offline
claude mcp list
```

Reopen Claude Code from that directory and inspect `/mcp`. Check the server's working directory if resources cannot be found. See [Claude Code MCP configuration](https://code.claude.com/docs/en/mcp).

### If the probe fails

Check Node is on the client PATH and that `cwd` points to `server` with `dist/scripts/codegen-mcp.js` built. A tool list without `preview_spec` is expected offline. For a first [device page](../quick/assistant), switch modes only in an isolated lab. Use the loan exercise below for a more advanced case.

## 2. Review a module plan

> Read jim://codegen/examples/supply. Adapt it for equipment/loan. Keep purpose and return date on the parent, with equipment name, quantity and unit price on each line. Use organization scope and document approval. Run inspect_module and list files, money fields, permissions and manual steps. Stop before writing.

Save the proposed JSON as `loan.json` in server and run `pnpm jim plan loan.json`. Check both table names, amounts, sensitive fields and reviewers. The `--approval` flag only includes integration advice. Set `reviewFields` to generate approval and `reviewLines` for line items. See [code generation](../generator/codegen).

### From preview to installation

For English manual steps and SQL comments, include `"lang": "en"` in the arguments to both `preview_spec` and `write_spec`. The default is Chinese. Switching languages leaves generated files and overwrite permissions unchanged.

For development mode check `NODE_ENV=development`, `CODEGEN_ENABLED=true` and a loopback database. Remove `--offline`, reconnect and call `validate_spec` and `preview_spec`. Only after explicit approval, pass the same specification and fingerprint to `write_spec`. Keep environment files, secrets, production connections and real transactions out of the conversation.

Check the generated `.jim.json` declaration. Run `preview_module_sync` and inspect every affected module, permission and file in the batch before applying its digest.

```bash
pnpm jim sync
# Replace DIGEST with the digest you just reviewed
pnpm jim sync --apply DIGEST
pnpm jim sync --check
pnpm build
pnpm jim audit loan.json
```

The registry is in `server/src/installed.json`. The CLI emits `server/src/installed.ts` and `admin/src/platform/installed.ts`. Review migration order, view paths and default English labels. Avoid hand-editing generated files. Use `preview_install` and `pnpm jim install loan.json` for legacy modules without declarations. For declared modules, follow the [module lifecycle](../reference/modules) to preview changes, update declarations, sync and rebuild both projects.

**Registration alone does not grant access.** Obtain separate approval to run local migrations, sync menus and grant permissions. [Sync the client](../backend/contracts), check the tenant package, roles, organization scope and published workflow. Test rejection, resubmission and write-back with separate accounts. The audit may still report missing grant evidence.

### Review deployment readiness

In offline mode, call `inspect_deployment` without arguments. Report only issue codes and next steps. Compare them with the [CLI preflight](../cli/commands). The tool cannot contact Docker, switch traffic or verify recovery.

Pass the two objects `expected` and `actual` from the [recovery example](../deployment/rollback) directly to `compare_recovery`. Send only redacted inventories. Omit paths, credentials, logs and raw records. Read `status` first, then use the codes and rows in `findings`. Even a match leaves `runtimeVerified` false.

## 3. Connect to business MCP

Use a test tenant. Under MCP → MCP settings, check tenant access and role permissions. Give the application minimal scopes. Connect to the backend's `/mcp` using Streamable HTTP, authorize in the browser and try the [read-only walkthrough](../mcp/mcp).

[![Tenant MCP settings](/images/guides/mcp-en.png)](/images/guides/mcp-en.png)

Once a workflow is published, call `tools/list`. For the order example, the user needs permission to view and submit orders and start workflows. Allow `order:read` and `order:risk`. Use the following `tools/call` params with a real test ID as a string.

```json
{"name":"workflow.preview_submission","arguments":{"resource":"order.test","id":"12"}}
```

Check the visible fields, workflow name and versions in `structuredContent.data`. Previewing does not submit a record. External clients choose which fields may be shared with an approved model. Use the `review-submission` prompt or import the adapter below. Here `client` is an authorized MCP client and `summarize` is your function returning `{summary, questions}`. Keep model credentials outside the admin server.

```ts
import { reviewAssistant } from './dist/scripts/review-assistant.js'

const review = await reviewAssistant(
  (name, args) => client.callTool({ name, arguments: args }),
  summarize,
  { resource: 'order.test', id: '12' },
  ['qty']
)
console.log(review.advice.questions)
```

**Pause for human review.** Only after approval, call `review.requestConfirmation({ reviewedDigest: review.preview.previewDigest, requestId })` from the client's confirmation handler. Use `crypto.randomUUID()` once and retain the ID for retries. The adapter rechecks the digest and calls `workflow.request_submission`. Give the confirmation link to the designated person to review in the admin UI. Use `receipt.statusCheck()` to track execution. A successful submission still needs a business reviewer.

### Troubleshooting

| Symptom | What to check |
| --- | --- |
| Empty tool list | Check Node, working directory, dist and client logs. Reconnect after building. |
| Only query tools available | Confirm the server type, tenant switch, role, scopes and blocked resources. |
| Changed digest or outdated workflow | Stop retrying and obtain a fresh preview and human decision. |
| Need to compare two submissions | Pass the two instance IDs in order to `workflow.compare_submissions`. The caller also needs source read access. |

[Trace tools to controllers](../mcp/mcp-development) · [Test environment](../testing/testing)

## 4. Query your own data

List tools again on business MCP. For the example order, check the status filter before counting units. Each line contains the parameters for one tools/call.

```json
{"name":"permission.explain","arguments":{"resource":"order.test","action":"page","field":"state"}}
{"name":"data.aggregate","arguments":{"resource":"order.test","groupBy":"state","sum":"qty"}}
{"name":"data.aggregate","arguments":{"resource":"order.test","day":true,"eq":{"state":"1"}}}
{"name":"workflow.analyze_bottlenecks","arguments":{"days":7}}
```

- Read `structuredContent.data`. allowed covers the action only. queryable indicates equality filter access. For not_visible, check scopes, role and package before reconnecting. Avoid probing for resources.
- Standard CRUD aggregates respect list scope and require visible list fields enabled for equality filters. count counts rows. sum is an exact string or null. Use either day (creation date) or groupBy. Above 100 groups, narrow the query with eq. Custom lists can reject aggregates.
- Approval analysis covers your own tasks. pending and overdue are current counts. handled and avgSeconds cover approvals and rejections completed over the last 1–90 days. The same node ID and name across workflows share a bucket. Check truncated at 50 groups. This report cannot measure department performance.

## 5. Add a submission condition

Save policy.json and run `pnpm jim workflow policy.json` in server. This validates the policy offline.

```json
{"fields":["qty"],"when":{"field":"qty","equals":3},"pauseOnQuestions":true,"retries":1}
```

Reuse client and summarize from the trusted host above. Evaluation runs after the model sees the permitted fields.

```js
import { reviewWorkflow } from './dist/scripts/review-workflow.js'
const result = await reviewWorkflow(
  (name, args) => client.callTool({name, arguments: args}),
  summarize, { resource: 'order.test', id: '12' }, policy
)
if (result.state === 'paused') console.log(result.reason)
```

A mismatch or open questions pause the run without exposing the request function. Only human_review allows a user to request confirmation as above. Admin confirmation remains separate. Retry selected transport failures 0–2 times with the same requestId. Stop on denial, stale data or invalid model output. Keep tokens, links and raw previews out of logs.

## Preview module changes in your editor

After connecting the development MCP server, try this request.

> Call discover_modules to inspect purchase and stock dependencies. Use preview_profile to keep only member and file, then explain the impact. Use plan_composition to list rollback steps for a stock receipt. Stop at preview.

Provide the complete keep list for built-ins. Use `preview_module_sync` for declared modules. These tools do not migrate, grant access or post receipts. See the [stock receipt walkthrough](../generator/codegen#module-composition).

### Connect multiple modules

Ask your development MCP client to “Call preview_module_sync and list registry, dictionary and permission changes. Use plan_composition to inspect parallel transfer steps and compensation order. Preview only.” Review the output, then follow the [transfer and inventory walkthrough](../generator/codegen#parallel-transfer) to apply it with the CLI. Operators confirm recovery in the admin UI.

## Preview a purchase request

Read `jim://codegen/examples/receiving` from the development MCP and pass its spec to `inspect_module`. Check `document.preventSelfReview` and `document.pricing`. Use jim-approval to review supplier visibility, approval snapshots and recovery. Verify the plan in an isolated project using the [purchase exercise](../examples/orders#receiving).
