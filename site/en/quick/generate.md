# 5.3 Generate the device register

For the [neutral entry](../cli/create), use the local settings below with your own project path, then return to the CLI guide.

## Enable the local generator

Finish [setup](./prepare) and check that the development database contains `sys_codegen`. In the new server's local configuration use absolute paths and your test tenant ID. Forward slashes also work on Windows. Keep generation disabled in production.

```ini
NODE_ENV=development
CODEGEN_ENABLED=true
CODEGEN_TENANT_ID=1
CODEGEN_SERVER_ROOT=/absolute/path/to/lab/server
CODEGEN_ADMIN_ROOT=/absolute/path/to/lab/admin
```

## Describe the table and form {#spec}

<span id="describe-the-table-and-form"></span>

Save this as `server/device.json`. Use a single table with a unique number per tenant, two searchable strings and an exact boolean filter. The migration creates the table. The Chinese labels match the sample and can be localized in the UI.

```json
{
  "version": 1,
  "moduleName": "asset",
  "businessName": "device",
  "title": "设备台账",
  "permissionPrefix": "asset:device",
  "tableName": "asset_device",
  "template": "single",
  "options": {
    "scopeEnabled": true,
    "deleteMode": "soft",
    "exportEnabled": false
  },
  "fields": [
    {
      "property": "deviceNo",
      "column": "device_no",
      "label": "设备编号",
      "type": "string",
      "length": 40,
      "unique": true
    },
    {
      "property": "deviceName",
      "column": "device_name",
      "label": "设备名称",
      "type": "string",
      "length": 100
    },
    {
      "property": "enabled",
      "column": "enabled",
      "label": "启用",
      "type": "boolean",
      "defaultValue": true
    }
  ]
}
```

## Review and write

Preview again after changing the wizard language. The CLI defaults to Chinese. Add `--lang en` to the preview and write commands for English instructions. Table names and custom data stay intact. If any file was skipped or failed, review the Git diff and merge changes manually before previewing again. Successful writes remain on disk.

Run these in `server`. Resolve missing admin paths before previewing.

```bash
pnpm build
pnpm jim plan device.json
pnpm codegen device.json --check --json
pnpm codegen device.json --preview --json
```

Check the index on `asset_device`, the database and page defaults for `enabled`, permissions, soft deletion and file destinations. Check for local edits. Replace the entire placeholder with the fingerprint from this preview.

```bash
pnpm codegen device.json --write --confirm <fingerprint> --json
```

Preview again if it expires. Follow [registration](./manual#install) for synchronization, migrations, menus and API generation. Grant the new menu to existing plans. Disable generation and restart before final verification.

Run [the shared checks](./prepare#verify) to compare with the manual and AI paths.
