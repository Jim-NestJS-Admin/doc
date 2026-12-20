# Logs and diagnostics

## Did my sign-in succeed?

1. Note the test username and time. In **日志审计 → 登录日志**, choose the success result, enter your username and click **Search**.
2. Find the `login` event near that time. Open **Details** and check the account, result and reason. Successful events may have a dash for the reason.
3. Close details and filter for failures. If none appear, clear the filters and find the successful entry again.

[![Login log with event, account, result, reason, time and details](/images/guides/audit-en.png)](/images/guides/audit-en.png)

**Check your result.** An empty result and a red request error need different checks. Clear advanced filters on error. For edits to settings or content, use the operation log.

## Trace a failed request

1. For a sign-in failure, open Audit logs → Login logs. Filter by account, time and result. Inspect the event and reason.
2. For a failed action after login, open Operation logs. Narrow by action or resource and compare actor, time and outcome. Look up operation IDs and permissions in the [API reference](../reference/api).
3. If only one organization is affected, check the current organization, data scope and [field permissions](../permission/access). If no request reached the server, inspect the browser network panel and proxy first.

## Specialized records

Use the [authorization audit](../oauth/oauth) for grants, [MCP call audit](../mcp/mcp) for external tools and [execution history](../system/tasks) for background jobs. Limit exports to the relevant records and remove personal data, tokens and sensitive request fields before sharing.

## Developer example

Read an unfiltered page and compare the total after clearing filters. No failed login is needed.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.systemLoginLogPage({
  body: { page: 1, size: 20 }
})
console.log(data.total)
console.table(data.list.map(({ event, success }) => ({ event, success })))
```

[Requests and permissions](../reference/api#audit)
