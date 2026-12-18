# Testing and debugging

Try a non-submitting regression check. With a test reviewer, open **表单与流程 → 审批工作台 → My pending tasks**. Open a task, inspect the node, close it and refresh. The same task should remain. For an empty tenant, first [create a request](./node-forms).

[![Three pending tasks in the approval workbench](/images/guides/workbench-en.png)](/images/guides/workbench-en.png)

## Before a commit

Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm format:check` and `pnpm build` in each repository. Fix the first failure and repeat the affected checks.

| Repository | Additional command | Purpose |
| --- | --- | --- |
| admin | `pnpm gen:api:check` | Compare the API snapshot and client |
| admin | `pnpm gen:crud-schema:check` | Verify CRUD metadata |
| admin | `pnpm smoke:production` | Check the production preview after building |
| server | `pnpm test:e2e` | Exercise endpoints, permissions and transactions in isolation |

::: warning Isolate test data
Backend end-to-end tests create and clean test records. Set a dedicated `DB_TEST_NAME` and inspect the guards in `vitest.config.e2e.ts`. Keep both daily development and production databases out of test runs.
:::

## Verify workflow upgrades and runtime monitoring

Run these commands from `server` after checking the dedicated MySQL test database and Redis test prefix. Run them in sequence because they share a database.

```bash
pnpm test:e2e stage6-smoke -t "T89|T95"
pnpm test:e2e tenant-management -t "T98"
```

| Check | What a passing test confirms |
| --- | --- |
| Existing approvals | An undeleted timer supplies a deadline only for a pending, undeleted task in the same tenant. Attendance records, pending attendance events and delegation records prevent rollback of their respective migrations. |
| Reminders and delegation | A late timer callback cannot send another reminder after completion. A new task stays with the original reviewer if the delegate is disabled, loses access to the original organization or the delegation has yet to start. |
| Runtime monitoring | Platform accounts see the monitor under platform management. Business tenants have no menu or plan entry and receive HTTP 403 from the endpoint. |

The first command rehearses migrations on uniquely named tables in the test database. Your development database stays unchanged. If the checks pass but the entry is missing, check that the platform menus were synchronized and sign in again with a platform account.

## Check mobile and split tables

Run this command from `admin`. Node must be able to load Playwright with Chromium installed. To use an installed copy of Edge, set `JNA_BROWSER_CHANNEL=msedge`. The test starts a local server on port 18857, renders real CRUD components with synthetic records and blocks access to backend endpoints.

```sh
node test/crud-layout.browser.mjs
```

Look for four `PASS` lines, covering standard and virtual tables in Chinese and English. The test checks a 390-pixel viewport, then widens the left pane in a 1040-pixel window until the table uses its compact layout. It also scrolls to the last row, cancels a deletion and simulates permission changes and list refreshes. Run the server tests separately to verify authorization and data isolation.

## Diagnose a failure

- **401**. Check the session. For CMS delivery, verify the server-side key, site code and locale.
- **403**. Check the operator, tenant plan and action permission. Refresh the session if grants changed.
- **Conflicting update**. Reload the record and compare versions. Avoid silently replaying a stale approval decision.
- **Local success but CI failure**. Check Node and pnpm versions, install from the lockfile and regenerate the contract on the same branch.

## Try it in a terminal

Run in `admin` to check types and execute frontend tests. Then use the full checklist below.

```bash
pnpm typecheck
pnpm test
```

## Include a local regression check before release

Build server first. Capture the stable build with the first command, then the candidate on the same machine with the same configuration and load. Use an authorized isolated port and allow for rate limits. Save raw JSON without package manager banners.

```sh
node dist/scripts/jim.js benchmark 3000 > baseline.json
node dist/scripts/jim.js benchmark 3000 > current.json
pnpm jim release-check .env.production --compare baseline.json current.json
```

Each run warms up once, then sends 200 requests to /health at concurrency 8. Failed requests, incompatible loads or invalid files block comparison. A candidate P95 above `max(baseline × 1.25, baseline + 5 ms)` triggers `benchmark.regression`. With a 12 ms baseline, 17 ms passes and 18 ms fails. Use `pnpm jim benchmark 3000 --baseline baseline.json` for a live comparison. The release check also validates production settings, both builds and the API contract. It does not deploy. Measure business endpoints separately.
