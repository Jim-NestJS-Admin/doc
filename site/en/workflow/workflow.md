# Workflows and approvals

**Try it** · [Tutorial: multi-form approvals](../examples/node-forms) walks through a purchase request from submission to final review.

## Turn a saved form into a task

1. Prepare a [purchase request form](../form/forms) and a test reviewer. Open **表单与流程 → 流程管理 → New workflow**.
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
| Review an existing order | Business document → sample order | Business modules → Test orders → Submit |

## Review an existing order

Use a [business reference](../form/forms) to mention an order on a purchase request. Use a document workflow to lock the order and update its approval status. The order already contains the price and quantity, so you can skip the form designer.

1. **Prepare access.** Apply migration `OrderApproval1814906215539` and sync menus when upgrading. The requester needs order list, detail, submit and workflow start permissions. The reviewer needs task access and permission to read this order and its pricing fields.
2. **Publish a workflow.** Under Workflow management → New workflow → Settings, choose Business document → sample order. Name it Order review, add an approval step, assign a reviewer and publish it. New submissions use the most recently published order workflow in this tenant. Existing reviews keep their original version.
3. **Submit.** Open Business modules → Test orders. Click Submit on an enabled order. Check the workflow version, order number, unit price and quantity before confirming. Use View review to follow progress.

   [![Review PO-2026-002 before submission](/images/guides/order-submit-en.png)](/images/guides/order-submit-en.png)

4. **Check the values.** In the approval workbench, open the pending task and check Business document. If the snapshot is unavailable, check the reviewer's record scope and field permissions.

Two orders were submitted in this demo. The screenshot below shows the remaining pending order, `PO-2026-001`. Always match the order number before approving.

[![Checking the order number, price and quantity at submission](/images/guides/order-approval-en.png)](/images/guides/order-approval-en.png)

| Action | What to check on the order |
| --- | --- |
| Final approval | The order stays locked against edits and deletion. Its enabled flag stays unchanged. |
| Rejection or withdrawal | Edit and submit again from the order list. The earlier review retains its snapshot. |
| Writeback fails | The task action rolls back. Refresh the task and the order before retrying. |

### Submit from a custom page

Use the generated admin client with the order ID and version from the list. Generate one request key with `crypto.randomUUID()` per submission. Reuse it for an identical request after a timeout. On a version conflict, reload and verify the order.

```ts
import { api } from "@/api/client"

async function submitOrder(id: string, version: number, requestKey: string) {
  const { data: plan } = await api.orderTestReviewPlan()
  if (!plan.definitionId) return
  const { data } = await api.orderTestSubmit(
    { body: { id, version, definitionId: plan.definitionId } },
    { headers: { "Idempotency-Key": requestKey } }
  )
  return data.instanceId
}
```

To add another document type, follow the registration in `server/src/modules/order/service.ts`. Expose only approved fields and check detail permissions again for historical snapshots. Use the workflow transaction's `EntityManager` and verify tenant, instance and record version before updating the status. Replaying a result must have no effect, and an earlier instance must never overwrite a later review.

## Route requests

For example, assign leave requests to the supervisor and add another role when the duration exceeds three days. Branch on the days field and provide a default route. Verify supervisor assignments and role membership. For multiple reviewers choose sequential, unanimous or any-one approval. Add observers as CC recipients.

Validate and publish the workflow version. Each document route must include approval. Requesters cannot pick reviewers at runtime for this source. See [CMS review](../cms/approval) for site binding and document access.

