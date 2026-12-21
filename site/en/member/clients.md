# Web and app clients

A member can use a website and an app at the same time. Keep their sessions separate.

## Connection sequence

1. Set up a test site and locale with the [site guide](../cms/sites). Enable both CMS and members.
2. Look up sign-in, refresh and logout under `/web/member` and `/app/member` in the [member reference](../reference/api#members). Use each contract and keep admin tokens separate.
3. Sign in on both clients. Sign out of the app and reload the website profile. It should still work. Revoke the relevant device and verify its former refresh credential fails.

Check site identity and allowed origins on cross-site failures. SMS and physical device tests need separate setup and approval. See [members](../member/members).

## Protect a help page and its attachments {#private-help}

Use one web client and one delivery credential per dedicated site. Match the site and client codes. Bind tenant, client, origin and credential in trusted server configuration. Keep this site off public proxies. A service with its credential can read every published item.

Use the source checkout or include `--with-examples` in both `jim init` commands to get the optional scripts.

Keep `server/examples/nuxt-member/private-help.ts` on the site server. Return its status and cache headers unchanged.

| Site GET route | Call |
| --- | --- |
| `/private/help/:locale` | `privateHelp(config, authorization, locale)` |
| `/private/help/:locale/media/:id` | `privateHelp(config, authorization, locale, id)` |

Every request calls `/web/member/me/info` before reading the fixed help page or a referenced PNG. Fetch images with the member token. Clear rendered data and revoke object URLs on logout. Guests, sessions from another site and revoked sessions must receive 401. After withdrawal, a valid member should receive 404 at the old URL. Run the [two-site exercise](../examples/multilingual#two-sites).
