# Layout, routes and locales

Decide whether a page needs a fixed route or a menu entry granted to specific roles.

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
