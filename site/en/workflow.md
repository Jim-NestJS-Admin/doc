# Workflows and approvals

**Try it** · [Tutorial: multi-form approvals](./node-forms) walks through a purchase request from submission to final review.

## Turn a saved form into a task

1. Prepare a [purchase request form](./forms) and a test reviewer. Open **表单与流程 → 流程管理 → New workflow**.
2. In workflow settings, enter 采购会审. Choose a custom form and select the purchase form version. Click the approval node and assign the reviewer. Start with one review node.
3. Check the workflow and save a draft. Publish only in a prepared test tenant. Check the version, source and status in the list.

[![Published purchase workflow with version and approval source](/images/guides/workflow-en.png)](/images/guides/workflow-en.png)

**Check your result.** Start an application in the workbench and ask the reviewer to check the reason under pending tasks. Check publication and who may start it if missing. The parallel example follows below.

## Choose the source

In Forms and workflows → Workflow management, create a workflow and select the source of the request.

| Use case | Source | Start from |
| --- | --- | --- |
| Leave or procurement | A version of a custom form | Approval workbench → New application |
| Existing article | Business document → CMS content | The draft, after binding the workflow to the site |

## Route requests

For example, assign leave requests to the supervisor and add another role when the duration exceeds three days. Branch on the days field and provide a default route. Verify supervisor assignments and role membership. For multiple reviewers choose sequential, unanimous or any-one approval. Add observers as CC recipients.

Validate and publish the workflow version. Each document route must include approval. Requesters cannot pick reviewers at runtime for this source. See [CMS review](./approval) for site binding and document access.

## Start a leave request through the API

Publish a workflow bound to a leave form in your test tenant. Assign a specific reviewer. Replace `456` with the **published workflow ID** and send this body to `POST /admin/workflow/instance/start-application` with a unique `Idempotency-Key` header.

```json
{
  "definitionId": "456",
  "values": { "reason": "Annual leave", "days": 2 }
}
```

Keep `data.id` as the instance ID. This request also creates the main submission. If departments need separate inputs, choose a task form on each step as shown here.

![Choose a task form revision and check its required fields](/images/workflow/settings-en.png)

## Check the outcome

Save an ordinary request as a draft or submit via `start-application`. Open it in the reviewer's pending list and inspect fields, current node and history. The requester tracks it under My applications. If the queue is empty, check which branch matched and who was assigned before submitting again.

## Developer example

List workflow definitions. For submitted applications, open the workbench.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.workflowDefinitionPage({
  body: { page: 1, size: 20 }
})
console.table(data.list.map(({ name, revision, status }) => ({ name, revision, status })))
```

[Requests and permissions](./api#workflow)
