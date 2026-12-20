# Build a CRUD module

Follow the site resource in `server/src/modules/cms`. The entity, query options, business rules and API each have a dedicated entry point.

Open **业务模块 → 订单测试 → Add**, enter `50` for 单价 and `12` for 数量. Read the order number hint and cancel. If it requests a binding, see [numbering](../system/numbering). You can practice searches without creating orders.

[![Quantity, unit price and automatic numbering hint](/images/guides/order-form-en.png)](/images/guides/order-form-en.png)

## Define a resource

1. Start with `CmsSite` in `entity/cms.entity.ts`. Extend `BaseEntity`, declare edit and form rules with `@CrudField`, and validate field length and format. Scope unique indexes to the tenant.
2. Register the entity and service with the module. Use `service/cms.service.ts` as a guide to cross-field checks, such as requiring the default locale to be among the supported locales.
3. Allow only the intended actions and search keys. The site controller in `controller/admin/cms.controller.ts` uses this pattern.

```ts
@CrudController({
  prefix: 'cms/site',
  label: 'Sites',
  entity: CmsSite,
  service: CmsSiteService,
  api: ['page', 'info', 'add', 'update', 'delete'],
  pageQuery: { keyWords: ['code', 'name', 'timezone', 'defaultLocale'] },
})
```

## Connect a page

[Sync the API](../backend/contracts), then inspect `admin/src/views/cms/site.vue`. Use the shared CRUD page for standard resources. For a sidebar, locale switching or joined queries, follow the `CrudPort` adapter in `cms/content.vue` and return `rows` and `totalRows`. Pass only authorized fields to `CrudRecordDetails`.

## Narrow and split layouts

Standard lists show Details and Edit first. Find Delete under **···**. Approval lists use the second position for Submit, Progress or Resubmit. Resize the table pane to less than 640 pixels or switch to a mobile layout. At most one frequent action stays visible. Open **···** to see the remaining actions. The menu disappears when there are none.

When space permits, **Actions** stays pinned on the right. The menu closes when its row scrolls out of view. If the pane cannot fit 160 pixels of data plus the scrollbar, scroll horizontally to the right to reach the menu.

Standard and virtual tables share the same width calculation. Without an explicit width, the field type, title and sort icon determine the minimum. Actions align left. On wide tables the column defaults to 224 pixels in English and 160 in Chinese. Legacy slots still manage their own width and overflow.

### Add a row action {#row-actions}

In the existing file page, `admin/src/views/file/asset.vue`, pass `:extra-row-actions="fileActions"` to `CrudPage`. Eligible files show Details and Preview. Other actions such as Edit move into the menu.

```ts
import type { CrudRowActions } from "@/components/Crud"

const fileActions: CrudRowActions = row => [{
  key: "preview",
  label: t("fileCenter.preview"),
  permission: permission("fileAssetDownload"),
  visible: !!previewType(defaultCell(row, "mime").display),
  disabled: pending.value === row.id,
  placement: "primary",
  onClick: () => open(row, true)
}]
```

Use `extraRowActions` to extend the defaults or `rowActions` to replace them. Give each action a unique `key`. Permissions and `visible` filter actions first. A disabled action keeps its position. Use `primary` for priority or `more` for menu-only actions. Setting `danger: true` moves the item to the bottom of the menu. Custom handlers must still request confirmation and the backend must enforce access. Generated pages inherit this behavior.

Batch deletion checks selected child rows in tree tables. Deselect any rows locked by business rules. If the list refreshes, the organization changes or you lose delete permission while the dialog is open, the old confirmation will not submit. Check the current rows before trying again.

## Edit a dictionary item's sort order

Open **System settings → Dictionaries**, choose a business dictionary on the left and find the item on the right. Click the number or pencil in its sort column. Enter a whole number from 0 to 1,000,000. Press Enter or click **Save**. Changing 0 to 10, for example, reloads the list with the current filters and sort order. Press Esc or click **Cancel** to discard the edit.

[![Edit sort order in the component test page](/images/guides/crud-rank-en.png)](/images/guides/crud-rank-en.png)

**No pencil?** Check update permission, write access to the field and the row's read-only state. After a version conflict, refresh and check the latest value before deciding whether to try again.

### Enable it on another list

Set `rank-field` only on lists that accept partial updates and use this range. It is off by default. Standard and virtual tables use the same control. Trees and parent-child tables keep the full editor.

```vue
<CrudPage
  :port="port"
  :permissions="definition.permissions"
  page-key="system/dict-item"
  rank-field="rank"
/>
```

See `admin/src/views/system/SystemPage.vue`. The existing update request includes the record ID, version and idempotency key. Its data object contains only `{ rank: 10 }`. The dictionary type is set at creation.

## Verify

Create records with the same code in two isolated test tenants and verify separate results. Check the add button, visible fields and direct write requests with a read-only account.

## Query the sample order module

See `admin/src/views/order/test/index.vue` and `server/src/modules/order`. Search by order number or use equality filters for unit price, quantity and state. Query the first page as the signed-in user.

```ts
import { api } from '@/api/client'

const { data } = await api.orderTestPage({
  body: { keyword: 'DEMO', page: 1, size: 20 }
})
const { list, total } = data
```

