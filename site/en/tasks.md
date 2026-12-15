# Schedules and queues

## Schedule a health check

In Task center → Scheduled tasks, use `GET /admin/task/plan/options` to list registered tasks. Start with a health check. WeCom directory sync changes organizations and employees, so review [sync scope](./integrations) first.

| Goal | Schedule |
| --- | --- |
| Run at a specific instant | Once |
| Fixed rate or a delay after completion | Interval, checking the starting point |
| Each Monday or last day of the month | Calendar with time zone |
| Combine time conditions | Five or six Cron fields, checking seconds |

Use `plan/preview` to check future runs around month ends and daylight saving changes. Check the enabled state after saving.

## Investigate missed runs

Compare trigger time, result, retries and alerts in Execution history. Check Queue monitor for a backlog. If there is no record, verify time zone and schedule status. For queued work, check the worker process. Manual triggers run the task immediately.

[Requests and permissions](./api#tasks)
