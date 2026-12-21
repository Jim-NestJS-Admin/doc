# Multilingual company site

Use Chinese and English versions of a single article to rehearse drafting, review and delivery.

```bash
pnpm jim init ../company-site --modules cms --setup
```

1. [Create the project](../cli/create) and configure the site, locales, navigation and article model in [CMS](../cms/sites).
2. Save a title and body for each locale and preview the draft. Follow [content approval](../cms/approval) using a test workflow.
3. Check [Nuxt delivery](../cms/cms) on the isolated site. Verify both locale URLs and the switcher. Editing a Chinese draft should leave the published English page unchanged.

For missing content check the site, language, published version and channel state. Authorize public release separately.

## Test the same members-only path on two sites {#two-sites}

Enable members. Give au and sg separate domains and create au in another tenant. Publish `help` in Chinese and English with distinct titles and English fallback. Attach a private PNG to au. Connect the [member routes](../member/clients#private-help) and edit the English draft. The published text should remain visible.

Withdraw Chinese on au and verify its English fallback. Withdraw English and retry the old page and image URLs. Both must fail. The Chinese titles on sg and the other tenant must remain unchanged. Run `pnpm test:e2e member.e2e-spec` only on a disposable test database. SMS and blob storage use test doubles.