See [Require a payment reference only at Finance](../examples/node-forms#node-required) to make a field mandatory at a single step.

## Control transfers, rejection comments and deadlines

Finance should handle the request personally, explain a return and finish within an hour.

1. Open a draft in Workflow management, or create a new revision. Choose the Finance approval step and open **Advanced settings**.
2. Turn off **Allow manual transfer** and turn on **Require a comment on rejection**. Approval still validates the main and task forms. Old revisions allow manual transfer and have optional comments.
3. Set a 60-minute timeout with a reminder 10 minutes before the deadline and two extra reminders 15 minutes apart. Check and publish the revision.
4. Submit a request. A task assigned at 09:00 receives a reminder at 09:50 and is due at 10:00. Extra reminders run at 10:15 and 10:30 if still pending. Completion or cancellation stops them. Missed intervals are skipped after downtime.
5. Open the task from the inbox or workbench. Look for **Due soon** in the last 30 minutes and **Overdue** after that. Transfer is hidden. Returning without a reason should focus the comment. Automatic escalation to a supervisor is independent of manual transfer and has no repeat option.

**Why is the overdue task still in my inbox?** If you chose automatic escalation, check the timeout entry in the approval history. Suppose Alex belongs to the purchasing review group but Alex’s supervisor does not. If applicants can only pick reviewers from this group, the task stays with Alex. The system sends Alex one reminder and records that no eligible supervisor was available. Check the reporting relationship, account status and candidate pool. The supervisor must be eligible and cannot already be assigned to the same step. Changing the pool later does not rerun a completed timeout.

**A deadline passed without a reminder. What should I check?** Verify that the published version used by the request has reminders enabled. Check the approval history and inbox. If there is no timeout entry, ask an operator to filter server logs by `tenantId`.

- `workflow.timer.tenant_failed` means the tenant lookup or timer claim failed. Check the tenant directory and database connection. Other tenants continue to be scanned.
- `workflow.timer.retry_failed` means the system could not save the next retry time after a task failed. Use `timerId` to investigate the database error. Unfinished work becomes eligible again when the original 60-second lease expires. There is no need to submit a new request.

**How do I check that I have the right request?** When several requests share a title, check the title and instance number in the approval or return dialog. In “Purchase request · #302”, 302 identifies the workflow instance. Choose **Cancel** to edit the comment. If the workbench asks to discard changes, cancel the switch to keep your comment. Switching organizations or losing permission closes the pending action. Reopen the task in the current organization to check it again.

**Review overdue platform tasks before upgrading.** The scheduler checks the platform (tenant `0`) separately from business tenants. If a previous version skipped timers for platform tasks that are still open, overdue tasks may now trigger reminders or supervisor transfers under their original rules. Review these tasks and timeout settings first.

Apply migration `WorkflowDeadline1814906215540` to populate deadlines on existing pending tasks from their timers. The following approval node properties use minutes.


```json
{
  "allowTransfer": false,
  "requireRejectComment": true,
  "timeout": {
    "minutes": 60,
    "action": "remind",
    "advanceMinutes": 10,
    "repeatCount": 2,
    "repeatMinutes": 15
  }
}
```

## Calculate a leave duration

1. Drag **Duration** into the form designer. Set the key to `period` and make it required. This control includes both dates. To allow corrections, enable **Allow adjustments** and grant edit access to the field.
2. Choose **Monday to Friday**. Enter Friday 2026-12-18 through Monday 2026-12-21. Change the two calculated days to 1.5 and enter a reason. Resetting or changing the dates discards the adjustment.
3. Publish and bind this version. Give reviewers read-only access to inspect the result or edit access to change the range and adjustment. Keep the field queryable for routing.

![Adjust a duration and explain the change](/images/guides/workflow-period-en.png)

| Mode | Example | Result |
| --- | --- | --- |
| Calendar days | Friday through Monday inclusive | 4 days |
| Monday to Friday | Same dates, excluding weekends | 2 days |
| Hours | 23:15 to 01:45 the next day | 2.5 hours |

Adjust days in half-day steps. Hours use the entered wall times with minute precision and round to two decimals. A weekend alone counts as zero weekdays. Time zones, breaks, public holidays and shift calendars are outside this calculation. Conditions use `total`. The server recomputes `automatic` and rejects inconsistent values or a missing reason.

```json
{"period":{"start":"2026-12-18","end":"2026-12-21","automatic":2,"adjusted":1.5,"total":1.5,"reason":"Half day on Friday"}}
```

For attendance, select this required, visible field as the start date and avoid linkage targets. Attendance records use the two dates. Adjustments affect the form and subsequent routing only. The separate date picker setup below remains supported.

## Validate a decision and handle its event

Select a manual approval step and open **Advanced settings → Node hooks**. Choose **Require a comment on approval** and **Log approvals and rejections**, then save and publish. Start a new request. A blank approval comment should block the action. Add a comment and try again. Disable automatic approval and skipping repeated approvers.

![Choose a pre-approval check](/images/guides/workflow-hooks-en.png)

Import `WorkflowModule`, inject `WorkflowNodeHooks` into your provider and register a versioned key in `onModuleInit`. Keep old handlers registered while older instances are active. The designer reads available handlers through `workflowDefinitionHooks`.

```ts
this.hooks.register({
  key: 'review.note.v1',
  phase: 'beforeApprove',
  title: '审批意见至少五字',
  titleEn: 'Require five characters',
  run: async ({ comment }) => {
    if (comment.trim().length < 5) throw crudErrors.badRequest('Explain your decision')
  }
})
```

`beforeApprove` runs before a manual approval advances. `afterDecision` runs after an approval or rejection is saved, before commit. Each task can trigger the handler, including individual reviewers. Throwing rolls back the decision. Use the second argument, `manager`, to save a business outbox record in the same transaction. Deduplicate by task ID, round and hook key. Keep HTTP calls outside the transaction. Transfers, consultation replies, recalls and parallel rework do not trigger these decision hooks. Cross-form subprocesses with node-required parent fields cannot be selected. Mark fields as required on the separate form itself.

## Record leave after approval {#record-a-day-of-leave-after-approval}

1. On the main form, add **Start date** (`leaveDay`) and **End date** (`leaveEnd`). Use visible, required date pickers with the `YYYY-MM-DD` format. Keep both fields out of linkage targets. For single-day requests, add only the first field.
2. Bind the form to a workflow. Under **Record leave on approval · Start date**, select **Start date**. Then select **End date** under **Leave end date (optional)**. Leave the second selector empty for single-day recording. Clearing the first turns off recording. Require human approval on every path, stop if no approver is available and disable repeated approver skipping.
3. Publish the workflow and request leave from **2028-02-29** through **2028-03-03**. Both dates count. The system records one interval per approved request using the final dates. An earlier end date blocks submission, resubmission and approval.
4. After final approval, open the document. If it shows **Leave pending entry**, wait a few seconds and click **Refresh leave status**. Once the worker succeeds, the label changes to **Leave recorded** and the button disappears. Refreshing only reads the status. It cannot create another entry. If it stays pending, check the notification worker and database migrations.

**Still pending?** Filter server logs by `tenantId` and `notify.consume.failed`. Check the attendance write and the other events in that tenant’s batch. After fixing the cause, wait for the next retry and refresh the document. You do not need to submit the request again. The batch rolls back together. Other tenants’ inboxes and already queued deliveries can still proceed. For `notify.tenant.failed`, check tenant lookup and channel delivery.

**Upgrading an existing installation?** Apply `AttendancePeriod1814906215543` before starting the new server and workers. Existing single-day workflows need no changes. Rollback is blocked if a leave record or workflow event contains an end date. Returns and withdrawals create no entry. Retries are deduplicated by tenant and instance. This feature does not calculate workdays, pay or leave balances.

For a date range, merge these properties into the existing `designer` object.

```json
{
  "attendanceDateField": "leaveDay",
  "attendanceEndDateField": "leaveEnd"
}
```

## Choose reviewers from an eligible pool

For a panel of three with two approvals required, open an approval node in a form workflow.

1. Let the applicant select reviewers. Under **Candidate pool**, choose specific members and select three reviewers. For a role pool, membership follows the applicant's organization and role grants. Existing workflows default to all available members.
2. Choose parallel approval, enable **Use an approval threshold** and enter **2**. This disables skipping and stops assignment if there are too few reviewers. To always invite all three, assign the members directly.
3. Publish and start a request. Choose at least two reviewers. If you choose three, the second approval cancels the remaining task. An earlier rejection returns the whole request. Each reviewer counts once.

**What if a reviewer leaves the panel?** Suppose you selected two reviewers and one later left the group. Reopen the request in **My drafts**. The eligible reviewer stays selected and you see **Select 1 more**. Choose a replacement and wait for the preview to update before starting the request.

- If an older draft says the saved reviewer list could not be restored, check each step, reselect the reviewers and save the draft. Opening the draft alone does not overwrite it.
- If too few reviewers are available, save the draft and ask an administrator to check the group membership. Click **Refresh** after the change and complete your selection.
- If the preview fails, click **Retry**. The main form keeps your edits. Save the draft before switching organizations. Switching organizations or losing permission to start requests clears the editor.

When calling `POST /admin/workflow/instance/draft-save`, use the IDs of applicant-selectable nodes as keys in `selections`. For example, `{"panel":["12"]}` saves one reviewer so you can choose the second later. Each node accepts up to 50 unique member IDs as strings. An empty array is valid in a draft. Starting the request still requires enough reviewers.

Eligibility is checked at start, assignment and transfer. Replace the sample IDs with enabled members in the same tenant.


```json
{
  "id": "panel",
  "name": "Panel",
  "type": "approve",
  "actor": {
    "type": "self_select",
    "candidateType": "users",
    "ids": [
      "10",
      "11",
      "12"
    ]
  },
  "mode": "all",
  "minApprovals": 2,
  "empty": "stop",
  "skipRepeated": false,
  "rejectTo": "applicant"
}
```

## Route a request by member and department

Suppose a project needs approval from its project owner and then the head of the selected department. The requester makes both choices on the main form.

1. Add two required, visible, single-line text fields named `owner` and `department`. Keep them free of conditional rules, generated codes and data references.
2. On the first approval step, let the requester select the reviewer. Choose **Form member · named users**, bind the owner field and select eligible members. Use **Form member · by role** to restrict candidates by role instead.
3. On the next step select **Form department · department head**, bind the department field and choose the allowed departments. Check that each department has an active head. Save and publish.
4. Start a request. The fields become searchable single-choice lists. In this example Alex Chen reviews first. The head of Operations reviews next, even if the requester works in a different department.

[![Pick one member and one department on the main form](/images/guides/workflow-routing-en.png)](/images/guides/workflow-routing-en.png)

Bind each field once. Reviewers cannot edit routing fields, transfer the task, skip it automatically or set a quorum. If a member becomes unavailable or the department has no active head, choose again or contact an administrator. Saved drafts do not silently select replacements.

Here is the second node's `actor`. Replace the IDs with departments in your tenant. Set `allowTransfer: false`, `empty: "stop"` and `skipRepeated: false` on the node. Send `"32"` in `values.department` and omit this node from `selections` when starting the request. The server reads the submitted form and rechecks eligibility.

```json
{
  "type": "self_select",
  "candidateType": "orgs",
  "field": "department",
  "ids": [
    "32",
    "47"
  ]
}
```

## Recall your approval or restart parallel review

**Approved a request too soon?** Open **Processed by me**, select the task you approved and check the deadline. Enter a reason and choose **Recall approval** within 10 minutes. Check the request ID and confirm. The next task closes. Open your new pending task, correct any editable fields and approve again. The applicant does not need to resubmit.

[![Check the request number and the effect on the next task](/images/guides/workflow-recall-en.png)](/images/guides/workflow-recall-en.png)

Only the reviewer who approved the task can recall it. The next step must still be untouched. The option disappears at the deadline, after a transfer or after the next decision. **Withdraw** ends a request and belongs to the applicant.

**Need another team review?** Suppose a lead reviews a request, Finance and Legal review in parallel, then a director signs off. Open the pending task, explain what needs checking, choose **Restart parallel review** and verify the destination.

| Your current step | What happens after confirmation |
| --- | --- |
| Finance or Legal | Open tasks in the group close. The lead reviews first, then both branches get fresh tasks. |
| Director immediately after the join | Both branches restart directly. The director must wait for both new decisions. |

[![Review the destination before restarting the parallel branches](/images/guides/workflow-rework-en.png)](/images/guides/workflow-rework-en.png)

The history keeps the previous round, attachments and comments. Saved main form changes are retained. Unsaved edits are discarded. Previous decisions do not count toward the new review. Canceled tasks and timers cannot complete it.

### Enable and verify

1. Sync the approval workbench menu and grant **Recall approval** (`workflow:task:recall`) and **Restart parallel review** (`workflow:task:rework`) separately as needed. Reviewers also need access to the request and task details.
2. Use a main form workflow. Use single named reviewers or the applicant for the linear steps before the group and the step just after it. Use manual approval steps within each branch. Stop if a reviewer is missing and turn off automatic skipping. The path being restored cannot contain copies, conditions, earlier parallel groups, task forms, collaboration or delegation. Business documents and subprocesses are excluded.
3. Open the specific task. Use `recallUntil` or `reworkTarget` from the document response to decide which action is available. Send the task and instance versions together. On HTTP 409 refresh the detail before making another decision.

```ts
const body = {
  id: task.id,
  version: task.version,
  instanceVersion: detail.instance.version,
  comment: reason.trim()
}
const options = { headers: { "Idempotency-Key": crypto.randomUUID() } }
if (action === "recall" && detail.recallUntil) {
  await api.workflowTaskRecall({ body }, options)
} else if (action === "rework" && detail.reworkTarget) {
  await api.workflowTaskRework({ body }, options)
}
```

## Resubmit a comment to the reviewer who returned the request

Suppose a department lead approved your request and Finance wants an explanation. Enable **Return to rejecting reviewer for comments only** and publish a new form workflow version. Assign one named member per step, stop on missing reviewers, disable skipping and omit task forms.

- Open the returned request as its applicant, add a comment and resubmit. If the request contains no form edits, Finance receives a new task. Old tasks cannot be reused.
- Change the purpose from “Travel” to “Conference” and click **Resubmit**. The dialog explains that approval will restart. Click **Cancel** to keep editing. Restore “Travel” and leave all other fields unchanged to submit only your comment. When calling the API directly, any field in `values` restarts approval, even if its value is unchanged.
- Choose **Withdraw** to end the request. Unsaved form edits are discarded. You can still withdraw after a failed preview once all uploads and previews have finished. If another window has already processed the same version, refresh and check the status before acting again.

Restarting is the default. Conditional, parallel, multi-reviewer, task-form and direct business workflows retain their existing routes. Set this property in an eligible `designer` object.


```json
{
  "resumeRejected": true
}
```

## Request sign-off or advice

Suppose an operations lead needs legal review. Assign one named reviewer, enable **Allow sign-off and consultation** and allow transfers. Keep the main form read-only. Do not attach or review task forms, skip repeated approvals or escalate on timeout.

- Choose **Request sign-off** to require legal consent. After sign-off, the original reviewer still needs to approve. A rejection returns the request to its applicant.
- Choose **Consult** for advice only. A reply creates a task for the original reviewer. The consulted member cannot reject or decide the request.
- Each node permits one invitation per round. You cannot invite yourself or the applicant. The invited reviewer cannot transfer the task. Invitations require transfer permission. Choose someone with task handling permissions.

The member picker explains why you and the applicant cannot be invited. Select a colleague, then choose **Request sign-off** or **Consult** in the picker to send the invitation. A consulted colleague must enter a comment before choosing **Send reply**. No approval or rejection is needed.

The following properties belong to the approval node. The transfer API accepts `collaboration` set to `sign` or `consult`. Omit it for a normal transfer.


```json
{
  "allowTransfer": true,
  "allowCollaboration": true
}
```

## Delegate new tasks while away

1. As the workflow administrator, enable **Allow leave delegation** on a top-level approval step with one named reviewer. Allow transfer, stop on missing reviewers and use a read-only form. Disable skipping, collaboration, task forms and prior form review. Publish the revision.
2. As the reviewer, open **Approval workbench → Leave delegation**. Choose a colleague with approval permissions and a period within the next 90 days. Save and confirm. This setting is scoped to your current organization.
3. Check the history of a new request. Tasks stay with the owner if the delegate is disabled, lacks permissions or submitted the request. Delegation never follows a second hop.
4. To end it early, reopen the dialog and click **Stop delegation**. Tasks already assigned stay with the delegate.

On phones, select **Start** and **End** separately. On desktop, use the date range picker. For example, select 09:00 to 18:00 next Friday for a day off. The end must come after the start and be within the next 90 days. If the start time has passed while you were reviewing the confirmation, choose a new time and save again. You can stop delegation without changing the dates.

Switching organizations, signing out or leaving the workbench discards unconfirmed changes. Reopen **Leave delegation** in the intended organization to check the delegate and dates.

Read the current version via `POST /admin/workflow/task/delegation`. Send that version, `enabled: true`, `delegateId` and millisecond timestamps `startsAt` and `endsAt` to `POST /admin/workflow/task/save-delegation`. To stop, use the following body with the current version.


```json
{
  "version": 1,
  "enabled": false
}
```

## Reuse a published linear workflow

Suppose contract and purchasing requests both need compliance review. Create and publish a linear **Compliance** workflow first. Bind the contract workflow to the exact same form revision and select **Compliance** under **Final subprocess**. Save, publish and check the steps in a request.

- The additional steps run on the same request with its access controls, history and transaction. Only final compliance approval completes the request. Resubmission starts at the beginning.
- Disabled options show the reason next to the name. You cannot select another revision of the same workflow or nest a workflow that already has a subprocess. If you see “Unavailable or inaccessible option”, check whether you can view that revision.
- Suppose a purchase workflow draft uses Compliance v1 (Alex). Publishing Compliance v2 (Sam) before publishing that draft leaves the draft on v1. To switch to Sam, revise the purchase workflow, select Compliance v2 and publish. New requests use v2. A rejected request originally sent through v1 starts again from the beginning of its original workflow and still uses v1.
- Use one linear child. Nesting, self-references and direct business documents are excluded. The child cannot include branches, repeated approval skipping, task-form history review, independent attendance recording or resume-on-return.

Pass the published version ID inside the parent's `designer`. Send only the parent's own nodes. The server appends the steps from the pinned revision.


```json
{
  "subprocessId": "42"
}
```

### Have a child reviewer complete a different form

For a purchase request with a separate compliance checklist, create a checklist with a required review note. Publish a one-step workflow bound to it. Assign a single named member or the requester and stop if no reviewer is available. Leave delegation, collaboration, form-based routing and additional task forms off for that step.

In the purchase workflow, select the revision marked **Separate form** under **Final subprocess**. Save and publish. The requester fills in only the purchase request. After the parent approvals, the reviewer opens the pending task, completes the checklist and approves.

[![Select a pinned revision with its own form](/images/guides/workflow-checklist-en.png)](/images/guides/workflow-checklist-en.png)

The checklist starts blank and the separate step hides the parent fields. Matching field names never overwrite the original request. Submit the review in `taskValues`. Access to the saved result follows task-form history permissions.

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

[Requests and permissions](../reference/api#workflow)

## Review safeguards and recovery {#review-guards}

The [supply template](../examples/starter#supply-request) prohibits self-approval by default. On other workflows, select Prevent self-approval in the approval node's validation hooks and publish a new revision. Choose another authorized reviewer. Assignment or transfer to the applicant is blocked.

- After a permission change, check account status, task and document access, organization scope and field visibility. Once access is restored, reload the task and verify its version.
- After a connection interruption, retry the same payload with the same idempotency key. Only one competing decision can succeed. On HTTP 409, refresh progress and check who acted.
- A validation or write-back failure rolls back the transaction. Check the bound instance, document version and submitted items. To change the request, return it, edit it and submit again. Avoid manual status changes.

## Handover, claims and selective review {#continuity}

A supply request goes to the department for its purpose, then to the warehouse for collection details. You can transfer open tasks before a manager leaves, let staff claim a shared task, and avoid repeating an unrelated review after a correction.

### Transfer a task before a role change

1. As the organization administrator, open **Forms and workflows → Approval center → Task queues → Handover**. Check the owner, step, task ID and time.
2. Choose **Transfer**, select an active reviewer with approval permission in this organization, enter a reason and confirm. You cannot assign the applicant. The new reviewer opens **My pending tasks**. The old task is closed and its history remains available.
3. Check **Exceptions** for inactive accounts, changed roles, lost approval access or empty candidate pools. Assign a replacement there. Use **Load more** to continue scanning when a batch has no matches.
4. Each transfer affects one open task. It grants no roles or data access. For future requests, change fixed reviewers in the designer and publish a new revision.

### Let a shift team claim a shared task

Select users or roles on an approval step and turn on **Claim from pool**. Review the switch to any-one approval and the removal of automatic skipping, delegation, transfers, collaboration and timeouts. Publish the definition. A new request reaching this step creates a single unassigned task.

Open **Approval center → Task queues** or the queue icon beside **My pending tasks** in **My messages**. Candidates see a summary before claiming. Confirm **Claim** and open the task under **My pending tasks** to review it. Claiming never approves the request. If two people claim simultaneously, only one succeeds. Refresh if another person got there first. Only administrators can access the transfer tabs.

### Should the department review a corrected warehouse note?

Assign one fixed reviewer to each step. Explicitly hide the warehouse note from the department and make it visible to the warehouse. Turn off transfers and other conflicting features, enable **Recheck changed fields** and publish. Use this option for linear main-form workflows.

| Change after return | Where review resumes |
| --- | --- |
| Only the warehouse note changed and the designated manager approved | Warehouse |
| The purpose changed, or a calculated value visible to the department changed | Department |
| A changed field was not explicitly hidden or another reviewer signed | First step that cannot be reused |
| Reviewer selections were submitted again | Beginning |

The server compares validated values. It can reuse only consecutive unaffected approvals at the beginning. The rejecting reviewer always reviews again. Parallel branches, subprocesses, task forms, timeouts, hooks and comment-only resume cannot be combined with this policy. Existing workflows keep their default behavior.

### Check notification history

For an approval or copy step, choose **Inbox only** or **Inbox and configured channels**. The latter can also use WeCom when the tenant has configured it and the recipient is linked. Look for unclaimed work in the queue. A personal task notification follows a successful claim. Instance events such as completion keep their existing routing.

Open an alert in **My messages** and select **Delivery history** beside the title. The inbox shows delivery or read status. External entries show attempts, state and the next retry. Channel acceptance does not establish that a human read the message. Failures retry with exponential backoff up to one hour between attempts. Stale or inaccessible notifications are cancelled. If no external entry exists, check the node policy, tenant app and member binding.

Developers can [check the configuration with MCP or the CLI](../mcp/mcp-development#check-workflow).

## Recover tasks after a department transfer

Start a test request in the original organization. After the reviewer moves, have its administrator open the exception queue, verify the transfer flag, enter a reason and select another eligible reviewer in the original organization. The new department must not see the task. Reusing the previous task version must fail. Have the new reviewer act from their inbox and verify the history and delivery records. Check WeCom delivery separately with a designated test app and recipient.

## Diagnose approval reads

Open an application you can access in the approval workspace. Check its submission history and attachments. WorkflowDocumentReader verifies participation, field access and attachment ownership in a read transaction. If a download fails, verify the current organization and the associated record. WorkflowRuntimeService controls actions, returns, lock order and business updates. Keep attachment checks on the document path.

## Transfer and finish a support ticket {#ticket}

Create a form with a fault description and publish one transferable task with a one-minute reminder. Open it as A and keep the old page open. Transfer to B. Neither the old page nor an unrelated user should be able to finish it. Have B finish at the deadline while two schedulers scan. Check for zero pending tasks, one transfer, one completion and at most one reminder for that interval. On a version conflict, refresh and check ownership again.

Use the source checkout or include `--with-examples` in both `jim init` commands to get the optional scripts.

Retry only after confirmed rejection. If the connection drops after receipt, reconcile first. Match tenant, event and attempt so an older receipt cannot override the latest result. Run `node examples/delivery/check.mjs` in server. Expect four requests at the loopback receiver, three accepted and three effective. Real callbacks require provider-specific authentication.
