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
