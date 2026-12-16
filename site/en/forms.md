# Forms and submissions

**Try it** · [Tutorial: multi-form approvals](./node-forms) walks through a purchase request from submission to final review.

## Start with a one-question request

1. Open **表单与流程 → 表单定义 → New form** and name it 采购申请 (Purchase request).
2. Add a text input. Set its label to 采购事由, its key to `note` and mark it required. Enter “12 office chairs” in preview.
3. Save the form, find it by name and note its version. Keep the field key stable when revising the design so workflows can identify the answer.

[![Purchase, finance and warehouse form definitions with versions](/images/guides/forms-en.png)](/images/guides/forms-en.png)

**Check your result.** The saved item is a reusable definition. The preview did not create a request for chairs. Next, [connect a workflow](./workflow).

## Add line items and a quote {#purchase-lines}

Use a test environment. In **表单与流程 → 表单定义**, edit the purchase request and keep the reason field. Select **Line items** and **Attachments** in the component list. Select each component on the canvas to edit its settings.

| Component | Field key | Settings |
| --- | --- | --- |
| Line items | `items` | Set the title to Purchase items. Keep Item (`item`), Quantity (`qty`) and Unit price (`price`). Mark it required. |
| Attachments | `quote` | Set the title to Quote, choose a file count limit and mark it required. |

Check the form and save. For an existing workflow, **select the new form version and publish the workflow again**. Existing requests keep their original versions. Next, [add proof of payment and review the total](./node-forms#purchase-review).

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
| Request leave and route it for approval | [Start an application](./workflow) to create the main document |
| Record a reviewer's answer | Open the assigned [task](./inbox) and submit `taskValues` |

## Record a submission

For data collection, send this body to `POST /admin/form/submission/add`. Replace the sample ID with the current definition ID.

```json
{"data":{"definitionId":"123","values":{"reason":"Annual leave","days":2}}}
```

Check the values under Submissions. For an approval, bind the form in [Workflows](./workflow) and start an application. An existing CMS draft can go straight to document review.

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

[Requests and permissions](./api#forms)
