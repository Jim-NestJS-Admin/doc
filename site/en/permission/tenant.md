# Tenants and plans

## A colleague cannot find the CMS menu

1. Ask a platform admin to find the business in **平台管理 → 租户管理** and note the plan name. A tenant is a business workspace. Its plan sets the maximum available features.
2. Open **套餐管理** and inspect the matching plan. To explore the controls, choose **Add** for a blank drawer instead of editing a shared plan.
3. Look under available menus for 内容管理 and the required children. Scroll to the site quota. **Cancel** the draft to leave existing plans untouched.

[![New plan drawer with available menus, user limit and storage quota](/images/guides/tenant-en.png)](/images/guides/tenant-en.png)

**Check your result.** Check the plan for a missing tenant-wide menu and [roles](../permission/access) for a single affected user. If creation fails, check create permission and remaining quota.

## Enable content management for a tenant

1. As a platform operator, open plan management. Include the CMS directory and the required pages such as sites and the content workspace. Check which tenants share the plan before editing it.
2. Verify tenant status, assigned plan and usage. Menu access and quotas are separate. A user who can list sites may have reached the site limit.
3. Check [role grants](../permission/access) in the business tenant. Sign in as the intended user and open the list.

## Verify isolation

In an isolated test environment create two tenants with the same site code. Check lists and details for each. The server establishes tenant ownership from request context. Platform pages manage tenants and plans. Business operations have their own access rules.

If an entire team loses a menu group, check provisioning and the plan. If one person lacks an action, check their organization and roles.

## Developer example

List plans as a platform administrator. Business users do not need this platform call.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.platformPackagePage({
  body: { page: 1, size: 20 }
})
console.table(data.list.map(({ name, enabled }) => ({ name, enabled })))
```

[Requests and permissions](../reference/api#tenant)
