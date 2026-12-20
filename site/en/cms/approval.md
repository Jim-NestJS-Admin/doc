# Review CMS content

**Check for direct publishing first.** Select 示例官网 and open Review & delivery. The current setting allows direct publication. Do not click Publish until the workflow below is bound.

[![Publication workflow set to direct publishing](/images/guides/approval-en.png)](/images/guides/approval-en.png)

## Review a CMS revision directly

Upgrade both the admin and the server and run migration `WorkflowBusiness1814906215535`. You can review the original CMS revision without creating an approval form.

1. Create a workflow and open its settings. Enter a name and select **Approval target → Business document → CMS content**.
2. Assign a reviewer who can view the content. Open **Document fields** to see the fields available for routing. For example, route `en` to the English editor and all other languages to the duty editor. Every path needs an approval step.
3. Check the workflow, save the draft and publish the revision from the workflow list.
4. Select the intended site in the content workspace. In the review and delivery tab, choose the published revision and save. Verify on a separate test site first. An unbound site may publish immediately.
5. Save a draft under **Content**. Reopen **Review & delivery** to verify the site, workflow name and revision. On the draft row, select **Publish → Confirm**. With a workflow bound, the status changes to **In review**. Choose **View review** to track the current step.
6. In **My pending tasks**, find the review step and select **Handle**. Check the site, path, locale and revision under **Business document**. Check the assignee under **Workflow progress** and the submission time under **Approval records**.

::: warning Stop here to keep a demo pending
Opening a task does not complete it. Close the details to leave the task pending. If the last reviewer confirms **Approve**, an unscheduled revision may go live immediately. Return the draft to the applicant if it needs changes.
:::

The workflow stores a revision reference without creating a form submission. Conditions use the original title, locale, summary or translation status. The read-only view enforces CMS tenant boundaries, content permissions and custom field access. These workflows are excluded from the regular application list.

## Follow a submission

| Action | Expected result |
| --- | --- |
| Editor submits for release | The revision enters review and is locked for editing |
| Reviewer approves | The worker verifies the result and releases immediately or at the scheduled time |
| Reviewer returns the draft | The editor revises and resubmits. The previous live version remains available |

Review and publication run in different modules. If approval is complete but the site looks unchanged, check the scheduled time, publication worker, site and locale.

## Existing form workflows

Workflows with a visible `title` text field remain supported. Forms may also include `slug`, `locale`, `summary` and `body`.

Place a visible CMS content reference on the review form. The server binds the exact locale and revision on submission. The review view checks current CMS permissions and keeps the original revision when the content changes. In a regular form, select content manually. If the draft changes before submission, select the latest revision again. Historical versions require content detail access.

## Developer example

Pass the selected site ID from the workspace to inspect the binding. Do not publish if `workflowId` is empty.

Put this function in a TypeScript module under admin/src. Call it from the site settings view using the selected record ID.

```ts
import { api } from '@/api/client'

export async function checkBinding(siteId: string) {
  const { data } = await api.cmsContentConfig({ body: { siteId } })
  console.log(data.workflowId, data.hasKey)
}
```
