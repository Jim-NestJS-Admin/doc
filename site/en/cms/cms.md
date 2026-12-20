# Fetch CMS content in Nuxt

This example uses an English article site. The CMS owns content and navigation. Nuxt owns routes, components and presentation.

## Prepare the site

1. Enable `en` in language management. Create site `studio`, add `en` and make it the default locale.
2. In the content workspace, create a collection with code `article`, add an article and submit it for publication. Wait for approval if review is enabled.
3. Generate a delivery key for this site in the review and delivery settings. Declare `cmsKey` and `cmsBaseUrl` in the private `runtimeConfig` section of `nuxt.config.ts`. Set `NUXT_CMS_KEY` and `NUXT_CMS_BASE_URL` at deployment. Keep the key out of `public`.

Find Site delivery key. The pictured `guide` site has no active key and shows a `v1` path. The model example below uses `v2`, site `studio` and locale `en`. Pair your own code with the key from that same site.

[![Sample endpoint before enabling a site delivery key](/images/guides/delivery-en.png)](/images/guides/delivery-en.png)

## Fetch articles on the server

```ts
// server/api/articles.get.ts
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  return $fetch('/open/v2/studio/en/contents', {
    baseURL: config.cmsBaseUrl,
    headers: { Authorization: 'Bearer ' + config.cmsKey },
    query: { type: 'article', page: 1 }
  })
})
```

Call `useFetch('/api/articles')` from the page. The example passes through the response. Inspect the response shape and return only the fields your page needs.

## Choose an endpoint

| GET path | Purpose |
| --- | --- |
| `/open/v2/studio/en/contents?type=article` | Published articles |
| `/open/v2/studio/en/contents/welcome` | Article with slug welcome |
| `/open/v2/studio/en/single/home` | Homepage singleton |
| `/open/v2/studio/en/menus/header` | Header navigation. Use footer for the footer |

Compare `requestedLocale` with the actual `locale` to detect fallback. Partition caches by site, requested locale and path. A new draft under review should leave the live article unchanged. See [content review](../cms/approval).
