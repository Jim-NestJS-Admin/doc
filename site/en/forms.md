# Forms and submissions

**Try it** · [Tutorial: multi-form approvals](./node-forms) walks through a purchase request from submission to final review.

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

[Requests and permissions](./api#forms)
