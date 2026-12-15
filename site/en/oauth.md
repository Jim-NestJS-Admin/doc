# OAuth, SSO and grants

## Add single sign-on to another application

Create an SSO application under Applications and authorization → OAuth applications. Choose identity-only access for sign-in. Register the full redirect URI including scheme, host, port and path.

1. Start authorization in a test client. Verify the application and scopes on the consent page. Complete the callback and check the identity returned to the client.
2. Keep the admin session open and start sign-in from the client again to verify session reuse. For callback failures, compare the registered redirect URI exactly and check the authorization audit.
3. Inspect the grant in Profile → My authorizations. Revoke the test grant and check that its previous access and refresh tokens no longer work.

## Access business data

Request scopes appropriate to the integration. For unattended calls, assign a service account its own organization and roles. Authentication alone does not grant business permissions. Tool calls also depend on [MCP settings](./mcp).

[Requests and permissions](./api#oauth)
