# Forms and submissions

**Try it** · [Tutorial: multi-form approvals](./node-forms) walks through a purchase request from submission to final review.

## Start with a one-question request

1. Open **表单与流程 → 表单定义 → New form** and name it 采购申请 (Purchase request).
2. Add a text input. Set its label to 采购事由, its key to `note` and mark it required. Enter “12 office chairs” in preview.
3. Save the form, find it by name and note its version. Keep the field key stable when revising the design so workflows can identify the answer.

[![Purchase, finance and warehouse form definitions with versions](/images/guides/forms-en.png)](/images/guides/forms-en.png)

**Check your result.** The saved item is a reusable definition. The preview did not create a request for chairs. Next, [connect a workflow](./workflow).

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
