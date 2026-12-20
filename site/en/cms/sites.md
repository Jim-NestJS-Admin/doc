# Sites, languages and menus

## Give one domain two languages

1. In a test business tenant, open **内容管理 → 语言管理**. Look up `zh-CN` and `en`. Reuse existing entries or create and enable missing languages.
2. Under **站点管理 → Add**, enter `guide` and 示例官网. Type `guide.example.com` and press Enter so the domain becomes a chip. This domain is for practice only.
3. Select both languages, `zh-CN` as the default and `UTC` as the time zone. Start with translation fallback off. Save and search for `guide` again.

[![Sample site and default language in the site list](/images/guides/sites-en.png)](/images/guides/sites-en.png)

**Check your result.** Switch languages in the content workspace. If both show Chinese, check fallback and the published English version. If you already own a practice site with that code, reuse it.

## Build a bilingual help site

Sign in to the business tenant that owns the website. A platform account may be prompted to switch. For missing menus, check the [plan](../permission/tenant) and [role](../permission/access).

1. Enable Chinese and English in Content management → Languages. Set a site code, domain, time zone, supported locales, default locale and fallback policy in Sites.
2. Create a Help section. Select the site in the content workspace and define question and answer fields in Models. Use a collection for FAQs and a single configuration for shared contact details.
3. Save an FAQ under Content, switch locales and add its translation. Manage assets in the media library. Configure menu destinations and ordering in Navigation. Nuxt renders the UI.
4. Check [review settings](../cms/approval) in Review and delivery. Drafts stay out of the [public API](../cms/cms).

## Test isolation and fallback

Give a second site its own domain and menus. Compare both sites in one locale, then switch locales on just one site. If a translation is missing, check the selected site, published translation and fallback policy.

## Developer example

Read the sites behind the selector. Distinguish the record ID from the site code used in public URLs.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.cmsSitePage({
  body: { page: 1, size: 20 }
})
console.table(data.list.map(({ code, defaultLocale }) => ({ code, defaultLocale })))
```

[Requests and permissions](../reference/api#sites)
