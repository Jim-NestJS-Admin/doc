# Collect multiple forms on one purchase request

A buyer requests **12 office chairs**. Finance records the payment purpose. Receiving records the storage location. Both teams can work at the same time. A final reviewer checks their answers against the original request.

This tutorial records information only. It does not initiate payments or change inventory. The screenshots use the English interface with Chinese names and data entered in the sample tenant.

![Finance and Receiving run in parallel before final review](/images/workflow/flow-en.png)

## 1. Create the forms

In a test tenant, go to **Forms and workflows → Form definitions**. Create three [forms](../form/forms). Give each a required text input with the key `note`. Reusing the same key makes it easy to check that responses stay separate.

| Form | Field | Completed by | Example |
| --- | --- | --- | --- |
| 采购申请 · Purchase request | Purchase reason | Requester | 办公椅 12 把 · 12 office chairs |
| 财务核验 · Finance check | Payment purpose | Finance | 办公费 · Office expenses |
| 仓库登记 · Receiving | Storage location | Warehouse | A-02 |

Assign different people to Finance and Receiving. In this example the test administrator also performs the final review. You can assign a third person instead.

::: tip When is the main form enough?
If Finance only needs to correct an amount, give that step edit access to the amount under **Form field permissions**. Use task forms when you need a separate response from each person or when two teams must work independently.
:::

## 2. Attach a form to each step

1. Create a workflow in **Workflow management**. Open its settings, choose **Custom form**, and select **采购申请 · v1** as the main form.
2. Use **＋** below the requester to add a parallel branch group. Add an approval step to each branch. Assign one to Finance and the other to Receiving.
3. Select the Finance step and open **Task form**. Choose **财务核验 · v1**. Check that the field preview shows a required payment purpose. Bind **仓库登记 · v1** to Receiving.
4. Add a final review step **after the merge**. Leave its form empty. Enable **Review other responses in this round** here only.
5. Check the workflow, save a draft, and publish it from the list. The two branch cards should now indicate that a form is required.

![The Finance step has a required payment purpose and no access to other responses](/images/workflow/settings-en.png)

A step with a form cannot pass automatically when no reviewer is available or skip a repeat reviewer. With unanimous approval each reviewer submits a separate response. The workflow pins each form revision. If Finance creates v2, update the binding on a new workflow revision and publish it to start using v2.

## 3. Test both branches

**Requester** — Open the approval workbench, start a purchase request and enter “12 office chairs”. Both teams should receive a task.

**Finance** — Open the pending task in the [inbox](../system/inbox). Enter “Office expenses” and approve it. Final review should still be waiting for Receiving.

**Receiving** — Open the pending task in the workbench. Try approving with the field empty to check validation. Enter `A-02` in the blue section and approve. The request below still says “12 office chairs”.

![Receiving enters A-02 without changing the original purchase request](/images/workflow/fill-en.png)

**Final reviewer** — Open the new task. Under **Submitted task forms**, verify the two read-only responses. Each shows the step, reviewer, round, form revision and submission time. Approve once both entries match the request.

![Final review shows the original request and two independent responses](/images/workflow/review-en.png)

::: details What happens on return, transfer or resubmission?
- A return or transfer does not require a completed task form. Unsaved answers do not follow the task.
- A resubmission starts a new round with blank forms. Reviewers can still read their own earlier responses by round.
- Access to other people's responses covers submitted entries in this round only, subject to field permissions. Being the requester does not automatically grant that access.
:::

### Practice: match a quote to proof of payment {#purchase-review}

