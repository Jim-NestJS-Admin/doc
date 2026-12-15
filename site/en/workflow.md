# Workflows and approvals

## Choose the source

In Forms and workflows → Workflow management, create a workflow and select the source of the request.

| Use case | Source | Start from |
| --- | --- | --- |
| Leave or procurement | A version of a custom form | Approval workbench → New application |
| Existing article | Business document → CMS content | The draft, after binding the workflow to the site |

## Route requests

For example, assign leave requests to the supervisor and add another role when the duration exceeds three days. Branch on the days field and provide a default route. Verify supervisor assignments and role membership. For multiple reviewers choose sequential, unanimous or any-one approval. Add observers as CC recipients.

Validate and publish the workflow version. Each document route must include approval. Requesters cannot pick reviewers at runtime for this source. See [CMS review](./approval) for site binding and document access.

## Check the outcome

Save an ordinary request as a draft or submit via `start-application`. Open it in the reviewer's pending list and inspect fields, current node and history. The requester tracks it under My applications. If the queue is empty, check which branch matched and who was assigned before submitting again.

[Requests and permissions](./api#workflow)
