# Command reference

## Start in the backend

After installing dependencies, build the local tools and inspect the current workspace.

```bash
pnpm build
pnpm jim doctor
pnpm jim modules "member,supplier"
pnpm jim discover
pnpm jim sync
pnpm jim deployment
```

|Command|Read|Next step|
|---|---|---|
|`doctor`|Environment and bootstrap checks|Resolve missing inputs before live checks|
|`doctor --live`|Local MySQL, Redis and registered migrations|Confirm development mode and loopback addresses first|
|`plugin --help`|Create, check, build, keygen and sign|[Build a signed plugin](../modules/plugin-development)|
|`module --help`|Deploy a CRUD module|[Run the order worker](../modules/order-service)|
|`service --help`|Deploy a calculation|[Check a parcel weight](../modules/service)|
|`modules`|Dependency order and additions|[Create a copy](./create)|
|`discover` and `sync`|Detected modules and proposed edits|Review the digest before `--apply`|
|`deployment`|`issues`, `panel` and `runtimeVerified`|Run [host checks](../deployment/panel)|

## Interpret migration checks

`pnpm jim doctor --live` runs read-only checks against the local development database. If the `migrations` table is missing, confirm the database name and connection first. Run `pnpm bootstrap:local` only after confirming this is a new, empty local database. If data already exists, stop and check the migration history and backups.

Rebuild after changing the registry. For a missing create or update migration, compare `src/installed.ts`, the migration files and the execution history in the target database. Once you have verified the target and backup, run `pnpm bootstrap:local --migrate-only` locally and repeat the check. Never insert or delete migration records manually.

## Interpret deployment results

Even with `valid` set to true, `imageIdentityVerified` and `recoveryReconciled` stay false. [Check image IDs](../deployment/panel) on the host and [reconcile writes](../deployment/rollback) in a restored copy. Development MCP reports the same fields.

`panel` may be empty for a non-panel deployment. Static inspection cannot verify Docker volume ownership or migration completion. Development MCP exposes the same logic as `inspect_deployment`. Keep development generation, bootstrap and live probes off production hosts.

## All commands

Run in `server` with the `pnpm jim` prefix. Check `pnpm jim --help` for the installed version. Prepare input files before trying examples.

|Stage|Commands and inputs|Purpose|
|---|---|---|
|Find guidance|`docs approval`, `read approval --lang en`|Search, then read by topic and offset|
|Create|`modules member`, `init ../lab --modules member --setup`|Inspect automatic CMS inclusion and export|
|Select|`profile "member,supplier"`, `discover`|Check built-ins and project modules|
|Design|`plan device.json`, `audit device.json`, `import-plan device.json`|Review fields, grants and import limits|
|Install|`install device.json`, `sync`|Preview installation and registration separately|
|Upgrade|`upgrade before.json after.json`, `upgrade-check <server-ref> <admin-ref>`|Compare specs and repository revisions|
|Approvals|`workflow`, `workflow-check flow.json`|Review integration and one workflow|
|Orchestration|`compose plan.json`, `pipeline plan.json`|Review actions, policies and permissions|
|Changes|`impact server/src/scripts/jim.ts`, `review`|Inspect affected files and findings|
|Delivery|`delivery`, `rollback <HEAD-sha>`|Preview source changes. Recover databases separately|
|Environment|`doctor`, `readiness`, `runtime`|Check project, release readiness and runtime settings|
|Verification|`verify`, `benchmark 3000`, `compare-business current.json baseline.json`|Use local development services. Record samples and failures|
|Deployment|`deployment`, `release-check .env.production`|Inspect inputs before live recovery drills|
|Recovery|`reconcile manifest.json`|Compare [redacted inventories](../deployment/rollback). Only `match` exits successfully. Differences and missing evidence return a nonzero exit code.|

Where supported, `--check` provides an exit status for automation. `--live` contacts real dependencies. Review a matching preview before applying changes with `--apply`.

## Plan a priced approval

In server, run `pnpm jim plan .agents/skills/jim-approval/references/receiving.json`. Inspect `document.pricing` for the total limit, price source and checks. Column precision also limits the unit price. Pricing covers amounts only. The optional exercise handles posting separately. Continue with the [purchase exercise](../examples/orders#receiving).
