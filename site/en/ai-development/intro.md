# Develop with AI

Try masking supplier phone numbers in an isolated project. The assistant needs source code and field definitions. Keep customer data and production tokens out of the prompt.

## Your first prompt

> Find the existing supplier module. List read, query, export and MCP rules for its phone field. Preview the diff only. Do not write files, migrate or grant access.

1. Use [Skills](../skills/catalog) to identify conventions and acceptance criteria.
2. Connect the [development MCP](../dev-mcp/connect) in read-only mode. Use `search_guide` and `project_doctor` before `inspect_module`.
3. Cross-check with the CLI. For an existing module inspect an upgrade diff before editing.

```bash
pnpm jim doctor
pnpm jim plan supplier
pnpm jim import-plan supplier
```

## How many tokens does a customer management page take?

We don't yet have comparable end-to-end measurements for this feature. To compare your usual AI development workflow with Jim, give each setup the same request.

> Add customer records with a number, name, phone and status. Support create, read, update, delete, pagination and name search. Numbers must be unique within a tenant. Mask phone numbers for regular users and allow administrators to export. Include Chinese and English screens, a database migration and permission tests.

Start with login, tenants and roles working and no customer module. Use the same model and budget in a fresh session for each run.

| Setup | Available tools | Question |
| --- | --- | --- |
| Conventional AI development | NestJS, Vue 3, general AI coding tools and standard components | How many tokens does the feature take on the existing stack? |
| Jim base | Jim framework, documentation, generator and CLI | How does framework reuse affect usage? |
| Full Jim | Jim base plus project Skills and development MCP | What changes when the assistant can look up conventions and choose tools? |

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

For English guide version `edb0053e` (the first eight characters of `version`), the full `.agents/skills/jim-crud/references/guide.en.md` measured **2,498 tokens** using `o200k_base` with LF line endings. The complete JSON output of the command above measured **280 tokens**. This saved 2,218 input tokens while retaining the entire approval section.

These counts cover only the material sent to the model. A session also includes prompts, tool calls, history and replies. Check actual usage in your client. For permission reviews or proposed writes, still verify the relevant source, authorization and test results.

## Verify the result

Test lists, details, exports and MCP with a reader and an administrator. Sorting and aggregation must not reveal hidden fields. Development MCP works on source code. Runtime access uses [business MCP](../mcp/mcp).
