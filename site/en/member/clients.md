# Web and app clients

A member can use a website and an app at the same time. Keep their sessions separate.

## Connection sequence

1. Set up a test site and locale with the [site guide](../cms/sites). Enable both CMS and members.
2. Look up sign-in, refresh and logout under `/web/member` and `/app/member` in the [member reference](../reference/api#members). Use each contract and keep admin tokens separate.
3. Sign in on both clients. Sign out of the app and reload the website profile. It should still work. Revoke the relevant device and verify its former refresh credential fails.

Check site identity and allowed origins on cross-site failures. SMS and physical device tests need separate setup and approval. See [members](../member/members).
