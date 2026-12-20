# Fields, defaults and data scope

## Two defaults for one switch

Locate `enabled` in the [device specification](../quick/generate).

```json
{
  "property": "enabled",
  "column": "enabled",
  "label": "启用",
  "type": "boolean",
  "defaultValue": true
}
```

A database default applies only when the insert omits the value. A switch can initialize itself to `false` before interaction. In the preview check for a database default of 1 and `enabled: true` in `addDefaults` or the approval page's `adapter.addDefaults`. Use a boolean value.

## Check data scope

1. Enable `scopeEnabled` and grant different organization scopes to two test operators.
2. Create one device with the default on. Turn the second one off and rename it. Reload and check both values.
3. Search by number with an out-of-scope role and check both list and details. Keep hidden values out of custom cells.
