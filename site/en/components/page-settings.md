# Change a list and its form

A colleague wants quantity before unit price. Preview the header first, then decide whether to apply the change to the team.

::: tip Who should see this?
For your own columns, try the column settings at the top right of the business list. For the module's default layout in this tenant, use **System settings → Module configuration** (系统配置 → 模块配置). You can finish this exercise without saving.
:::

## 1. Find the page

1. Search for the sample order module **订单测试** in the left pane and select it.
2. Check the heading and note the **current version** beside it. You can find that version later if you need to undo the change.
3. Choose **List view**. Leave Field permissions alone while practicing layout changes. That tab controls access to data.

Missing module? Check whether you can open its business page. If the item is disabled, ask an administrator to check list access for the current organization. Custom pages outside the shared CRUD system may not appear here.

Locate 订单测试 in the module list. Compare the preview with the field order below it.

[![Order fields and table preview](/images/guides/page-settings-en.png)](/images/guides/page-settings-en.png)

## 2. Put Quantity before Unit price

Find the column settings. Drag the handle on the Quantity (数量) row above Unit price (单价). Alternatively focus the handle and press **Alt + ↑**. Check **Header preview**.

| Example before | After |
| --- | --- |
| Order code → Unit price → Quantity → Status | Order code → **Quantity** → Unit price → Status |

Your initial order may differ. Check the relative positions of the two columns. If Quantity is missing, check whether its column is hidden.

| Goal | Control | Effect |
| --- | --- | --- |
| Fewer rows per page | Set Rows per page to 10 | Other records remain available |
| Change the initial row order | Pick a sortable field and direction in Default sort | Dragging a column changes its horizontal position only |
| Find records by a field | Check the search and filter field choices | The backend must already support the condition |
| Display many rows per page | Try Virtual table in a test environment | Keep a regular table for everyday use. Check scrolling, selection and row actions after switching |

## 3. Preview the entry form

1. Select **Form** and choose **Drawer** for the opening mode.
2. Place Quantity and Unit price next to each other. Set both group names to Purchase details and both widths to half a row. Add a placeholder for Quantity, such as “Enter the number of items”.
3. Click **Preview form**. Check the drawer, group and field positions. The placeholder appears when the field is empty. Close the preview to continue editing. Previewing creates no order.

## 4. Finish or apply the layout

- **Practice only.** Switch modules and choose to discard unsaved edits when prompted. Avoid **Restore defaults**, which changes saved settings.
- **Apply to the team.** Review both tabs and click **Save** at the top right. Reopen the order page to check columns and pagination. Open Add and cancel after inspecting the form. No order submission is required.
- **Undo.** Reopen the same module, select **History** and find the earlier version by number, editor and time. Choose **Preview** first. Check for intervening edits before selecting **Restore** and confirming. Restoring creates another saved revision.

## Troubleshooting

| Symptom | Next step |
| --- | --- |
| Save is disabled | Make an actual change and check the allowed range for rows per page |
| Version conflict | Note your intended changes, reload and compare with the latest settings |
| Colleagues see different columns | Compare tenant, roles, personal column settings and access. Hiding a column changes layout. Restrict access using [field permissions](../permission/access) |

[System settings](../system/settings) · [Make your first code change](../guide/first-change) · [Create a module](../generator/codegen)

## Developer example

Read the catalog of configurable modules for this user. Check menu access if the sample order module is missing.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.systemPageConfigCatalog({})
console.log(data.menus.length)
```
