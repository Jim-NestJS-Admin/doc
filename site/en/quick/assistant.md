# 5.4 Build the same feature with AI

## Install only the relevant guides

Finish [setup](./prepare). In the new workspace, inspect the list before installing. This example uses Codex. If the backend already includes a Skill, compare versions and load a single copy.

```bash
npx skills@1.11.0 add Jim-NestJS-Admin/skills --list
npx skills@1.11.0 add Jim-NestJS-Admin/skills --skill jim-project jim-crud jim-permission --agent codex --copy
```

Connect [development MCP](../dev-mcp/connect) over local stdio. Start offline. Enable the [local generator](./generate), remove `--offline` and reconnect for a preview. Business MCP is for separately authorized business actions.

## First prompt

> Read jim-project, jim-crud and jim-permission. Plan asset/device using the device example. Each tenant needs unique active numbers, a required name, enabled by default, data scope, soft deletion and restore. Return the specification, files, permissions, migration and conflicts. Do not write or grant access.

Compare with the [reference specification](./generate). Review `validate_spec`, `inspect_module` and `preview_spec`. Inspect each destination, local edit and migration. Stop any request for secrets or production access.

## Approve and verify

Authorize `write_spec` for that specification and fingerprint only. Preview any changes again. Follow [registration and grants](./manual#install), confirming operational steps separately. Request two device examples covering add, edit, delete and restore plus an actual denial for a read-only operator. Record [usage](../ai-development/usage).
