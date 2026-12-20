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

On 2026-12-21 we used [tiktoken](https://developers.openai.com/cookbook/examples/how_to_count_tokens_with_tiktoken) 0.14.0 with `o200k_base` and LF line endings. We counted the full server guide and the complete JSON returned by the command above. The result contains the entire approval section. Versions show the first eight characters of `version`.

| Guide | Full file | Focused query | Fewer input tokens |
| --- | ---: | ---: | ---: |
| Chinese `75d7f474` | 3,183 | 366 | 2,817 (88.5%) |
| English `2b0d97f9` | 2,603 | 314 | 2,289 (87.9%) |

### Estimate reference input for one task

If three independent sessions each need the English approval section once, the full file would take 7,809 input tokens. The focused queries would take about 942, a difference of 6,867. Skip the query if the section is already in context. This estimate excludes generated code, tool definitions, fixes and tests.

For customer records, start planning with `jim-project`, `jim-crud` and `jim-permission`. Counting each SKILL.md separately gave 5,498 tokens for those three files and 22,798 for all 13. Some clients initially load only metadata. Later steps may need more references. Measure actual request usage and avoid counting [cached tokens](https://developers.openai.com/api/docs/guides/prompt-caching) twice when they are already included in input.

These counts cover only the material sent to the model. A session also includes prompts, tool calls, history and replies. Check actual usage in your client. For permission reviews or proposed writes, still verify the relevant source, authorization and test results.

## Verify the result

Test lists, details, exports and MCP with a reader and an administrator. Sorting and aggregation must not reveal hidden fields. Development MCP works on source code. Runtime access uses [business MCP](../mcp/mcp).
