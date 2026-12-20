# OAuth, SSO and grants

## Revoke a client grant

Discover `revocation_endpoint` from `/oauth/.well-known/openid-configuration`. A public client sends a form-encoded POST with its `client_id`, the refresh token as `token` and `token_type_hint=refresh_token`. Confidential clients must authenticate as registered. Keep credentials out of URLs and logs.

This endpoint expects an opaque refresh token for this flow. A structured access JWT alone is unsupported. Users without a refresh token can revoke the grant in their profile. Verify the previous access token is rejected at `/mcp` and refresh fails. A successful revocation response alone cannot prove the grant existed.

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
3. Inspect the grant in Profile → My authorizations. Revoke the test grant and verify that its old access token can no longer read the identity. An identity client requesting only `openid` receives no refresh token.

### When to sign in again

Suppose a portal has finished sign-in and the user also has an admin tab open. Check these cases with a test account.

| What happens in the admin session | What the portal should do |
| --- | --- |
| Normal refresh of the admin credentials | The session and its version stay the same. The portal can continue checking identity. |
| Switching organizations changes the session version | The old access token gets a 401 from `/oauth/userinfo`. End the local session and start sign-in again. Discard any identity check from the previous organization. |
| An administrator ends this session | The next identity check fails even if the portal cookie has time left. |
| The session ends between consent and code exchange | `/oauth/token` returns 400 with `invalid_grant`. Start sign-in again with a new authorization request instead of retrying the code. |

Activity in the portal alone does not extend the admin idle timeout. Prompt the user to sign in again when the admin session expires.

## End application sessions after admin sign-out

Sign in to apps A and B through the same admin session. Use another browser session for app C. Sign out of the first admin session. The next `/oauth/userinfo` requests for A and B return 401. C can still read its identity. An organization switch that changes the session version, expiry or forced sign-out also requires a fresh login. Identity grants issued before this upgrade have no session binding and require sign-in again.

Run this check on the application server before allowing a protected request. Pass a trusted HTTPS issuer, the user's server-side access token and the `sub` from the verified ID token. On false, destroy the local session, clear its cookie and require sign-in. On a timeout or service error, block the request and offer a retry.

```ts
async function checkSession(issuer: URL, accessToken: string, expectedSub: string) {
  const response = await fetch(new URL('/oauth/userinfo', issuer), {
    headers: { Authorization: 'Bearer ' + accessToken },
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(3000)
  })
  if (response.status === 401) return false
  if (!response.ok) throw new Error('UserInfo unavailable')
  const identity = await response.json()
  return typeof expectedSub === 'string' && !!expectedSub && identity.sub === expectedSub
}
```

The check does not extend the admin idle timeout. It applies only to identity-only SSO clients. A client that checks only at login can keep its own cookie alive. For immediate notification, configure the back-channel callback below.

## Access business data

Request scopes appropriate to the integration. For unattended calls, assign a service account its own organization and roles. Authentication alone does not grant business permissions. Tool calls also depend on [MCP settings](../mcp/mcp).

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

[Requests and permissions](../reference/api#oauth)

## Sign out of every SSO application

1. Use the same tenant account on two devices to sign into identity apps A and B. Both calls to `/oauth/userinfo` should return 200.
2. Open your personal authorizations page and select **Sign out of all SSO apps**. Cancel once to check both apps remain active. Repeat and confirm. The message counts revoked grants, which may include several for one app.
3. Both apps should receive 401 at their next identity check and destroy their local sessions. Admin sessions, other tenants and business MCP grants remain active.

Send `POST /admin/oauth/grant/sign-out-apps` with a fresh Idempotency-Key. Apps relying solely on a local cookie or an offline ID token cannot sign out immediately. Follow the server-side identity check above.

## Receive back-channel logout

Replace the example key with the registered client ID in the server environment. Use a public HTTPS endpoint on the same origin as a registered redirect URI, without credentials, query or fragment. Up to 32 identity-only applications are supported.

```dotenv
OAUTH_LOGOUT_TARGETS='{"client-id":"https://app.example/sso/logout"}'
```

Accept a form POST with `logout_token`. Follow the [OIDC back-channel logout specification](https://openid.net/specs/openid-connect-backchannel-1_0.html). Verify signature, issuer, audience, time, event and unique identifier. Reject replays. Clear local sessions by issuer and sub, then return 200 or 204.

### Check delivery after sign-out

Apply migration `1814906215552`. Under **Personal center → My authorizations**, sign out of SSO apps and open **SSO delivery history**. Refresh to see your last 50 notifications, attempts and next retries. Clients without a configured target have no delivery record. Keep checking userinfo.

- Revocation and one job per configured client commit together. The first attempt follows commit. Revocation count and successful delivery count are separate.
- Check `sso.logout.failed` after failures. A worker scans every 15 seconds. Retries wait 30 seconds, two minutes and eight minutes, with four attempts total and a 60-second lease. Make logout idempotent.
- An active new identity grant supersedes the old notification. A changed target stops delivery and requires a configuration check. Failure never restores a revoked grant.

```ts
const { data } = await api.oauthLogoutDeliveries({})
const failed = data.list.filter(item => item.state === "failed")
```
