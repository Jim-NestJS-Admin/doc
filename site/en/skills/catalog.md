# Skills handbook

Open `skills/<name>/SKILL.md` and its references in the [Skills repository](https://github.com/Jim-NestJS-Admin/skills). Choose the entry point for your task.

| Task | Start with |
| --- | --- |
| New project and delivery | jim-project · jim-testing |
| API and pages | jim-backend · jim-frontend · jim-crud |
| Access and review | jim-permission · jim-security · jim-code-review |
| Documents and workflows | jim-approval · jim-workflow |
| Sites and clients | jim-cms · jim-member |
| AI integration | jim-mcp |

## Before handoff

Ask the assistant to read jim-project and jim-testing and report active modules, pending migrations and test gaps. Cross-check locally.

```bash
pnpm jim doctor
pnpm jim runtime
pnpm jim deployment
```

The final command checks Docker inputs and TLS only. A static check leaves `runtimeVerified: false`. See [single-host deployment](../deployment/docker).
