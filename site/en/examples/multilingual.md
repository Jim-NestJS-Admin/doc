# Multilingual company site

Use Chinese and English versions of a single article to rehearse drafting, review and delivery.

```bash
pnpm jim init ../company-site --modules cms --setup
```

1. [Create the project](../cli/create) and configure the site, locales, navigation and article model in [CMS](../cms/sites).
2. Save a title and body for each locale and preview the draft. Follow [content approval](../cms/approval) using a test workflow.
3. Check [Nuxt delivery](../cms/cms) on the isolated site. Verify both locale URLs and the switcher. Editing a Chinese draft should leave the published English page unchanged.

For missing content check the site, language, published version and channel state. Authorize public release separately.
