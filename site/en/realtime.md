# WebSocket updates

## Recognize a normal offline state

1. Sign in as a platform admin and open **平台管理 → 实时通信**. This setting affects every tenant. You can inspect it without saving.
2. Compare the server, this browser and the connection count. An offline server, zero connections and a disabled test button are consistent.
3. If live updates are needed, record the switch and the selected events first. Use the procedure below only in an approved test environment.

[![Connection state and test button with real-time updates off](/images/guides/realtime-en.png)](/images/guides/realtime-en.png)

**Check your result.** Badges can still change while offline because the client polls. Use browser state and heartbeat to verify a live connection.

## Verify a connection

A platform administrator can open Platform management → Real-time communication. It starts disabled. Confirm the test environment allows platform changes.

1. After enabling it, check server and browser status. The browser obtains a connection ticket with `POST /admin/realtime/ticket`.
2. Send a test push and check the arrival time and last heartbeat. Only this tab receives the event. It creates no [inbox message](./inbox).
3. Restore the previous setting after a temporary test. When disabled, refresh and verify the connection closes and the test button is unavailable. Polling can still update messages.

## Why connections differ from user counts

`GET /admin/platform/realtime/status` reports connections for this instance. Multiple tabs and multiple servers affect the count. If the service is running but the browser is disconnected, check ticket issuance and WebSocket upgrades at the reverse proxy.

## Developer example

Read the current instance’s status and connection count without toggling the switch or sending a message.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.platformRealtimeStatus({})
console.log(data.running, data.connections)
```

[Requests and permissions](./api#realtime)
