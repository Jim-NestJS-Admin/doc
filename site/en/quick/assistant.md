# 5.4 Build the same feature with AI

After [local sign-in](../guide/start), use an isolated practice project with no existing `asset/device`. Already planned the register in the AI introduction? [Start with the preview](#preview).

:::: details First time using an agent? Install Skills, connect and test

<!-- @include: ../ai-development/intro.md#setup -->

::::

## First prompt

<!-- @include: ../ai-development/intro.md#prompt -->

## Preview without writing {#preview}

1. Copy just the JSON from the first `{` to the final `}` above into `server/device.json`. In `server`, run `node dist/scripts/jim.js plan device.json` and compare the output to the tool response.
2. Check that the local practice database has `sys_codegen` and that MySQL and Redis are running. Update the existing settings in `server/.env` without duplicating keys. Substitute your paths and tenant ID. Keep the other settings and secrets.

```ini
NODE_ENV=development
CODEGEN_ENABLED=true
CODEGEN_TENANT_ID=1
CODEGEN_SERVER_ROOT=D:/work/jim/server
CODEGEN_ADMIN_ROOT=D:/work/jim/admin
```

3. Switch to the local generator from `server`. The Claude Code commands apply only to the local entry created in this walkthrough. If you have custom settings, preserve them and remove only `--offline`.

::: code-group
```toml [Codex · replace the args line only]
args = ["dist/scripts/codegen-mcp.js"]
```

```bash [Claude Code]
claude mcp remove jim-dev --scope local
claude mcp add --transport stdio --scope local jim-dev -- node dist/scripts/codegen-mcp.js
```
:::

4. Reopen the client and check for `preview_spec` under `jim-dev`. Send this request.

```text
Read device.json from the current directory as spec. Call validate_spec first.
Only if valid, call preview_spec with the same spec and lang set to en.
Show the fingerprint, target files, conflicts, indexes and migration.
Stop at the preview without writing.
```

## Approve and verify

Check the unique number constraint on `asset_device`, soft deletion, the default enabled value and the server and frontend paths. Send this only after resolving conflicts and approving the write.

```text
Approve write_spec only for the exact spec, lang and fingerprint just previewed.
Do not overwrite files. List written, skipped and failed. Stop on any skip or failure.
If all succeed, use preview_module_sync only to preview registration.
Do not run migrations or grant access.
```

Preview again if the spec changes or the fingerprint expires. Set `CODEGEN_ENABLED` back to `false`, restore the original `--offline` argument for `jim-dev` and restart the client. In Claude Code remove the temporary local entry and repeat the initial add command.

Approve [registration, migration and grants](./manual#install) separately and run [the shared checks](./prepare#verify). Add `DEV-002`, reject a duplicate, restore a deleted device and verify that a reader cannot edit. Keep evidence of both allowed and rejected operations and [record usage](../ai-development/usage).
