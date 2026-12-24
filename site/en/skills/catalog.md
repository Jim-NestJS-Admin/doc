# Skills handbook

Read the [plugin guide](../modules/plugin-development#agent) with `jim-crud` and `pnpm jim read plugin --lang en`. Share only public fields with `inspect_plugin`.

Use `jim-crud` and `pnpm jim read module --lang en` to [generate independently deployable orders](../modules/order-service).

Open `skills/<name>/SKILL.md` and its references in the [Skills repository](https://github.com/Jim-NestJS-Admin/skills). Choose the entry point for your task.

To extract a calculation into a service, run `pnpm jim read service --lang en` in a built `server`. Use the [parcel example](../modules/service) from `jim-crud` to practice independent deployment and returning to local mode.

## Install for your agent {#install}

Open the workspace containing `server` and `admin`. Confirm Node and Git are available. List Skills, then install the three used by [the device tutorial](../quick/assistant).

```bash
npx skills@1.11.0 add Jim-NestJS-Admin/skills --list
npx skills@1.11.0 add Jim-NestJS-Admin/skills --skill jim-project jim-crud jim-permission --agent codex --copy
```

Choose **one** client. Replace `codex` with `claude-code` for Claude Code or `cursor` for Cursor versions supported by the [Skills CLI](https://github.com/vercel-labs/skills). For a repeatable setup, replace the repository name with a local Skills checkout matching the server tag. Check the target paths before confirming installation. If the client already discovers the server's bundled `jim-crud`, keep one matching source and install only the missing Skills.

Reopen the same workspace in a fresh session. Ask “Which directories supply jim-project, jim-crud and jim-permission? Read their SKILL.md files and list the checks for a new device page. Do not modify files.” Verify the three paths against the installer output. Check the project root, client scope and duplicate copies if a Skill is missing. Reinstall copied Skills after upgrades.

[Connect jim-dev](../dev-mcp/connect) next. Skills installation alone leaves MCP, databases and permissions unchanged.

## Which Skill should I use?

| Task | Start with |
| --- | --- |
| New project and delivery | jim-project · jim-testing |
| API and pages | jim-backend · jim-frontend · jim-crud |
| Access and review | jim-permission · jim-security · jim-code-review |
| Documents and workflows | jim-approval · jim-workflow |
| Sites and clients | jim-cms · jim-member |
| AI integration | jim-mcp |

## Before handoff

Ask the Agent to read jim-project and jim-testing and report active modules, pending migrations and test gaps. Cross-check locally.

```bash
pnpm jim doctor
pnpm jim runtime
pnpm jim deployment
```

The final command checks Docker inputs and TLS only. A static check leaves `runtimeVerified: false`. See [single-host deployment](../deployment/docker).
