# AI walkthrough

Start with an equipment inspection. Model the device, inspector and time on the parent, then store individual checks and results as lines.

## Reusable prompt

> Read jim-crud and jim-approval. Plan from inspection.json. Explain parent links, submission and approval rights. List file conflicts and schema changes and stop at preview.

```bash
pnpm jim plan .agents/skills/jim-crud/references/inspection.json
pnpm jim import-plan .agents/skills/jim-crud/references/inspection.json
```

Check the key, line grouping, field types, approval and import permissions. Correct the spec and preview again on errors. Confirm writing, registration, migration and grants separately. Continue with the [inspection tutorial](../examples/equipment).
