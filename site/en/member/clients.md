# Web and app clients

A member can use a website and an app at the same time. Keep their sessions separate.

## Connection sequence

1. Set up a test site and locale with the [site guide](../cms/sites). Enable both CMS and members.
2. Look up sign-in, refresh and logout under `/web/member` and `/app/member` in the [member reference](../reference/api#members). Use each contract and keep admin tokens separate.
3. Sign in on both clients. Sign out of the app and reload the website profile. It should still work. Revoke the relevant device and verify its former refresh credential fails.

Check site identity and allowed origins on cross-site failures. SMS and physical device tests need separate setup and approval. See [members](../member/members).

## WeChat sign-in and the Official Account sandbox {#wechat}

**Already have an Official Account test account?** Go to [Receive callbacks](#official-account). Website QR sign-in needs a website application on WeChat Open Platform. Mini programs use their own registration. Keep the credentials separate. For staff sign-in, see [WeCom QR sign-in](../integration/wecom-login).

### Run both checks locally

Run this in `server` with dependencies installed. Both suites use local HTTP and simulated data. They need no WeChat account, domain, database or SMS delivery.

```bash
pnpm exec vitest run src/modules/member/service/wechat-login.spec.ts src/modules/integration/service/official-callback.spec.ts
```

The website returns a QR sign-in URL. The mini program returns only a single-use `state`. The tests reject cross-client state and retries after a failed exchange. The Official Account receiver echoes a valid challenge, rejects invalid signatures, wrong recipients and stale requests, and marks repeat deliveries once.

### Receive Official Account callbacks {#official-account}

1. Choose a test business tenant and point an HTTPS domain at the Jim API. The domain must resolve to that tenant, or that tenant must be the default. WeChat cannot supply Jim tenant headers.
2. Set all three variables below in private server configuration and restart the API. Each deployment supports one account. Leave all three blank to disable the receiver. Partial configuration prevents startup.
3. In the test account's interface settings, enter `https://api.example/admin/integration/official-account/callback` with your own host. Select plaintext mode and use the same Token as the server. No AppSecret is needed. When you submit, Jim answers the GET challenge with the exact `echostr` value.
4. With permission, use a test follower to subscribe, send a text or unsubscribe. Check for HTTP 200 on the POST. Jim returns `success` without a chat reply. Keep query strings and bodies out of proxy logs.

| Server variable | Value |
| --- | --- |
| `WECHAT_MP_TOKEN` | A random string of 3–32 letters and digits. Use all 32 characters |
| `WECHAT_MP_TENANT_ID` | Numeric business tenant ID. Tenant codes and platform ID `0` are invalid |
| `WECHAT_MP_ACCOUNT_ID` | The account's original ID, the XML `ToUserName`, often beginning with `gh_`. This differs from the AppID |

The receiver accepts plaintext XML up to 64 KiB for text, subscribe and unsubscribe events. The signature leaves the body unsigned. Jim only acknowledges receipt. It never signs anyone in, changes business records or sends messages based on this payload. Redis keeps a per-tenant deduplication digest for 10 minutes. For 404, check the settings and tenant. For 400, check the Token, original ID, message type and server clock (within five minutes).

### Sign in on the website or mini program

1. [Create separate clients](./members) under **Membership → Sign-in settings**. For a website, register the authorization domain and implement the site's `/member/wechat/callback` page. For a mini program, allow the API host and grant the tester developer or preview access.
2. An administrator enters each application's AppID and secret in its own client. The server needs `INTEGRATION_MASTER_KEY`. Enabling a client also requires an SMS channel. Use the offline tests until these are ready. Keep secrets out of frontend code, screenshots and chat.
3. Send `X-Member-Tenant` (tenant code) and `X-Member-Client` (client code) on every request. The website's `Origin` must match the registered HTTPS origin. Mini programs add `X-Member-Channel: mini`. POST to `/options` under the appropriate prefix and check that `data.wechat` is `true`.

| Client and prefix | After POST `/wechat/start` | JSON fields for POST `/wechat` |
| --- | --- | --- |
| Website `/web/member/auth` | Open `data.url`, scan the QR code and match the returned `state` to the initial value | Callback `code` and `state` |
| Mini program `/app/member/auth` | Keep `data.state` and call `wx.login` | The `code` from `wx.login` and the saved `state` |

The state expires in five minutes. Restart at `/wechat/start` to retry. Linked members receive a session. If `requiresPhone: true` appears, phone verification is pending. Stop here unless real SMS and account changes are in scope.

## Protect a help page and its attachments {#private-help}

Use one web client and one delivery credential per dedicated site. Match the site and client codes. Bind tenant, client, origin and credential in trusted server configuration. Keep this site off public proxies. A service with its credential can read every published item.

Use the source checkout or include `--with-examples` in both `jim init` commands to get the optional scripts.

Keep `server/examples/nuxt-member/private-help.ts` on the site server. Return its status and cache headers unchanged.

| Site GET route | Call |
| --- | --- |
| `/private/help/:locale` | `privateHelp(config, authorization, locale)` |
| `/private/help/:locale/media/:id` | `privateHelp(config, authorization, locale, id)` |

Every request calls `/web/member/me/info` before reading the fixed help page or a referenced PNG. Fetch images with the member token. Clear rendered data and revoke object URLs on logout. Guests, sessions from another site and revoked sessions must receive 401. After withdrawal, a valid member should receive 404 at the old URL. Run the [two-site exercise](../examples/multilingual#two-sites).
