# Directories, modules and tables

## Trace a menu to a table

After [registering devices](../quick/manual), filter by number and trace the request.

|Layer|Where to look|
|---|---|
|Page|`admin/src/views/asset/device/index.vue` uses `assetDevice`|
|Operation|Find `assetDevicePage` in `admin/src/api/schema.d.ts`|
|Endpoint|`server/src/modules/asset/controller/admin/device.controller.ts` declares `asset/device`|
|Table|`entity/device.entity.ts` maps `deviceNo` to `asset_device.device_no`|
|Assembly|`server/src/installed.ts` imports the module and migration|

## Check a change

For a column rename, compare the entity, migration and existing rows before [API synchronization](../backend/contracts). For a layout change start with [page settings](../components/page-settings). Edit the manifest and menus for new modules and let synchronization generate the registry.
