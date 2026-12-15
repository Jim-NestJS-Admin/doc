# Sites, languages and menus

## Build a bilingual help site

Sign in to the business tenant that owns the website. A platform account may be prompted to switch. For missing menus, check the [plan](./tenant) and [role](./access).

1. Enable Chinese and English in Content management → Languages. Set a site code, domain, time zone, supported locales, default locale and fallback policy in Sites.
2. Create a Help section. Select the site in the content workspace and define question and answer fields in Models. Use a collection for FAQs and a single configuration for shared contact details.
3. Save an FAQ under Content, switch locales and add its translation. Manage assets in the media library. Configure menu destinations and ordering in Navigation. Nuxt renders the UI.
4. Check [review settings](./approval) in Review and delivery. Drafts stay out of the [public API](./cms).

## Test isolation and fallback

Give a second site its own domain and menus. Compare both sites in one locale, then switch locales on just one site. If a translation is missing, check the selected site, published translation and fallback policy.

[Requests and permissions](./api#sites)
