# Testing and debugging

Choose tests by change. Start with pre-commit checks for daily development. Use a dedicated database for permission or quota regressions. For deployment changes verify old data and recovery with [upgrade and rollback](../deployment/rollback). Test names below are command filters.

Try a non-submitting regression check. With a test reviewer, open **表单与流程 → 审批工作台 → My pending tasks**. Open a task, inspect the node, close it and refresh. The same task should remain. For an empty tenant, first [create a request](../examples/node-forms).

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

## Check business performance and upgrade risks {#business-probe}

A fast health check says little about approval latency. Run the following command from the backend to sample login, single-row and full-page CRUD, workflow and MCP requests. This test writes data. Prepare a fresh local test database and isolated cache, disable outbound notifications and verify the test configuration first.

```powershell
$env:JIM_BUSINESS_BENCH = '1'
try {
  corepack pnpm test:e2e test/stage6-smoke.e2e-spec.ts -t T198
} finally {
  Remove-Item Env:JIM_BUSINESS_BENCH
}
```

Copy only the JSON object after `JIM_BUSINESS `. Save the reference run as `baseline.json` and the candidate run as `current.json`. Keep the machine, fixtures and request counts per group identical. Run `pnpm jim compare-business current.json baseline.json`. Share only the aggregates.

- A group fails if its P95 exceeds both 125% of the baseline and the baseline plus 5 ms. It also fails if its maximum query count rises by more than two or the number of queries taking at least 100 ms increases.
- Three extra queries for a page compared with a single row will fail even at the same latency. Look for related data loaded in loops. Run a separate load test before making capacity claims.

### Preview an upgrade

Fetch each target branch in its own repository. From the backend, run `pnpm jim upgrade-check origin/main origin/main`. The first ref targets the backend. Omit the second to skip the admin check. Git's `merge-tree --write-tree` can create Git objects while leaving branches and working files untouched.

If `valid` is false, check uncommitted edits, merge conflicts, modified or removed migration history and duplicate timestamps. Overlapping paths alone are advisory. After a pass, back up data, rehearse migrations in isolation and verify the UI. The command neither installs dependencies nor applies the upgrade.

### Measuring MCP accounting overhead

Collect samples on the same machine with equivalent data, including the first call of the month and repeated calls. Run `pnpm jim compare-business current.json baseline.json` to compare query counts, slow queries and P95 separately. The first call records one use directly. Audit inserts do not reload generated IDs. Run the full end-to-end suite to check zero quota, concurrent requests for the last call, tenant isolation, revocation and audit records. Small samples help detect regressions and cannot predict production throughput.

### Comparing paired requests {#paired-business}

Set `JIM_BUSINESS_PAIRS=1` alongside `JIM_BUSINESS_BENCH=1` for the isolated T198 command above. Clear both variables in the same cleanup block. Use a fresh test database, the same machine and the same data volume for each run. Keep the original sample and repeat the run at least twice.

The five serial groups remain available. The optional `pairs` section adds five batches of two simultaneous requests each for the CRUD page, workflow and MCP. The timer stops after both requests finish. P50, P95 and `maxBatchQueries` describe whole batches. Slow queries are counted across all batches. `compare_business` and `jim compare-business` reject mismatched modes or batch counts. A passing result covers this fixture only.

### Browser coverage

With Playwright and Chromium available, run `node test/page-matrix.browser.mjs` in admin. Set `JNA_BROWSER_CHANNEL=chrome` for an installed Chrome. The test opens built-in navigation entries in Chinese and English at 390 and 1280 pixels, with read-only and action permissions. It checks page width, panel content and table modes where supported. Run `node test/crud-layout.browser.mjs` for split panes, row recycling and live permission changes. These fixtures use synthetic records. Verify backend access and any installed business pages separately.

### MCP concurrency levels

