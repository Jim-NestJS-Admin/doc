# MCP tools and approvals

## Set up read-only access

1. Verify MCP is available in this deployment and enable it for the tenant in MCP settings. The role needs MCP admission and read access to the target resource.
2. Restrict [application scopes](./oauth) and check the disabled resources. Query one page of test records and compare its rows and fields with those available to the same identity in Admin.
3. For a missing tool, check deployment, tenant switch, scopes, role and disabled resources. Match the request time in the MCP call audit.

## Review pending operations

Open Pending operations to inspect the application, acting identity, target and arguments. Confirmation can execute a write immediately. Stay in the details view for read-only diagnosis.

Built-in high-risk actions require confirmation. Tenants can add permissions to that list. Service-account exemptions are scoped to the application, account, organization and permission. They only affect the confirmation step and confer no additional business rights.

[Requests and permissions](./api#mcp)