1. [Configure line items and a quote](../form/forms#purchase-lines). Add a required Attachments field to Finance with the title Proof of payment and key `proof`. Select the new versions on the main request and Finance step. Allow the reviewer to read submitted task forms. Publish and start a new request.
2. Select **Add row** twice. Enter 12 chairs at 369.90 and six monitor arms at 99.99. Upload a sample quote and check the total of **5038.74**. Try zero for one quantity to see the row error, then correct it before submitting.
3. Finance uploads proof in the **task form**. A file attached to a comment does not satisfy the required field. Once Warehouse has recorded the location, the reviewer opens the pending request.
4. Select **Preview** for the quote, then expand Finance under **Submitted task forms** to inspect its attachment. You can stop here without approving the request.

[![Reviewer checking two line items, their total, a quote and a finance receipt. Form labels are defined in Chinese in this example.](/images/guides/approval-lines-en.png)](/images/guides/approval-lines-en.png)

In a custom client, read quote IDs from `form.values.quote` on the workflow document. For proof of payment, find the visible Finance entry in `taskForms`. Use its `form.id` as `entryId`, `proof` as the field and an ID from `form.values.proof`. Both fields contain arrays of IDs.

```ts [attachment.ts]
import { api } from "@/api/client"

export function readAttachment(
  instanceId: string, field: string, fileId: string,
  taskId?: string, entryId?: string
) {
  return api.workflowInstanceFormAttachment({
    body: { id: instanceId, field, fileId, taskId, entryId }
  })
}
```

The response is a Blob. Pass the current `taskId` when handling a task. Omit `entryId` for the main form. If the field is hidden, masked or the file belongs to another entry, refresh the document and check access. The general file center cannot download form attachments.

### Review a linked order {#order-review}

[Set up an order reference](../form/forms#business-reference). Start a price review with a test order priced at 12.50 and a quantity of 3. After submission, change that same test order to 29.00 and 5 units in your test environment. As a reviewer with access to the order, open the pending review in the workbench.

[![The reviewer sees the original price and the current quantity](/images/guides/business-reference-en.png)](/images/guides/business-reference-en.png)

- **At submission** keeps the original order number and unit price. The review shows 12.50. A new selection shows 29.00.
- **Live** reads the quantity when the review opens. It now shows 5. Multiplying the historical price by a live quantity would give the wrong original amount.
- **Access changes** hide the reference if the order is disabled, deleted or no longer accessible. Hiding the price column also hides the historical price. If an order changes between selection and submission, select it again. Approval leaves the order unchanged.

### Require a payment reference only at Finance {#node-required}

The screenshots use English controls with a Chinese example form. Look for **财务核验** (Finance) and **打款流水号** (bank reference). These labels come from the workflow and form you design.

A bank reference may arrive after the requester submits a payment request. Keep the reference on the **main form** and require Finance to enter it before approval. Receiving can proceed independently. For a separate receipt from each reviewer, use a task form instead.

1. In Form definitions, create a purchase payment request. Add single-line inputs for purpose, payment method and bank reference. Give the reference the key `receipt` and leave it optional. To follow the example, show it only when the payment method equals `银行转账` (bank transfer).
2. Bind the saved form version to a workflow. On the Finance step, open **Form field permissions**, choose **Editable** for the reference and select **Required here**. Leave the Receiving step unchanged. Publish and start a bank transfer request without a reference.

[![Setting the bank reference to Editable and Required here on the Finance step](/images/guides/node-required-config-en.png)](/images/guides/node-required-config-en.png)

3. In the approval workbench, open the pending Finance task. Click **Approve** with an empty reference to see the validation message. Enter `BANK-873`, approve and confirm. Open the completed task to check the reference on the main form.
4. Start a cash request. With the visibility rule above, the hidden field is no longer required. If an administrator revokes access to a required field that would otherwise be visible, approval is blocked. Reviewers can still return or transfer the task.

[![The Finance task shows a validation message below the empty bank reference](/images/guides/node-required-task-en.png)](/images/guides/node-required-task-en.png)

**Constraints.** Requiring a field disables automatic approval when no reviewer is available and prevents skipping repeat reviewers. Parallel branches cannot edit the same field. Switching the field to read-only, masked or hidden clears the step requirement. Changes apply to new workflow versions.

Add the following properties to the approval node. A custom client should fetch the document with `taskId`, use the effective `required` flag in `form.fields` and check `form.fieldStates`. Submit the bank reference in `values.receipt`. Send separate task form answers in `taskValues`.

```json
{
  "fieldPermissions": { "receipt": "editable" },
  "requiredFields": ["receipt"],
  "empty": "stop",
  "skipRepeated": false
}
```

## 4. Integrate a custom client

The built-in workbench already handles the steps above. For a custom admin view, [sync the API types](../backend/contracts) and use the generated client in `admin/src/api/client.ts`. The examples below run inside the admin project's `src` tree.

### Choose the right ID

| Source | Destination |
| --- | --- |
| Form definition row's `id` | Use as `formDefinitionId` or `taskFormId`. This identifies a specific revision. Do not send the text `v1`, a form code or a submission ID |
| Pending task's `instanceId` | Use as `id` when reading the document |
| Pending task's `id` and `version` | Pass `taskId` to open the editable step. Send the task's own `id` and `version` on approval |

### Read an assigned task

```ts [inspect-task.ts]
import { api } from "@/api/client"

export async function inspectTask(instanceId: string, taskId: string) {
  const { data } = await api.workflowInstanceDocument({
    body: { id: instanceId, taskId }
  })
  return {
    main: data.form?.values,
    pending: data.taskForm,
    history: data.taskForms ?? []
  }
}
```

`main` holds the request. `pending` describes the form to complete. `history` contains only the responses the caller can read. Omitting `taskId` opens a read-only view. Honor `fieldStates`. If `blocked` is true, disable approval and ask an administrator to check access to required fields.

### Submit a storage location

```ts [record-location.ts]
import { api } from "@/api/client"

export async function recordLocation(
  taskId: string, location: string, requestKey: string
) {
  const { data: task } = await api.workflowTaskInfo({ body: { id: taskId } })
  if (task.status !== "pending" || task.nodeId !== "warehouse") {
    throw new Error("Expected a pending warehouse task")
  }
  return api.workflowTaskApprove({
    body: {
      id: task.id, version: task.version,
      taskValues: { note: location }
    }
  }, { headers: { "Idempotency-Key": requestKey } })
}
```

Generate a `requestKey` once with `crypto.randomUUID()` when the reviewer confirms. For a retry of the same request reuse the exact body and key. On `409`, reload the task before making a new decision. The node ID `warehouse` comes from the example below. Substitute the actual ID when using a visual design.

Send the step's answers in `taskValues`. Put any permitted edits to the main form in `values`. **Send one approval request.** The server saves the answers and advances the workflow in one transaction. No separate form submission is needed.

::: details Build the same workflow in TypeScript
Pass the three form revision IDs and the reviewer IDs to `purchaseFlow(forms, users)`. Put the result in the `data` field of `POST /admin/workflow/definition/add`, then publish the saved draft. Only the final step enables `reviewForms`.

```ts [purchase-flow.ts]
import type { components } from "@/api/schema"

type Node = components["schemas"]["WorkflowNode"]
type Definition = components["schemas"]["WorkflowDefinitionInput"]

export function purchaseFlow(
  forms: { main: string; finance: string; warehouse: string },
  users: { finance: string; warehouse: string; review: string }
): Definition {
  function step(id: string, name: string, user: string): Node {
    return {
      id, name, type: "approve",
      actor: { type: "users", ids: [user] },
      mode: "all", empty: "stop", skipRepeated: false,
      rejectTo: "applicant"
    }
  }

  return {
    name: "采购会审", category: "采购", description: "按部门独立填写",
    formDefinitionId: forms.main,
    designer: {
      schemaVersion: 1,
      nodes: [
        {
          id: "parallel", type: "parallel", name: "部门会审",
          branches: [
            {
              id: "b_fin", name: "财务",
              nodes: [{
                ...step("finance", "财务核验", users.finance),
                taskFormId: forms.finance
              }]
            },
            {
              id: "b_wh", name: "仓库",
              nodes: [{
                ...step("warehouse", "仓库登记", users.warehouse),
                taskFormId: forms.warehouse
              }]
            }
          ]
        },
        { ...step("review", "复核", users.review), reviewForms: true }
      ]
    }
  }
}
```
:::

## Troubleshooting

| Symptom | Check |
| --- | --- |
| No blue form section | Open your current pending task. Verify that its published version has a form bound to this step. The final reviewer has no new form to fill |
| A response is missing | Check the position of the final step, the review switch and field visibility |
| The submissions list has no Finance entry | Open the approval document. Task responses belong to the workflow and do not appear as standalone submissions |
| Both branches need to edit the same main field | Record separate answers and reconcile them after the merge to avoid concurrent writes |

See also [Workflows](../workflow/workflow) · [CMS review](../cms/approval) · [Endpoints and permissions](../reference/api#workflow)