In an isolated test database, set both `JIM_BUSINESS_BENCH=1` and `JIM_BUSINESS_LEVELS=1` for T198 and unset both afterwards. `levels` records five MCP batches at each concurrency of 1, 2, 5 and 10. The 61-second pause before the final level allows the rate window to expire and is excluded from latency. Read `p95Ms` and `maxQueries` per request, `batchP95Ms` and `maxBatchQueries` per batch. Match levels and batch counts. Any `failures` invalidate the comparison. The test also rejects cross-tenant revocation and expects ten concurrent 401 responses after the owner revokes access.

### Inspection approval {#inspection}

Generate and register the built-in `inspection.json` module in a disposable project. Use an empty dedicated `_test` database and isolated Redis with outbound notifications disabled. In server set `JIM_INSPECTION_E2E=1`, run `pnpm test:e2e test/stage6-smoke.e2e-spec.ts -t T218`, then unset the flag. The test creates synthetic tenants and users, signs in and verifies self-review prevention, denied access, rejection, revision, resubmission, approval, snapshots and session revocation.

Run `node test/panel-actions.browser.mjs` in admin with Playwright and Chrome alongside `node test/page-matrix.browser.mjs`. The first exercises controls, permissions and empty states on 15 panels. The second checks built-in layouts. Both use fixtures.

## Isolated inspection suite {#inspection-live}

Regular CI does not generate business modules. Use a disposable `jim init` export with the first inspection module generated and registered. Set both `DB_HOST` and `REDIS_HOST` to `127.0.0.1`, supply dedicated ports and credentials, and set `DB_TEST_NAME=inspection_demo_test`. Tests may clear data. Disable outbound delivery and paid services.

1. Run `pnpm test:inspection` in server. Verify one concurrent edit succeeds, approvals block deletion, duplicate deletes fail, occupied numbers roll back restoration, child batches recover and stale versions fail. Check the restricted reviewer’s list, detail, history, import template and existing MCP grant. Hide `result` on `equipment:inspection.line` and verify previous snapshots no longer expose it.
2. Export OpenAPI and regenerate admin. Without Git use `node scripts/gen-api.mjs --source-revision REVISION` and record the source revision and generated schema digest. Provide Playwright and local Chrome to admin. Set `JNA_BROWSER_CHANNEL=chrome` and `JIM_INSPECTION_BROWSER=1` in server and repeat the suite. Two isolated sessions use the real gateway and a fixture captcha. Check desktop Chinese and narrow English layouts, self-approval denial, return, editing, resubmission, approval, old snapshots, organization changes and session revocation. Remove the flags afterwards.
3. Register and build version two. **Keep the first test database and avoid schema synchronization**. After reviewing the additive migration, set `JIM_INSPECTION_UPGRADE=1` and run `node test/inspection-upgrade.mjs`. It runs a single up method directly on the test database without recording migration history. Compare old rows, null location values and original snapshots. Verify normal versioned registration separately in the disposable development database. Regenerate the client, retest and remove the environment.

