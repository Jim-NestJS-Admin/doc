# Inbox and pending tasks

**Try it** · [Tutorial: multi-form approvals](../examples/node-forms) walks through a purchase request from submission to final review.

## Go from a notification to its request

Open Messages and integrations → My messages. Choose unread messages or task reminders, search the middle column and read the message on the right. Open the linked approval to inspect the document and history.

**Reading a notification leaves its task pending.** Use My pending tasks to act, Processed for completed reviews and My applications to track your submissions. The sidebar also links to CC items and drafts.

Choose My pending tasks and select 仓库登记 in the middle. Check the request and fields on the right. Close the detail to leave the task pending.

[![Warehouse task with request details and form](/images/guides/inbox-en.png)](/images/guides/inbox-en.png)

## Open an editable task from the list

On a narrow screen, use the category selector above the list. Choose your pending tasks and open an item. Check **Complete this step** against the original request below.

![A warehouse task with an editable location and the original request](/images/workflow/fill-en.png)

For a custom inbox, send this filter to `POST /admin/workflow/task/page`. Pass the row's `instanceId` and `id` as `id` and `taskId` respectively to `POST /admin/workflow/instance/document`. A notification ID cannot identify a task.

```json
{ "page": 1, "size": 20, "eq": { "kind": "approve", "status": "pending" } }
```

## Diagnose a badge

Compare `GET /admin/notify/message/unread` with the unread list. Use `read` for one notification or `read-all` for the entire inbox. If the count is zero but a task indicator remains, check the [approval workbench](../workflow/workflow). For live updates, check [WebSocket status](../integration/realtime).

## Developer example

This counts unread messages only. Zero unread messages can coexist with pending tasks.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.notifyMessageUnread({})
console.log(data.count)
```

[Requests and permissions](../reference/api#inbox)
