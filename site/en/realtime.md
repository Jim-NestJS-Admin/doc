# WebSocket updates

## Verify a connection

A platform administrator can open Platform management → Real-time communication. It starts disabled. Confirm the test environment allows platform changes.

1. After enabling it, check server and browser status. The browser obtains a connection ticket with `POST /admin/realtime/ticket`.
2. Send a test push and check the arrival time and last heartbeat. Only this tab receives the event. It creates no [inbox message](./inbox).
3. Restore the previous setting after a temporary test. When disabled, refresh and verify the connection closes and the test button is unavailable. Polling can still update messages.

## Why connections differ from user counts

`GET /admin/platform/realtime/status` reports connections for this instance. Multiple tabs and multiple servers affect the count. If the service is running but the browser is disconnected, check ticket issuance and WebSocket upgrades at the reverse proxy.

[Requests and permissions](./api#realtime)
