# Review CMS content

## Configure review

1. Create a review form with a visible text field named `title`. For more context, add `slug`, `locale`, `summary` and `body`.
2. Bind the form in workflow management, assign a reviewer, set the submitted fields to read-only and publish the workflow.
3. Select the intended site in the content workspace. Open review and delivery, select the published workflow and save. An unbound site may publish immediately. Verify on a separate test site first.

## Follow a submission

| Action | Expected result |
| --- | --- |
| Editor submits for release | The revision enters review and is locked for editing |
| Reviewer approves | The worker verifies the result and releases immediately or at the scheduled time |
| Reviewer returns the draft | The editor revises and resubmits. The previous live version remains available |

Review and publication run in different modules. If approval is complete but the site looks unchanged, check the scheduled time, publication worker, site and locale.

## Reference an original revision

::: tip Version availability
This option requires both the admin and backend versions that support CMS content references. Otherwise use the title field above.
:::

Place a visible CMS content reference on the review form. The server binds the exact locale and revision on submission. The review view checks current CMS permissions and keeps the original revision when the content changes. In a regular form, select content manually. If the draft changes before submission, select the latest revision again. Historical versions require content detail access.
