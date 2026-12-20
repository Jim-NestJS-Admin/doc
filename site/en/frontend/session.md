# Organization changes and live messages

## Change organizations

With access to two test organizations, start a query in A and switch to B. A late response from A must never update B. For custom pages use `onSessionReset` from `admin/src/platform/lifecycle.ts` to cancel requests and clear selections and draft drawers.

## Watch reconnection

Filter Network by `realtime`. Observe the ticket request and WSS connection. Go offline briefly and restore the connection. A temporary 503 should lead to another ticket request after backoff. A 403 or 429 should avoid rapid retries. Sign out and check that the old connection closes. See [two upstreams](../deployment/proxy).
