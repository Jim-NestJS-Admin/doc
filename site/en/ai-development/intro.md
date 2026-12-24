# Develop with AI

After you [sign in locally](../guide/start), ask your agent to **plan a device register**. Use your existing Codex or Claude Code client. Jim needs no model key. Your client's usual usage terms still apply. Already connected to `jim-dev`? [Copy the request](#first-device).

<!-- #region setup -->
## 1. Install Skills for your agent

Open a terminal in the **`server` directory** of your practice project. Stay there for this walkthrough. List the [available Skills](https://github.com/Jim-NestJS-Admin/skills) first.

```bash
npx skills@1.11.0 add Jim-NestJS-Admin/skills --list
```

Run the command for your client only. Codex can use the bundled `.agents/skills/jim-crud/SKILL.md`, so install the other two. If your checkout lacks it, add `jim-crud` to the `--skill` list. Check the target paths in the [installer](https://github.com/vercel-labs/skills) and skip existing copies to preserve local changes.

::: code-group
```bash [Codex]
npx skills@1.11.0 add Jim-NestJS-Admin/skills --skill jim-project jim-permission --agent codex --copy
```

```bash [Claude Code]
npx skills@1.11.0 add Jim-NestJS-Admin/skills --skill jim-project jim-crud jim-permission --agent claude-code --copy
```
:::

## 2. Configure and start development MCP

Stop the development processes for this practice project before building. Check that `order` is `["cms", "member"]`. The last command prints the server's absolute path.

```bash
pnpm build
node dist/scripts/jim.js modules member
node -p "process.cwd().split(require('node:path').sep).join('/')"
```

- **[Codex](https://developers.openai.com/codex/mcp/)** — Open `server` as a trusted project. Merge the TOML below into `server/.codex/config.toml`, creating it if needed. Replace `cwd` with the path you printed. Save and run `codex mcp list`.
- **[Claude Code](https://code.claude.com/docs/en/mcp)** — Run the two commands on the Claude Code tab from `server`. Launch Claude Code from that same directory.

::: code-group
```toml [Codex]
[mcp_servers.jim-dev]
command = "node"
args = ["dist/scripts/codegen-mcp.js", "--offline"]
cwd = "D:/work/jim/server"
```

```bash [Claude Code]
claude mcp add --transport stdio --scope local jim-dev -- node dist/scripts/codegen-mcp.js --offline
claude mcp list
```
:::

If `jim-dev` already exists, check its settings before adding anything. **Reopen your client in the same directory** and check `jim-dev` in `/mcp`. The client launches Node over stdio. You need no extra terminal or HTTP port.

## 3. Test the connection

Send this in a new session.

```text
Show the SKILL.md paths for jim-project, jim-crud and jim-permission.
Use only jim-dev to call module_dependencies with {"modules":["member"]}.
Show order from the actual result. Stop if the tool is unavailable. Do not write files.
```

Check all three paths and the tool call. The returned order should match the terminal output, `cms → member`. Listing the tools alone does not verify a call.
<!-- #endregion setup -->

::: details Missing tools or Skills?
Check the client's working directory, Node and `server/dist/scripts/codegen-mcp.js`. Check that the project configuration loaded and each Skill has a single active copy. Keep `--offline` for this exercise. It omits `preview_spec` and `write_spec`.
:::

<span id="your-first-prompt"></span>

## 4. Copy your first request {#first-device}

<!-- #region prompt -->
Send the entire block to the agent. This step plans the module without a database connection. The Chinese field labels match the generator exercise.

```text
Use jim-project, jim-crud and jim-permission to plan a device register.
Require unique numbers per tenant and a name. Enable devices by default.
Support soft deletion and restore. Call jim-dev's inspect_module with the JSON below as spec.
Report validation, component path, permission prefix and planned files.
Do not read secrets, connect to a database, write files or grant access.
Stop if the tool is unavailable.

{
  "version": 1, "template": "single",
  "moduleName": "asset", "businessName": "device",
  "title": "设备台账", "tableName": "asset_device",
  "permissionPrefix": "asset:device",
  "options": {"scopeEnabled": true, "deleteMode": "soft", "exportEnabled": false},
  "fields": [
    {"property": "deviceNo", "column": "device_no", "label": "设备编号", "type": "string", "length": 40, "unique": true},
    {"property": "deviceName", "column": "device_name", "label": "设备名称", "type": "string", "length": 100},
    {"property": "enabled", "column": "enabled", "label": "启用", "type": "boolean", "defaultValue": true}
  ]
}
```

**Check the result** — Look for `valid: true`, component `asset/device`, permission `asset:device:page` and the planned `files` in the `inspect_module` response. The page still needs to be generated. Preview file conflicts before writing.
<!-- #endregion prompt -->

## Where to go next

| Goal | Connection | First step |
| --- | --- | --- |
| Read guides and design a module | [Development MCP](../dev-mcp/connect) · local stdio | Keep `--offline` and use `search_guide`, `read_guide` and `inspect_module` |
| Generate the device page | [AI walkthrough](../quick/assistant#preview) · local stdio | Enable the generator in your lab, reconnect without `--offline` and preview before approving writes |
| Query authorized data | [Business MCP](../mcp/mcp) · Streamable HTTP | Connect to the server's `/mcp`, authorize with OAuth and call `list_resources` |

Business MCP starts with the backend. Tenant settings, roles and client grants determine access. You can develop without it. You can also [build manually](../quick/manual), [use the generator](../quick/generate) or [verify results in the CLI](../cli/commands).

<span id="compare"></span>

## How many tokens does a customer management page take?

We don't yet have comparable end-to-end measurements for this feature. To compare your usual AI development workflow with Jim, give each setup the same request.

> Add customer records with a number, name, phone and status. Support create, read, update, delete, pagination and name search. Numbers must be unique within a tenant. Mask phone numbers for regular users and allow administrators to export. Include Chinese and English screens, a database migration and permission tests.

Start with login, tenants and roles working and no customer module. Use the same model and budget in a fresh session for each run.

| Setup | Available tools | Question |
| --- | --- | --- |
| Conventional AI development | NestJS, Vue 3, general AI coding tools and standard components | How many tokens does the feature take on the existing stack? |
| Jim base | Jim framework, documentation, generator and CLI | How does framework reuse affect usage? |
| Jim with Skills | Jim base plus the project Skills | How does guidance affect usage? |
| Full Jim | Add development MCP to Jim with Skills | How do tool calls affect usage? |

See the [four-way experiment and analysis tool](./usage#experiment).

Test both roles in an isolated environment. Verify tenant isolation, phone masking and export permissions. Use client usage records to count input and output from the first request through acceptance and handoff, including tool context, retries and fixes. Count cached input and reasoning only once if already included in the totals.

Compare **median tokens for successful runs, pass rate and tokens per independent delivery**. Divide tokens across all attempts by the number of independent successes to capture rework. The example below measures a single lookup. It cannot predict total feature usage or cost.

## Reduce input tokens by reading one topic

If you only need to know whether an equipment inspection requires a unit price, try this prompt.

> Read only the approval topic in the local guide. Which fields do unpriced inspection lines need? Answer in two sentences and cite the source. Flag missing evidence. Do not write files or connect to a database.

Run the following command from `server/` in a local development project after building the server. If you already use the development MCP, call `read_guide` with `{"topic":"approval","language":"en"}` instead. One lookup is enough.

```bash
node dist/scripts/jim.js read approval --lang en
```

The returned `text` says to select 1–20 distinct, required public fields for unpriced lines and omit `quantity` and `unitPrice`. If you don't know the topic, search the summaries first with `pnpm jim docs approval --lang en` or `search_guide`. For longer topics, pass `next` to `--offset` or the MCP `offset` parameter until you have enough evidence or `next` is `null`.

### How much this lookup saves

On 2026-12-21 we used [tiktoken](https://developers.openai.com/cookbook/examples/how_to_count_tokens_with_tiktoken) 0.14.0 with `o200k_base` and LF line endings. We counted the full server guide and the complete JSON returned by the command above. The result contains the entire approval section. Versions show the first eight characters of `version`.

| Guide | Full file | Focused query | Fewer input tokens |
| --- | ---: | ---: | ---: |
| Chinese `dd06365e` | 3,529 | 456 | 3,073 (87.1%) |
| English `d9b3cb5b` | 2,874 | 374 | 2,500 (87.0%) |

### Estimate reference input for one task

If three independent sessions each need the English approval section once, the full file would take 8,622 input tokens. The focused queries would take about 1,122, a difference of 7,500. Skip the query if the section is already in context. This estimate excludes generated code, tool definitions, fixes and tests.

For customer records, start planning with `jim-project`, `jim-crud` and `jim-permission`. Counting each SKILL.md separately gave 6,505 tokens for those three files and 25,253 for all 13. Some clients initially load only metadata. Later steps may need more references. Measure actual request usage and avoid counting [cached tokens](https://developers.openai.com/api/docs/guides/prompt-caching) twice when they are already included in input.

These counts cover only the material sent to the model. A session also includes prompts, tool calls, history and replies. Check actual usage in your client. For permission reviews or proposed writes, still verify the relevant source, authorization and test results.

## Verify the result

Test lists, details, exports and MCP with a reader and an administrator. Sorting and aggregation must not reveal hidden fields. Development MCP works on source code. Runtime access uses [business MCP](../mcp/mcp).
