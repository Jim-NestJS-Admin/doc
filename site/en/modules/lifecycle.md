# Module lifecycle

A manifest and static registration connect a business module to the application. Rebuild and restart after a change. The server does not load arbitrary code at runtime.

## Choose the right entry point

```bash
pnpm jim modules member
pnpm jim profile "cms,member,file"
pnpm jim discover
pnpm jim sync
```

Use `profile` for built-in modules and inspect the change to `server/src/examples.ts`. For custom modules, locate `*.jim.json` with `discover`. Preview registration, menus, dictionaries, permissions and migrations with `sync`. Review database execution and role grants separately.

## Rehearse deactivation

Suppose the discovered key is `facility/inspection`. Substitute the actual key.

```bash
pnpm jim sync --module facility/inspection --state disabled
```

1. Inspect dependents. Stop on missing required dependencies or cycles. Optional dependencies require an explicit fallback.
2. Apply the reviewed fingerprint, rebuild, then check that history stays readable and dependent actions are unavailable.
3. Preview recovery with `enabled` and review grants again. Back up before archiving. Archival does not erase business data.

[Generate and upgrade](../generator/codegen) · [Recover orchestration](../composition/recovery)
