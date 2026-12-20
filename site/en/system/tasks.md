# Schedules and queues

## Check tomorrow’s schedule without running a job

1. Open **任务中心 → 定时任务 → New task**. Choose the service health check and name it Daily check.
2. Choose a daily schedule, every `1` day at `02:00` in `Asia/Shanghai`. Make sure the start time allows the next run.
3. Inspect the next five times. Change the interval to `2` and check for two-day gaps. **Cancel** without waiting for the scheduled time.

[![New task drawer with frequency, time zone and the next five runs](/images/guides/tasks-en.png)](/images/guides/tasks-en.png)

**Check your result.** If no times appear, check the start and end conditions. For a real run, save the schedule and check its execution history.

## Schedule a health check

In Task center → Scheduled tasks, use `GET /admin/task/plan/options` to list registered tasks. Start with a health check. WeCom directory sync changes organizations and employees, so review [sync scope](../integration/integrations) first.

| Goal | Schedule |
| --- | --- |
| Run at a specific instant | Once |
| Fixed rate or a delay after completion | Interval, checking the starting point |
| Each Monday or last day of the month | Calendar with time zone |
| Combine time conditions | Five or six Cron fields, checking seconds |

Use `plan/preview` to check future runs around month ends and daylight saving changes. Check the enabled state after saving.

## Investigate missed runs

Compare trigger time, result, retries and alerts in Execution history. Check Queue monitor for a backlog. If there is no record, verify time zone and schedule status. For queued work, check the worker process. Manual triggers run the task immediately.

## Developer example

Read the available job types for this tenant. This call does not start a job.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.taskPlanOptions({})
console.table(data.items)
```

[Requests and permissions](../reference/api#tasks)

## Recover a paused transfer

1. Open **Task center → Orchestration** and select **Paused**. Find your run by ID. The list is scoped to your current organization.
2. Review **Committed steps** and **Last failure**. If stock already left the source warehouse, investigate the destination failure before taking action. Avoid creating a second transfer.
3. Once the cause is resolved, click **Resume**, confirm and refresh. **Compensated** means earlier writes have been reversed. If the button is missing, check permissions and the module's recovery handler.

See [parallel transfers](../generator/codegen#parallel-transfer) for integration, recovery drills and balance checks.

## Did recovery deduct inventory twice?

Apply migration `1814906215549`. Open **Task Center → Orchestration → History** for your run in the current organization. Read from the bottom up. Look for one outbound commit, an inbound failure, a recovery request and an inbound commit. Verify the final balances. Compensation reverses committed effects. A retry attempts the operation again.

For `POST /admin/task/composition/history` send `{"id":"42"}`. Results are newest first, up to 20 events. For more, pass the last event ID as `before`. The response contains event IDs, timestamps, event kinds, actions and failure categories. Earlier runs have no backfilled events.

## Help an owner recover a run {#operations}

Open **Task center → Composition monitor**. The default view contains your runs in your current organization. **Operations** requires `task:composition:monitor` and respects tenant and role data scope. The visible page refreshes every 30 seconds except while history is open.

1. Choose **Alerts**. The count covers all alerts in scope regardless of the phase filter. It includes pauses, failures, failed compensation, recovery requests and running or compensating jobs without updates for more than five minutes.
2. Inspect history. Suppose a transfer of three units pauses after stock leaves the source. If balances are 7 and 0, do not resubmit the entire document.
3. With `task:composition:request` and an available resolver, select **Request recovery**. This adds a `requested` event and leaves the run paused. It flags the run in the monitor without replaying actions or sending external messages.
4. The owner switches to the original organization, opens **My runs** and confirms recovery with `task:composition:resume`. Refresh a stale version. The server reloads the source, verifies access and input, then continues from the checkpoint.
5. Expect balances of 7 and 3, only the receipt and closing steps added to history, and one fewer alert. If compensation starts, reconcile the reverse actions. For missing controls, check grants, active leases, terminal states and resolver registration. Never edit run state directly.
