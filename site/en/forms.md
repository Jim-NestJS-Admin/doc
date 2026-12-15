# Forms and submissions

## Model a leave request

Under Forms and workflows → Form definitions, add a reason and the number of days. Give each field a stable key such as `reason` or `days`. Set required fields and numeric bounds. Try missing values and an out-of-range duration in preview.

Use `/admin/form/definition/inspect` to see which fields the server extracts and `validate` to check the rules. Call `revise` to create a new version when editing a definition in use. Existing records keep their original definition.

## Record a submission

For data collection, send this body to `POST /admin/form/submission/add`. Replace the sample ID with the current definition ID.

```json
{"data":{"definitionId":"123","values":{"reason":"Annual leave","days":2}}}
```

Check the values under Submissions. For an approval, bind the form in [Workflows](./workflow) and start an application. An existing CMS draft can go straight to document review.

[Requests and permissions](./api#forms)
