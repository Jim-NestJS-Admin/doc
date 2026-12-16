# OAuth, SSO and grants

## Check the redirect before connecting a client

1. In a test tenant, go to **应用与授权 → OAuth应用 → New SSO application**. Name it `Guide Portal`.
2. If your test backend handles callbacks at `https://guide.example.com/callback`, enter that full URL on its own line. Substitute your real callback when integrating.
3. Compare the client’s `redirect_uri` character by character. A trailing `/` changes the URL. Close the dialog without generating a secret or saving.

[![Identity-only application with name, client authentication and redirects](/images/guides/oauth-en.png)](/images/guides/oauth-en.png)

**Check your result.** For a real integration, implement the callback route and match the client authentication method. Keep client secrets on the server.

## Add single sign-on to another application

Create an SSO application under Applications and authorization → OAuth applications. Choose identity-only access for sign-in. Register the full redirect URI including scheme, host, port and path.

1. Start authorization in a test client. Verify the application and scopes on the consent page. Complete the callback and check the identity returned to the client.
2. Keep the admin session open and start sign-in from the client again to verify session reuse. For callback failures, compare the registered redirect URI exactly and check the authorization audit.
3. Inspect the grant in Profile → My authorizations. Revoke the test grant and check that its previous access and refresh tokens no longer work.

## Access business data

Request scopes appropriate to the integration. For unattended calls, assign a service account its own organization and roles. Authentication alone does not grant business permissions. Tool calls also depend on [MCP settings](./mcp).

## Developer example

Count registered applications. Check the authorization audit for sign-in outcomes.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.oauthClientPage({
  body: { page: 1, size: 20 }
})
console.log(data.total)
```

[Requests and permissions](./api#oauth)
