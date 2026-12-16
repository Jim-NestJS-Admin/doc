# Requests and access

Consider the site picker in the content workspace. The UI calls the generated `api.cmsSitePage` method. The dev proxy forwards `POST /admin/cms/site/page` to NestJS.

Search for `guide` in 站点管理. Locate `site/page` in Network and compare `data.list` with the table. If rows appear without an edit action, check action permissions.

[![Sample site and default language in the site list](/images/guides/sites-en.png)](/images/guides/sites-en.png)

## Identify the caller

| Prefix | Purpose |
| --- | --- |
| `/admin` | Operators with tenant and organization context |
| `/web` and `/app` | Website and mobile members |
| `/open` | Integrations including CMS delivery |

Use the delivery API for public articles. Reserve operator sessions for administration. Member identities and operator roles have separate lifecycles.

## Determine what is visible

1. The endpoint checks authentication and action permissions. The UI checks the matching permission key before displaying an action.
2. The server derives tenant scope from the request context. Query through `TenantRepositoryFactory` and keep ownership out of client input.
3. Each resource applies data scope and field rules. Verify list, detail and export responses independently.

## Debug an empty list

Check the HTTP result first. For a successful but empty response, verify the active tenant, organization and filters with the same account. If the menu is missing, check the plan, role and cached menu separately. Keep tenant filters enabled throughout.

## Developer example

Search for `guide` and compare the total with the browser response. The server reads the tenant from the session.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.cmsSitePage({
  body: { page: 1, size: 10, keyword: 'guide' }
})
console.log(data.total)
```
