# Measured token usage

## One targeted lookup

For a question about omitting amounts from approval lines, retrieve the approval topic. This fixed-version comparison counts the complete returned JSON.

```bash
node dist/scripts/jim.js read approval --lang zh
node dist/scripts/jim.js read approval --lang en
```

|Source|Full guide|Topic|Difference|
|---|---:|---:|---:|
|Chinese `dd06365e`|3,529|456|3,073 (87.1%)|
|English `d9b3cb5b`|2,874|374|2,500 (87.0%)|

Compare the matching guide in `server/.agents/skills/jim-crud/references/` using LF and `tiktoken 0.14.0` with `o200k_base`. Check the returned version first. In MCP call `read_guide` with `topic=approval` and the desired language.

Rechecked on 2026-12-21 against server `b25fc0e`. The older `75d7f474` and `2b0d97f9` guides measured 3,183 → 366 and 2,603 → 314 respectively. Keep versions separate. After `pnpm build`, run this in `server` from a Python environment with `tiktoken==0.14.0`.

```python
from pathlib import Path
import json
import subprocess
import tiktoken

encoding = tiktoken.get_encoding("o200k_base")
for lang in ("zh", "en"):
    path = Path(f".agents/skills/jim-crud/references/guide.{lang}.md")
    guide = path.read_text(encoding="utf-8")
    raw = subprocess.check_output(
        ["node", "dist/scripts/jim.js", "read", "approval", "--lang", lang],
        text=True, encoding="utf-8"
    )
    result = json.loads(raw)
    assert result["next"] is None
    print(lang, result["version"][:8], len(encoding.encode(guide)), len(encoding.encode(raw)))
```

## Measure an entire delivery {#experiment}

<span id="measure-an-entire-delivery"></span>

Use [one specification](../quick/assistant) and count prompts, tool definitions, source material, replies, retries and validation. Divide total usage by accepted deliveries and report failures. The table covers retrieval only. It cannot establish project costs or savings against another framework. See the [method](./intro).

### Freeze one task per batch

Start with the [customer brief](./intro). Test D1 customer masking and export, D2 device approvals and upgrade, D3 simulated inventory, D4 two-site content and D5 simulated ticket callbacks separately. Each round uses the same written brief, fixture seed, test oracle and standard clarifications for all four groups.

| Group | Starting point | Comparison |
| --- | --- | --- |
| A | Equivalent NestJS and Vue starter, conventional AI tools and components | Baseline |
| B | Jim starter, CLI and generator, Jim Skills and development MCP disabled | AB measures framework and built-in tools |
| C | Same as B with project Skills | BC isolates Skills |
| D | Same as C with development MCP | CD adds MCP. AD compares the whole setup |

Record model snapshot, reasoning setting, context limit, client, code revisions, tools, network permissions, hardware, dependency cache, budgets and repair cap before starting. Exclude project Skills from B's discovery and verify C and D actually load them. Rotate group order. Reset workspace, chat history, database and Redis prefix each attempt. Record automatic cache hits, summaries, subcalls, tools, human intervention and elapsed time. Keep hidden tests and previous answers out of all groups.

Run three exploratory rounds and at least five separate formal rounds per task. Keep all failures and timeouts. Fixes within the budget count in the same attempt. Extend only by a predeclared complete block. Verify migrations, types, build, tests, both languages, denied writes, cross-tenant isolation, masking and exports in independent sessions. Human fixes count as assisted. Any safety failure blocks a claim for the affected comparison.

### Run the offline report

Export per-request usage from the client or model provider, retaining the original records privately. Use total input and output, including tool context and retries. Optional `cached` and `reasoning` are subsets. Assign unique anonymous request IDs. Mark missing usage `complete: false`. Never estimate hidden usage. Use one file per task, model, phase and revision. Save this **synthetic smoke test** as `sample.json` outside tracked files and run from the [Skills repository](https://github.com/Jim-NestJS-Admin/skills).

```json
{
  "batch": "synthetic-example",
  "model": "test-only",
  "task": "sample",
  "phase": "pilot",
  "planned": 1,
  "rounds": [{
    "id": 1,
    "A": { "status": "independent", "safe": true, "complete": true, "requests": [{"id":"a1","input":10,"output":2}] },
    "B": { "status": "assisted", "safe": true, "complete": true, "requests": [{"id":"b1","input":10,"output":2}] },
    "C": { "status": "failed", "safe": true, "complete": true, "requests": [{"id":"c1","input":10,"output":2}] },
    "D": { "status": "independent", "safe": true, "complete": false, "requests": [] }
  }]
}
```

```bash
node --test tests/usage.test.mjs
node tools/usage.mjs sample.json
```

Expect `A.total` of 12 and no published reduction. For real data set `phase` to `formal`, `planned` to the preregistered round count and include every round. `safe` records all applicable safety checks, and `independent` requires every acceptance check without assistance.

| Task and version | Group | Passed / attempted | Independent | Median and range | Tokens per independent success | Paired count and median % |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | A–D | Pending | Pending | Pending | Pending | Pending |

For each independent pair compute `(baseline − candidate) / baseline × 100` before taking the median. Preserve negative values. Count all attempts in total tokens divided by independent successes. Missing data or no successes give no cost estimate. `medianPercent` is withheld for pilots, incomplete readings, safety failures or fewer than five independent pairs. `lowerUsage` additionally requires a positive median, at least 80% independent success, no drop versus baseline and lower cost including failures. Verify evidence and controls manually before publishing. Token counts alone do not establish monetary savings.
