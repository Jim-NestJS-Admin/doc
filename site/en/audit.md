# Logs and diagnostics

## Trace a failed request

1. For a sign-in failure, open Audit logs → Login logs. Filter by account, time and result. Inspect the event and reason.
2. For a failed action after login, open Operation logs. Narrow by action or resource and compare actor, time and outcome. Look up operation IDs and permissions in the [API reference](./api).
3. If only one organization is affected, check the current organization, data scope and [field permissions](./access). If no request reached the server, inspect the browser network panel and proxy first.

## Specialized records

Use the [authorization audit](./oauth) for grants, [MCP call audit](./mcp) for external tools and [execution history](./tasks) for background jobs. Limit exports to the relevant records and remove personal data, tokens and sensitive request fields before sharing.

[Requests and permissions](./api#audit)
