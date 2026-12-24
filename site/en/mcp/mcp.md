# Run your first business query with MCP

MCP (Model Context Protocol) lets an external Agent call tools provided by the backend. In this read-only walkthrough, **fetch up to five system parameters that the current user can read**. You will discover a resource, inspect its fields, parse a page and verify the call.

::: tip Choose the right endpoint
Connect to the server at `/mcp` for tenant data. For previewing or generating module code in your editor, use the [local code generator](../generator/codegen). These services have separate tool lists.
:::

## 1. Prepare a read-only connection

Use an isolated test tenant with non-sensitive sample values. Open **System settings → System parameters** in the admin and note a visible test key for comparison.

| Where | What to check |
| --- | --- |
| [Server environment](../deployment/runtime) | Configure the OAuth issuer and keys. Set both `OAUTH_ENABLED` and `MCP_ENABLED` to `true`. Check the allowed origins for browser clients |
| Business tenant → MCP → MCP settings | Enable tenant access and check that neither `system` nor `system.parameter` is blocked. A platform identity cannot act as the business tenant |
| [Role permissions](../permission/access) | The user has `mcp:use` and `system:parameter:page` in the current organization |
| [OAuth client](../oauth/oauth) | Register the actual callback URL. Allow and grant `system:read`. This scope covers system reads, subject to the user's role |

Choose Streamable HTTP in the MCP client, connect to the advertised `resource` and complete OAuth sign-in and consent. For an issuer of `https://api.example.com/oauth`, connect to `https://api.example.com/mcp`. Replace the example host with your backend.

```bash
curl -sS https://api.example.com/.well-known/oauth-protected-resource/mcp
```

Check `resource` and `authorization_servers`. This only verifies discovery. Tool calls need an OAuth access token for that resource. An admin login token will fail.

In **MCP → MCP设置**, check the tenant switch. The example shows it off. Ask the administrator before enabling access.

[![Tenant MCP switch and permissions](/images/guides/mcp-en.png)](/images/guides/mcp-en.png)

### Start and verify the connection

1. Restart the Jim backend after changing its environment. The running backend hosts `jim-business` at `/mcp`. No local code generator process is needed.
2. Add a remote server named `jim-business` in a client supporting Streamable HTTP and your registered OAuth flow. Set the URL to the discovered `resource`, use the assigned client ID and request `system:read`. Match the full callback address. If the client requires automatic registration, verify issuer support first.
3. Complete consent with the test user. Call `tools/list` and check for `list_resources`. Then verify the actual resource, the authorized action and the audit record. After revocation, retrying with the same grant must fail.

## 2. Discover what the current identity can do

Try asking the Agent “Read up to five system parameters from the first page. Return only visible key names. Omit values and make no changes.”

For debugging, each JSON block below is the **params** object for `tools/call` on an initialized connection. If your tool inspector already selected a tool, paste only the contents of `arguments`.

**Discover resources.** Check that `resources` contains `system.parameter`. Call the tool named `list_resources`. The protocol's `resources/list` can be empty.

```json
{
  "name": "list_resources",
  "arguments": {}
}
```

**Inspect the schema.** Find `page` in `actions` and review its `permission` and `inputSchema`. When the page schema is available, `fields` excludes hidden fields. You can also read `jim-admin://schema/system.parameter` with `resources/read`.

```json
{
  "name": "describe_resource",
  "arguments": {
    "resource": "system.parameter"
  }
}
```

## 3. Fetch the first page

```json
{
  "name": "query",
  "arguments": {
    "resource": "system.parameter",
    "input": {
      "page": 1,
      "size": 5
    }
  }
}
```

On success, `result.content[0].text` contains a JSON string. Pass the JSON-RPC response's `result` to this function. If your SDK already returns the tool result, pass it directly.

```ts
type ToolResult = {
  isError?: boolean
  content: { type: string, text?: string }[]
}

function readPage(result: ToolResult): unknown[] {
  const text = result.content[0]?.text
  if (result.isError || !text) throw new Error(text || 'MCP query failed')
  const page = JSON.parse(text)
  if (!Array.isArray(page?.list)) throw new Error('Expected a CRUD page')
  return page.list
}
```

An empty `list` means the query matched no visible records. Compare the keys with the admin list under the same tenant, organization and account. In **MCP → Call audit**, look up the `page` action on `system.parameter` by time.

## Troubleshooting

| Symptom | Check first |
| --- | --- |
| Discovery returns 404 | Backend host, proxy path and `MCP_ENABLED` |
| Connection returns 401 | Check the OAuth token's target `/mcp` URL and whether the grant was revoked |
| `query` exists but the resource is missing | Check tenant, blocked resources, role and granted scopes. Tool discovery only lists server capabilities |
| `isError` is true | Read the text and audit record, then compare the arguments with `inputSchema`. Handle errors separately from empty lists |

## When a write needs confirmation

High-risk actions initiated by a person go to **MCP → Pending operations**. Review the application, identity, target and arguments before deciding. A client link only opens the confirmation page. If you have an `operationId`, use `operation_status` to check progress. A service account exemption affects only confirmation for the specified client, organization and permission. It grants no extra business access.

Next: [Expose a CRUD resource to MCP](../mcp/mcp-development) · [MCP admin API](../reference/api#mcp)

## Developer example

An administrator can check deployment and tenant enablement separately. If both are true, continue with role and client grants.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.mcpConfiguration({})
console.log(data.deployed, data.enabled)
```
