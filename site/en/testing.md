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