Replace `DEMO` with part of a sample order number. Combine quick search with advanced filters from the toolbar and check the total. Verify field access in the list, details and export. In split layouts, reset selection and pagination when the tree node changes. In virtual tables, scroll before checking that row actions target the correct record.

[Order API and permissions](../reference/api#crud) · [Code generation and layouts](../generator/codegen)

## Model relationships and concurrent edits

- **Tree resources** such as categories need parent checks. Try moving a node beneath its descendant and deleting a parent with children. Verify both operations are rejected.
- **Master and detail** resources submit changes through the parent. In `children`, each child collection uses `added` for new rows with a unique `clientId`, `updated` for changed rows with an `id` and changed values, and `deleted` for IDs to remove. New parents accept only `added`. See `server/src/core/crud/crud-children.ts`.
- **Concurrent writes** include the parent `version` even for detail-only changes. On conflict, reload before editing. For batch operations, include an unauthorized row in an isolated test and check that no partial changes persist.

These patterns require the corresponding resource declarations. The sample order above demonstrates a single table.

Next, [expose a resource to MCP](../mcp/mcp-development) and compare the fields visible to the same role in the admin and the assistant.

## Diagnose list and detail differences

In User management, select an organization, search by account and reset. The organization scope should remain. Open details with a restricted account and verify hidden fields stay hidden.

- `useCrudQuery` checks both filter permission and field visibility for quick filters.
- `useCrudTable` computes sorting, virtual columns and pinned actions. Check collapsed actions on a narrow screen.
- `useCrudDetails` merges form and column fields, removes duplicates and checks readCell visibility. Keep server-side field checks in place.

## Import your first two suppliers

Practice in an isolated environment with the supplier module enabled and create permission granted. Ask an administrator to run the import migration and start Redis and the task worker.

1. Open Suppliers and choose **Import → Download template**. Reorder columns as needed. Use the property keys or unique server labels. The masked phone number is excluded.
2. Start on row two with the sample below. Switches accept true/false or 1/0.
3. Drop the file into the dialog. All rows are validated and the first five are shown. Clear a name to see submission disabled. Download the report. Row identifies the original sheet row, Field identifies the column and Error gives the reason.
4. Correct the file, select it again, check the count and confirm. Closing the dialog leaves the worker running. Reopen it to see your last 20 jobs for this organization and resource.

| name | enabled |
| --- | --- |
| Test Cedar | true |
| Test Pine | false |

Use one XLSX worksheet with at most 10,000 data rows, 2 MiB and 120,000 cells including headers. Expanded entries are limited to 20 MiB and normalized rows to 6 MiB. Split larger files, paste formulas as values and remove links and merged cells. Exports respect filters, visible columns and masking. Use the dedicated import template for new records.

| Result | Action |
| --- | --- |
| invalid or duplicate | Correct missing values, types or repeated rows and preview again |
| Completed with failed rows | Successful rows remain. Download the report and retry only corrected failed rows in a new file. A rejected row failed a business rule |
| Interrupted | Check permissions and service health. Resume from the committed cursor within 24 hours of creation |
| Same content uploaded again | The same tenant, organization, user, resource and normalized content return the previous job. A changed file does not automatically skip past successes |

## Import three rows as two inspection reports {#inspection}

Generate the [inspection module](../generator/codegen#inspection-spec), install it, apply its migrations and grant access to test roles. Open Import on the inspection list and download the template. Try these rows in an isolated database. Format the group ID as text. Each row describes one check.

| _group | inspectionNo | inspector | lines.item | lines.result |
| --- | --- | --- | --- | --- |
| A | T202-001 | 测试甲 | 安全开关 | 正常 |
| B | T202-002 | 测试乙 | 温控器 | 已复核 |
| A | T202-001 | 测试甲 | 绝缘层 | 正常 |

1. Upload the XLSX and preview it. Both A rows belong to the same report even when separated. Column order can change. Exact field keys take precedence over unique display labels. If the two A rows name different inspectors, correct the workbook and upload it again.
2. Confirm the import. Refresh the list after the job finishes. Expect two drafts with two lines and one line respectively. A group ID is local to the file and accepts up to 128 characters. Each write rechecks access and commits the parent, lines and cursor together. Earlier successful reports survive a later failure.
3. Open the first draft, check its number and inspector, then submit it for review. Have another authorized reviewer approve it. Import never submits automatically. Short fields share a row when space permits, long text spans the row and narrow screens stack fields. The second draft remains editable.

**Limits**　One child table. This review example accepts 1–200 lines per report. An XLSX can be up to 2 MiB, 20 MiB expanded and 6 MiB normalized, with 10,000 data rows, 40 columns and 120,000 cells including headers. Split larger files between complete reports. List exports respect field access and do not automatically include child fields.

### Checking narrow panels

`useSplitLayout` stacks the dictionary and page settings panes when space runs out. `useCrudLayout` moves the CRUD tree into a drawer and keeps scrolling inside the table. Standard and virtual tables size the action column from visible actions. Details can remain inline while More actions holds secondary choices, with destructive actions last.

Test both table modes in English and Chinese at 390 pixels. On desktop, expand the left pane to narrow the table. Check that pagination stays visible, labels fit and scrolling past a row closes its menu. Refresh or revoke access during confirmation and verify that the stale action cannot run.
