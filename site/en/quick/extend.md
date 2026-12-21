# 5.5 Extend the device register

## Add a location

Keep a device created before the migration. Append this entry to `fields` and [preview the change](../generator/updates). Existing rows need to allow an empty value.

```json
{ "property": "location", "column": "location", "type": "string", "label": "位置", "length": 80, "nullable": true }
```

Add `location` to `pageQuery.keyWords`. Set two different locations and check [filtering](../backend/pagination). Confirm the old record remains editable.

## Extend one feature at a time

|Feature|Implementation|Check|
|---|---|---|
|Repair state|Add a separate field and [dictionary](../system/settings) for pending, in progress and repaired|Switch locale and filter without changing enabled|
|Repair action|Give the endpoint a DTO and permission, then add a [row action](../components/columns)|Double clicks create one request and stale edits fail|
|Access|Keep `dataScope: true` and configure [roles](../permission/access)|A different organization cannot read, download or restore|
|Bulk entry|Choose number and name for [Excel](../data-tools/excel)|Stop duplicates in preview and restrict exported fields|
|Retirement|Register the [approval source](../workflow/business) and snapshot|Rejection leaves the device intact and retries are safe|
|Read tools|Explicitly register a [business MCP resource](../mcp/mcp-development)|Check the original client loses access after revocation|

Ask your assistant for one row at a time, including new permissions and recovery steps.

## Try permissions on a second module

In another [clean workspace](./prepare), open `server/.agents/skills/jim-crud/references/customer.json`. The customer module defines `code`, `name`, `phone` and `enabled`. Phone defaults to `masked` with the `phone` rule. Codes are unique per tenant. Review the plan in the new backend.

```bash
pnpm jim plan .agents/skills/jim-crud/references/customer.json
pnpm codegen .agents/skills/jim-crud/references/customer.json --preview --json
```

Substitute that path in [generation and registration](./generate). Verify the fingerprint and enable the module in both test packages. Use the same code in two tenants with different names and phone numbers. Grant a reader only `crm:customer:page` and `crm:customer:info`.

|Action|Expected result|
|---|---|
|Add a duplicate in the same tenant|The request fails. The other tenant's row is unchanged.|
|Search by name and view details as the reader|The list, detail and network response mask the number. Searching by the raw number finds nothing.|
|Call export directly as the reader|The response is 403. An administrator's CSV contains only that tenant's records.|
|Edit, delete and restore|Use the version returned by the recycle bin. Edited values survive.|
|Change languages during a search|Registered column and form labels change. Search text stays in place.|
|Disable the reader role and search from the old tab|Access is denied and the old list disappears.|

For an assistant review, submit only synthetic examples. See `admin/src/components/Crud/useCrud.ts` and `server/src/modules/codegen/module-spec.ts`.
