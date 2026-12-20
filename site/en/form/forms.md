# Forms and submissions

**Try it** · [Tutorial: multi-form approvals](../examples/node-forms) walks through a purchase request from submission to final review.

## Start with a one-question request

1. Open **表单与流程 → 表单定义 → New form** and name it 采购申请 (Purchase request).
2. Add a text input. Set its label to 采购事由, its key to `note` and mark it required. Enter “12 office chairs” in preview.
3. Save the form, find it by name and note its version. Keep the field key stable when revising the design so workflows can identify the answer.

[![Purchase, finance and warehouse form definitions with versions](/images/guides/forms-en.png)](/images/guides/forms-en.png)

**Check your result.** The saved item is a reusable definition. The preview did not create a request for chairs. Next, [connect a workflow](../workflow/workflow).

## Select an existing order {#business-reference}

If the order already exists, let the requester pick it once. A reviewer can then see the order number, the submitted price and the current quantity. For new items entered one row at a time, use the line items section below.

1. Sign in with a test account that can list orders. Check that an enabled order exists in the same tenant. You can also try a site or channel if orders are unavailable.
2. In **Forms and workflows → Form definitions**, create a purchase price review form. Add **Business reference**. Set the title to “Related order”, set the key to `order` and make it required.
3. In the property panel, set **Data source** to **sample order**. The order number stays selected. Keep unit price and quantity or uncheck any optional columns. Reference fields cannot serve as query conditions or automatic numbers.
4. Check the form and open the preview. Click **Select sample order**, search by part of the number and click **Select** in a row. Change or clear the selection. Previewing does not start a workflow.
5. Save the form and [configure the workflow](../workflow/workflow). If Finance selects the order during review, add this field to the [separate Finance form](../examples/node-forms#order-review).

[![Search by order number in the picker](/images/guides/reference-picker-en.png)](/images/guides/reference-picker-en.png)

**Missing a record?** Check the source list with the same account. Sources require list access. Disabled, deleted and out-of-scope orders cannot be selected. “Restricted” means the user cannot read every configured column. Ask the form designer to remove unnecessary columns.

### Integrate a custom request page

This example assumes a second field named `note`. Show the results of `searchOrders` to the user. Pass the result of `purchaseValues` as `values` when starting the workflow. Keep the returned selection intact. The server reads the price from the order.

```ts [order-reference.ts]
import { api } from "@/api/client"

export const business = {
  source: "order/test",
  fields: ["orderNo", "unitPrice", "qty"]
}

export async function searchOrders(keyword: string, page = 1) {
  const { data } = await api.formReferenceSearch({
    body: { ...business, keyword, page }
  })
  return data.list
}

export function purchaseValues(selected: { value: string }) {
  return { note: "Office equipment", order: selected.value }
}

export async function readOrder(value: string) {
  const { data } = await api.formReferenceRead({ body: { ...business, value } })
  return data
}
```

`api.formReferenceSources()` lists eligible resources, columns and their `live` flags. In the form rule set `type: "input"`, `field: "order"` and `meta: { business, queryable: false }`. After submission, pass the saved `values.order` to `readOrder`. Display the visible `cells` and show an update notice when `changed` is true.

**Add a source** in the server’s `src/modules/form/service/business-sources.ts`. Register the existing CRUD path, `snapshot` and `live` columns. Choose an identifying field as the first snapshot column. For status filtering, enable equality filtering on the source CRUD and configure `enabled`. Check the resource’s data scope with owner, other-organization and restricted-field accounts. Apply the `FormReference1814906215538` migration before upgrading.

## Add line items and a quote {#purchase-lines}

Use a test environment. In **表单与流程 → 表单定义**, edit the purchase request and keep the reason field. Select **Line items** and **Attachments** in the component list. Select each component on the canvas to edit its settings.

| Component | Field key | Settings |
| --- | --- | --- |
| Line items | `items` | Set the title to Purchase items. Keep Item (`item`), Quantity (`qty`) and Unit price (`price`). Mark it required. |
| Attachments | `quote` | Set the title to Quote, choose a file count limit and mark it required. |

Check the form and save. For an existing workflow, **select the new form version and publish the workflow again**. Existing requests keep their original versions. Next, [add proof of payment and review the total](../examples/node-forms#purchase-review).

- Each table supports up to 100 rows and 12 columns. Text accepts up to 200 characters. Quantities must be integers from 1 to 99,999. Prices must be nonnegative with at most two decimal places. There can be one quantity and one unit price column. Include both for subtotals and a total.
- Each attachment field accepts up to five PNG, JPG, WebP or PDF files of up to 10 MB each. The uploader needs file upload permission. Removing an item clears its reference from the current answer.
- If a row fails validation, check the indicated column type and required flag. Remove blank rows and wait for uploads to finish before submitting.

### Build a custom request page

Generate a request key with `crypto.randomUUID()` for each upload. Reuse the key when retrying that upload. Pass the ID returned by `uploadQuote` to `purchaseValues` and send its result as `values` when starting the request. Send only raw cells. Extra subtotal or total columns are rejected.

```ts [purchase.ts]
import { api } from "@/api/client"

export async function uploadQuote(file: File, requestKey: string) {
  const { data } = await api.fileAssetFormUpload(
    { body: { file } },
    { headers: { "Idempotency-Key": requestKey } }
  )
  return data.id
}

export function purchaseValues(fileId: string) {
  return {
    note: "Office equipment",
    items: [
      { item: "Chair", qty: 12, price: 369.90 },
      { item: "Monitor arm", qty: 6, price: 99.99 }
    ],
    quote: [fileId]
  }
}
```

## Model a leave request

Under Forms and workflows → Form definitions, add a reason and the number of days. Give each field a stable key such as `reason` or `days`. Set required fields and numeric bounds. Try missing values and an out-of-range duration in preview.

Use `/admin/form/definition/inspect` to see which fields the server extracts and `validate` to check the rules. Call `revise` to create a new version when editing a definition in use. Existing records keep their original definition.

## Validate without saving

Send this body to `POST /admin/form/definition/validate`. Replace `123` with the form revision ID.

```json
{
  "definitionId": "123",
  "data": { "reason": "Annual leave", "days": 2 }
}
```

A valid request returns `data.valid` set to `true`. Change the number to the string `"two"` and verify that the numeric field fails validation. Neither request creates a submission.

| Goal | Next step |
| --- | --- |
| Collect survey answers | Use the standalone submission endpoint below |
| Request leave and route it for approval | [Start an application](../workflow/workflow) to create the main document |
| Record a reviewer's answer | Open the assigned [task](../system/inbox) and submit `taskValues` |

## Record a submission

For data collection, send this body to `POST /admin/form/submission/add`. Replace the sample ID with the current definition ID.

```json
{"data":{"definitionId":"123","values":{"reason":"Annual leave","days":2}}}
```

Check the values under Submissions. For an approval, bind the form in [Workflows](../workflow/workflow) and start an application. An existing CMS draft can go straight to document review.

## Archive and restore an unused form

Suppose you created a test visitor request. Nobody has submitted it and no workflow or CMS type uses it.

1. Go to **Forms & workflows → Form definitions**. For a single version, choose **More → Archive form**, check the name and revision, then confirm.
2. Archive older revisions from **More → Version history** first. This prevents an old version from silently becoming current. Referenced versions must stay available.
3. Open **Form archive** in the toolbar and find the visitor request. Restore the latest revision first, then any older ones you need. You can now revise the form from the main list.

Call `POST /admin/form/definition/set-archived` with the row's `id` and concurrency token `version`, which can differ from its revision number. To restore, read the new `version` from the archive, set `archived` to `false` and omit `retireCurrent`.

```json
{"id":"42","version":1,"archived":true,"retireCurrent":true}
```

## Developer example

Read saved definitions. The separate leave form below illustrates field validation.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.formDefinitionPage({
  body: { page: 1, size: 20 }
})
console.table(data.list.map(({ name, revision }) => ({ name, revision })))
```

[Requests and permissions](../reference/api#forms)
