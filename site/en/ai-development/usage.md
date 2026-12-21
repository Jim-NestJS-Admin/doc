# Measured token usage

## One targeted lookup

For a question about omitting amounts from approval lines, retrieve the approval topic. This fixed-version comparison counts the complete returned JSON.

```bash
node dist/scripts/jim.js read approval --lang zh
node dist/scripts/jim.js read approval --lang en
```

|Source|Full guide|Topic|Difference|
|---|---:|---:|---:|
|Chinese `75d7f474`|3,183|366|2,817|
|English `2b0d97f9`|2,603|314|2,289|

Compare the matching guide in `server/.agents/skills/jim-crud/references/` using LF and `tiktoken 0.14.0` with `o200k_base`. Check the returned version first. In MCP call `read_guide` with `topic=approval` and the desired language.

## Measure an entire delivery

Use [one specification](../quick/assistant) and count prompts, tool definitions, source material, replies, retries and validation. Divide total usage by accepted deliveries and report failures. The table covers retrieval only. It cannot establish project costs or savings against another framework. See the [method](./intro).
