# Layout, routes and locales

Decide whether a page needs a fixed route or a menu entry granted to specific roles.

## Customize the dashboard

Open **Customize layout** in the top right. Toggle panels and move them with the arrows. Under **Edit shortcuts**, uncheck an item to free a slot, then select and reorder up to nine authorized destinations. Reload to verify. **Reset layout** restores the defaults. The browser keeps preferences separately for each tenant, user and organization.

[![Dashboard with activity trends and shortcuts](/images/guides/dashboard-en.jpg)](/images/guides/dashboard-en.jpg)

- **Users signed in today** counts distinct accounts with successful login events. **Operations today** counts audit entries, including failures. If yesterday was zero the change is an absolute number. Open pending tasks or unread messages directly from the other cards.
- Select **7 days**, **30 days** or a date range of up to 31 days ending no later than today. The chart and top five use the same range and the browser's current UTC offset. The first two totals always refer to today. Each series uses the corresponding log permission and data scope. Restricted values show a dash.
- **Recent activity** merges the two logs and groups consecutive uploads by the same actor, resource and outcome within a minute. Open the logs for individual requests. Only platform users with monitoring access see MySQL, Redis, CPU, memory, the filesystem containing the working directory and process uptime. Refresh for a new sample.

Start in `admin/src/views/welcome/index.vue`. The server groups audit records in `server/src/modules/system-log/service/dashboard.ts`. [Add a plugin card](../modules/plugin-development#dashboard).

## Open your account from the sidebar {#account-navigation}

1. In the vertical layout, use the button to the left of the breadcrumb to collapse the sidebar. Press **Ctrl K** (**⌘ K** on macOS) to search the menus available to your account.
2. Click the avatar at the bottom and choose **Account security**. Check **Linked accounts**. For QR sign-in, complete [WeCom setup](../integration/wecom-login) first.
3. Switch between **Personal information**, **Account security** and **My authorizations**. On narrow screens these links appear at the top. Select **Back to workspace** to return home.

![Account security selected with personal details hidden](/images/guides/account-nav-en.png)

The following paths are relative to `admin/src/`.

- `layout/components/lay-sidebar/NavVertical.vue` combines search, the menu tree and the account menu. Top-level rows are 40px high and children are 34px high. A vertical line connects children in expanded groups.
- `layout/components/lay-sidebar/components/sideIcons.ts` maps built-in top-level icons to Lucide. Keep stored menu identifiers intact and preserve the existing renderer for unmapped plugin icons.
- `views/system/AccountSettings.vue` uses route links with local active styles. If white text appears on a pale selection, check for inherited workspace menu styles. Test with a navy sidebar and a light page.

## Match a menu entry to its component

1. Open **业务模块 → 订单测试**. Compare the selected sidebar item with the page title.
2. In the browser Network panel, filter for `session/menu` and reload. Compare the path `/order/test` with the component key `order/test`.
3. Switch language and search again. Check the input, search button and tools. Server-provided menu names may stay in Chinese.

[![The sample order menu, tab and search area](/images/guides/frontend-en.png)](/images/guides/frontend-en.png)

**Check your result.** For missing menus, check the response first. If an entry exists but the page is missing, inspect the component registration below.

## Register a list page

1. Find `order/test` in `navigationViews` in `admin/src/platform/navigation.ts`. Its component key maps to a lazy import.
2. Compare the path, key and list permission with `server/src/modules/order/test.menu.json`. Check the menu tree returned by `GET /admin/session/menu` after sign-in. Registering a component alone does not grant access.
3. Look in `admin/src/router/modules/` for fixed routes such as the home page and workflow editor. Bind create, edit and export controls to their respective generated permissions.

## Test the layout

Add matching keys to `zh-CN.yaml` and `en.yaml` in `admin/locales`. Switch to English to check wrapping, dialog labels and action columns. Collapse the sidebar and check icon alignment and pending-task badges. Check selected rows, errors and table headers in dark mode.

For blank pages, check the component key, menu, route and response in order. For a missing menu on one account, start with [access](../permission/access).

[Find a component by feature](../reference/views)

## Developer example

Read the signed-in user’s menu tree. The count below covers only root nodes.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.sessionMenu({})
console.log(data.menus.length)
```

## Open a generated device page

Follow one [device tutorial](../quick/prepare), register the backend and [sync the contract](../backend/contracts). Run `pnpm dev` in `admin`. Sign in with a permitted test account. Search the list, edit a device, refresh, then switch organizations.

| Symptom | Check in order |
| --- | --- |
| Missing menu | Tenant module, organization, role and menu response |
| Blank page | Component key, `navigationViews`, filename case and lazy import errors |
| HTTP 403 | Generated operation permission and role grants. Sign in again and keep server checks enabled |
| Missing field | Response and field grants, then personal columns and [page settings](../components/page-settings) |

Start with the [list example](./list), add a [toolbar button](../components/library#device-toolbar) and review [session cleanup](./session). In `admin`, run `pnpm typecheck`, `pnpm test` and `pnpm build`. Check both languages on a narrow screen.