Run `node test/config-history.browser.mjs` in admin to check load, leave cancellation, save, out-of-order previews, restore and session reset. Check both labels for `documents.equipment.inspection.location` after [upgrading](../reference/modules#inspection-upgrade). Keep custom translations.

## MCP traffic across rate windows

Use dedicated MySQL and Redis. Set `JIM_BUSINESS_WINDOWS=1` only for `pnpm test:e2e test/stage6-smoke.e2e-spec.ts -t T229`. Each of three windows runs 13 batches of five requests, with 61 seconds between windows. Expect 60 successes and five rate limits per window, no service failures, five denials after revocation and 180 billed calls. Record successful P95, request and batch SQL maxima, queries taking at least 100 ms and unreleased QueryRunners. Avoid the UTC month boundary. This measures local bursts only.

Skills and documentation check PRs against any branch. Only pushes and manual runs on main can upload the Pages artifact or deploy.

### Test the complete application

In a disposable export with the registered inspection module, isolate MySQL and Redis, install the browser prerequisites and regenerate the client. In server set `JIM_INSPECTION_BROWSER=1`, `JIM_INSPECTION_UI=1` and `JNA_BROWSER_CHANNEL=chrome`, then run `pnpm test:inspection`. The browser flag alone selects the component harness. Full mode enters through the login form with a challenge answer from isolated Redis. Verify desktop Chinese and narrow English, two accounts, menus, tasks, return, resubmission, approval, history deep links, organization changes and back navigation after revocation. Clear the flags and stop the test services.

To test delivery after restart, run `pnpm build` before the full browser suite. Once the suite exits, keep the same local MySQL and Redis hosts, dedicated ports, credentials and `DB_TEST_NAME`. Do not reset the fixtures. In `server`, set `JIM_INSPECTION_RECOVERY=1` and run `node test/inspection-recovery.mjs resume` followed by `node test/inspection-recovery.mjs repeat`. Each process disables schema synchronization and external delivery. Verify that the first run consumes four pending events and the second creates no duplicate receipts or messages. Clear the flag afterwards.

The suite also checks expired timer claims racing with manual approval, duplicate actions and inbox deduplication after recreating the notification worker. In an initialized disposable project, keep the temporary `BOOTSTRAP_PASSWORD`, set dedicated ports and `JIM_INSPECTION_SESSION=1`, and run `node test/inspection-state.mjs STATE` after each rebuild. Compare menus, nine permissions and routes. For a comparison across restarts run `node test/inspection-session.mjs` once. Keep it open and enter enabled, disabled, archived, archived and enabled in order, each after rebuilding and synchronizing menus in a second terminal. The parent holds the first session in memory. An expired session only demonstrates rejection. Repeat the comparison with a fresh login if it expires.

In an isolated test database set `JIM_BUSINESS_BOUNDARY=1` temporarily and run `pnpm test:e2e test/stage6-smoke.e2e-spec.ts -t T236 --disableConsoleIntercept`. Only the authorized metering callback uses a controlled date. Verify the last available call, retries, two UTC months, tenant isolation and denial after revocation. Record in-flight requests separately. The two metering batches do not measure production capacity.

### Concurrent delivery and authorization

Build the local export and run the full bilingual inspection suite. Keep the dedicated database, Redis and `JIM_INSPECTION_RECOVERY=1`. For interruption testing run `node test/inspection-recovery.mjs race` followed by `node test/inspection-recovery.mjs repeat`. Use race in place of the first resume. Regenerate fixtures if already consumed. A child exits after the inbox insert but before commit. Another exits after the delivery lease commits. Verify rollback, tenant isolation, expired lease takeover, two claims and one local delivery. The test double sends nothing externally. Clear the flags and stop the disposable services.

Read the T243 output from the inspection suite. After an organization switch, the existing PKCE grant retains its original organization and obeys current field permissions. Only the billing month is controlled. Token time stays real. Race for the final allowance in each month and verify retries, removal of resource permissions and revocation of MCP access against usage, SQL counts and released query runners. Run `node test/upgrade.browser.mjs` in admin with Playwright configured to test the report and stale responses.

### Local regression groups

In server, run `pnpm test:local` to list the plan or select groups with `pnpm test:local regular business`. The summary lists executions, failures and skip reasons. A failed or unavailable selected group exits nonzero and stops later groups. Tests write data. Use dedicated MySQL and Redis instances with both hosts set to `127.0.0.1`, explicit ports, process-only credentials and distinct `DB_NAME` and `DB_TEST_NAME`. The latter must end in `_test`.

- `regular` runs ordinary E2E with five optional tests skipped. `business` runs T198, T229 and T236 separately, including real rate-limit windows.
- `inspection` requires a disposable export with the generated inspection module registered and built, a synchronized API client, Playwright and a test database starting with `inspection`. It runs T218 and T226 with bilingual UI and process recovery. The PKCE flow previews a submission, requests confirmation, requires the owner to confirm in the original organization and checks status. Retry with the same requestId. Check roles, version and grant at confirmation. Confirmation and owner revocation lock the same grant row. A committed workflow remains in place.
- `browser` runs the admin browser scripts in sequence. Each script closes its own server. Shut down the dedicated database and Redis and remove temporary credentials afterwards. The runner discards raw logs.

An expired reservation can be reclaimed before sending. Only receivers that explicitly support idempotency can retry an uncertain send with the same delivery key. Other channels, including the current WeCom adapter, pause retries and show `review`. Check recipient, channel and time against receipts before considering a manual resend. Late replies cannot replace a newer result.

Submission rechecks the client, grant, user, organization membership and roles in the write transaction. Confirm that earlier revocation blocks submission and later revocation cannot cause a second workflow on retry. Sync menus, then grant `notify:message:review` only where needed. Review also requires access to the recipient's own message details. Distinguish `unsent`, `rejected` and unknown outcomes (`review`). Verify receipts before confirming delivery, requesting another attempt or stopping delivery. Changes require a matching version and record the reason and actor. Retries recheck the task and recipient access. Loss of deduplication support pauses automatic retries.

Read each entry in `results` for its `unit`, `passed`, `skipped`, `errors`, `elapsedMs` and `reason`. Top-level passed counts successful steps. Browser and recovery steps count scripts. Vitest counts selected tests. Investigate `unmatched` filters and distinguish `skipped` steps caused by selection, missing prerequisites or skipped tests. Stop on timeout or failure. Override the default 600000 ms per step with `JIM_LOCAL_TIMEOUT_MS`. Retain only the summary. Keep raw logs private.

### Live menu checks

Use sibling server and admin checkouts with a disposable empty database, dedicated Redis and synthetic accounts. In server run `pnpm bootstrap:local` with `DB_HOST=127.0.0.1`, `DB_NAME=jim_admin_local` and `DB_SYNCHRONIZE=false`. Start the isolated API with `http://127.0.0.1:18859` as an allowed origin. Set `VITE_ADMIN_PROXY_TARGET` to this local API in admin and run `pnpm exec vite --host 127.0.0.1 --port 18859 --strictPort`. Verify port ownership and ensure both `/admin` and `/admin/realtime/ws` reach the same process.

The admin test process needs the same local database variables, `REDIS_HOST=127.0.0.1`, explicit `REDIS_PORT`, a dedicated `REDIS_KEY_PREFIX`, optional `REDIS_PASSWORD`, and temporary `BOOTSTRAP_USERNAME` and `BOOTSTRAP_PASSWORD`. Supply Playwright externally. Use `JNA_BROWSER_CHANNEL=chrome` for system Chrome. Set `JIM_LIVE_MENU=1` only for the test and run `node test/live-menu.mjs`. It reads each new challenge from isolated Redis and submits the login form. The pristine default, platform and demo seed accounts should have 44, 49 and 6 pages respectively. Review any seed changes before updating those counts.

The check visits each route on a Chinese desktop and a narrow English viewport. It checks for redirects, HTTP and JavaScript errors, empty content, document overflow, organization headings and column labels, and unexpected AI usage calls. Counts include hidden pages and repeat routes across accounts and languages. Test writes, imports, exports, approvals and access revocation separately. Stop all test services and discard temporary credentials afterwards.

## Business acceptance checks

Use a disposable supplier template. Leave the name blank on the first data row and enter the same name on the next two rows. Expect three data rows and two errors. Check rows 2 and 4 in the downloaded report. One row can have several errors. Once validation passes, check the number of records to create. A group of detail lines creates one document. Interrupt a test import, resume the failed job from history and verify that earlier successes appear only once.

Compare `valid`, `enabled`, `previewCounts` and `recovery` in `pnpm jim import-plan spec.json` and the development MCP tool `inspect_import` for the same specification. These checks only inspect the specification. When validation fails, the preview counts non-empty data rows and individual errors separately. On success it counts records to create. Check history and progress before retrying the original job in the `failed` state. Read the final status and records back.

Use synthetic accounts and a local receiver in an isolated environment. Repeat an applicant reminder within an hour and check for one reminder and an unchanged task count. Exercise retry and stop on separate deliveries with unknown outcomes. Check duplicates, stale versions and completed tasks. After role or OAuth revocation, retry with the original session or token and verify the write count.

## Single process and multiple instances

Build the server once with `pnpm build`. Set the environment for each process, run `pnpm jim runtime` to inspect it, then run `pnpm start:prod`.

| APP_ROLE | HTTP and WebSocket | Queue consumers, timers and scans |
| --- | --- | --- |
| `all` (default) | On | On |
| `api` | On | Off |
| `worker` | No listening port | On |

Existing single-process installations need no change. For separate roles, start a worker and two APIs on different ports. Share MySQL, the Redis database and key prefix, signing keys, encryption settings and the public OAuth issuer. Forward HTTP and WebSocket upgrades through the same origin. Keep workers out of HTTP probes. Monitor queue age, task results and receipts separately.

For split roles, set `SHARED_FILE_ROOT` on each node to an existing private, writable mount of the same volume. Use an absolute path without symlinks and avoid the filesystem root. The single-process default remains `deploy/data/files`. Back up and copy existing objects with their relative keys intact before switching. Tenant cloud storage settings still apply. Local history and fallback storage must remain accessible. Upload on A, download on B and compare bytes to verify sharing.

The CLI and development MCP tool `inspect_runtime` inspect local configuration only. Process variables override the project `.env`. The result reports `valid`, `role`, `http`, `background`, `storage` and `issues` without paths or secrets. A successful check still reports `runtimeVerified: false`.

Run migrations separately. API and worker startup do not execute migrations. The isolated local command `pnpm migration:local` takes a database-specific session lock. Check migration history after contention or partial DDL before retrying. To roll back, drain requests and jobs, keep the same data sources and mount, start one `all` process and check login, files and tasks.

### Isolated acceptance

Use disposable local services and random credentials. Assign a different `DB_TEST_NAME` to each E2E suite. Redis test prefixes include the database name. Serialize suites sharing a test database or fixed browser port.

1. Bootstrap a disposable `jim_admin_local` in development mode. Retain the temporary bootstrap credentials for this run. Set both database and Redis hosts to `127.0.0.1` and choose non-default ports. Pass `JIM_CLUSTER_TEST=1`, a unique `REDIS_KEY_PREFIX=cluster-local1:` and an existing private `SHARED_FILE_ROOT` to the test process only. Stop other consumers of this database first.
2. After building, run `node test/runtime-cluster.mjs` in server. It enables realtime delivery, creates synthetic files and health tasks and samples 40 requests per topology. It checks tickets, logout, files, duplicate tasks, node loss and a short Redis outage. Discard the environment and credentials when finished.
3. For a separate browser run, tag local proxy responses with `X-Jim-Test-Node: a` or `b`. Follow the live menu instructions in admin and pass `JIM_LIVE_NODES=2` to `node test/live-menu.mjs` to require both nodes for every tenant and width. Keep this marker out of production.

### Draining and worker observations

Keep `APP_ROLE=all` for a single process. To detect an incorrect mount at startup, optionally set `SHARED_VOLUME_ID` and provision a regular `.jim-volume` file at the root of the private volume with that exact identifier. Use 8–80 letters, digits, underscores or hyphens. Keep secrets out of this file. Missing markers, symlinks and mismatched IDs prevent startup. Validate actual sharing separately by uploading on one host and verifying bytes and permissions on another.

Before a rolling update, check migration compatibility, session keys, queue payloads and storage paths. Remove the node from the proxy, then send SIGTERM. The HTTP entry point rejects new requests with 503, stops accepting new realtime connections and allows up to 30 seconds for active HTTP requests before Nest shutdown. Allow additional time for active jobs to finish. Restore traffic only after `/health` succeeds. If the previous release cannot read the new data, stop mixed operation and rehearse snapshot recovery in isolation.

Run `pnpm jim runtime --live` or, outside offline mode, pass `{"live":true}` to the development MCP tool `inspect_runtime`. Both read aggregate counters from loopback Redis only. Neither takes a target address. The default check remains offline. Workers sample every 5 seconds with a 20-second expiry.

| worker.state | Interpretation |
| --- | --- |
| recent | At least one worker recently sampled the queue. waiting and active count jobs. oldestMs measures time since creation of the first waiting job. failures counts recorded processing failures for the Redis prefix, including failed attempts before a retry |
| missing | Redis responded without a heartbeat. Check the prefix, startup time and consumers |
| unknown | Invalid configuration, a non-loopback host, unavailable Redis or an invalid sample. Queue depth is unknown |

Check business rows, outbox entries and receipts separately. A heartbeat cannot attest to every worker or to pending rows outside the queue. Leave uncertain external deliveries for manual reconciliation.

### Recovery exercises

Use the isolated setup above and run the commands in server. Build once and keep dist unchanged during each exercise. Give each Compose project separate ports and volumes. Use a full sample project including supplier for these checks. For menu tests, enable development code generation before the first bootstrap. Preserve existing tenant permissions.

| Command | What to verify |
| --- | --- |
| `node test/runtime-cluster.mjs browser` | Set `JIM_LIVE_MENU=1`, `CODEGEN_ENABLED=true`, both generation roots and optionally an exclusive `JIM_LIVE_PORT`. Install admin dependencies and provide Playwright and Chrome. Two APIs, two workers and a loopback Vite proxy exercise both languages, widths and API nodes |
| `node test/runtime-cluster.mjs recover` | Run the default cluster script first to enable realtime. Kill the importing worker before writing, after the first row commits and before queue acknowledgement. Verify takeover, cursor, row count, heartbeat expiry, recovery and WebSocket authentication |
| `node test/runtime-cluster.mjs upgrade` | Place the trusted previous dist, package.json and test/runtime-node.mjs in node_modules/.jim-previous with the same layout. Use only for compatible dependencies and data. Check mixed versions, single-process fallback and queued imports |
| `node test/runtime-cluster.mjs outage` | Interrupt connections from both APIs and the worker to each shared dependency. Restore them and verify business records |
| `node test/runtime-cluster.mjs handover` | Only for disposable loopback replicas with matching test credentials. Set `JIM_NEXT_DB_PORT` and `JIM_NEXT_REDIS_PORT`. At READY_FOR_HANDOVER check replication positions, fence the old primaries and promote the test replicas. Enter PROMOTED within 180 seconds. The script verifies the application side only |
| `node test/runtime-cluster.mjs load` | Use an isolated full-template snapshot including supplier. Set both DB_NAME and DB_USER to the same disposable name such as jimload123_test, grant access only to that database, and use REDIS_KEY_PREFIX=cluster-jimload123: with a dedicated Redis and private file root. The load command rejects the development database. Three rounds of 1800 seconds per mode by default. Adjust `JIM_SAMPLE_ROUNDS` and `JIM_SAMPLE_SECONDS` for shorter runs. Keep the test access token valid throughout each round and allow about 1200 requests per minute in the isolated environment. The ms array holds P50, P95 and P99. Requests are paced. Compare under equal load and include workers in resource totals |

After building, set `JIM_RECOVERY_E2E=1` for `pnpm test:e2e` to exercise concurrent approval claims across processes. With the generated inspection module, run the inspection group under the same flag for timer contention. Stop the dedicated services and clean up temporary credentials, old builds and disposable data after testing.
