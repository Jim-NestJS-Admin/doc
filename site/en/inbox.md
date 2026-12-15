# Inbox and pending tasks

## Go from a notification to its request

Open Messages and integrations → My messages. Choose unread messages or task reminders, search the middle column and read the message on the right. Open the linked approval to inspect the document and history.

**Reading a notification leaves its task pending.** Use My pending tasks to act, Processed for completed reviews and My applications to track your submissions. The sidebar also links to CC items and drafts.

## Diagnose a badge

Compare `GET /admin/notify/message/unread` with the unread list. Use `read` for one notification or `read-all` for the entire inbox. If the count is zero but a task indicator remains, check the [approval workbench](./workflow). For live updates, check [WebSocket status](./realtime).

[Requests and permissions](./api#inbox)
