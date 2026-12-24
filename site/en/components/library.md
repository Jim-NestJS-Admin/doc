# Component guide

<script setup>
import DeviceExample from '../../.vitepress/components/DeviceExample.vue'
</script>

## Try the filters

Choose Disabled, then clear the filter. Compare `eq.enabled: false` with an omitted condition. Click a number to select a row. This local example illustrates the request shape using two sample records and does not call a server. See [the Vue page](../frontend/list) for the actual CrudPage implementation.

<DeviceExample />

## Choose a component

Choose a component by interaction. Paths below are relative to `admin/src/components/Crud/`.

| Need | Entry point | Verify |
| --- | --- | --- |
| List and edit | CrudPage.vue | Resource, grants and recycle bin |
| Large lists | CrudVirtualTable.vue | Stable keys, selection and pinned columns |
| Child lines | ChildEditor.vue | Add, delete and read-only states |
| Row actions | CrudRowActions.vue | Primary, overflow and confirmation |
| Documents | BusinessDocument.vue | Status, snapshot and review history |

## Extend row actions

Find the action definition in the [CRUD example](../crud/crud). Append with `extraRowActions` or replace with `rowActions`. Use generated permissions and handle confirmation and refresh inside the handler.

Test standard and virtual tables in English on a narrow screen. Check clipping and ensure forbidden actions stay out of overflow menus. Use [page settings](../components/page-settings) for presentation.

## Component directory

Paths are relative to `admin/src/components`. Reproduce the target state in a real page, then check the props, emitted events and slots.

|Path|Use|First check|
|---|---|---|
|`Crud/useCrud.ts`, `Crud/types.ts`|Requests, list state and schema types|Responses from obsolete searches|
|`Crud/AdvancedQuery.vue`, `Crud/QueryGroupEditor.vue`|Nested AND and OR filters|Unavailable fields after a group change|
|`Crud/ColumnSettings.vue`, `Crud/CrudVirtualTable.vue`|Columns and long lists|Hide a column, scroll and check keys and actions|
|`Crud/CrudRowMenu.vue`, `Crud/CrudRecordDetails.vue`|Overflow menu and details|No writes under view-only access|
|`Crud/CrudRankEditor.vue`, `Crud/CrudImport.vue`|Ordering and imports|Versions before saving and errors before import|
|`Crud/DictionaryValue.vue`|Dictionary labels|Null, unknown and masked values|
|`ReDialog`, `ReIcon`, `RePerms`|Dialogs, icons and permissions|Keyboard dismissal and denied access|
|`ReCol`, `ReText`, `ReSegmented`, `RePureTableBar`|Layout, text, choices and toolbar|Long labels and mobile wrapping|
|`FormDesigner`, `MemberPicker`, `SchedulePicker`|Forms, people and schedules|Scope, time zone and required inputs|
|`ContentReference.vue`, `DeliveryLog.vue`|Content references and deliveries|Restricted resources, reasons and retries|

## Reuse existing logic

Check `admin/src/directives` for registered directives and `admin/src/utils` for formatting and HTTP helpers. When using `useCrud` verify that a response does not update a departed page. See [cell and action examples](./columns).

## Add a refresh button to the device list {#device-toolbar}

Start with the [device list](../frontend/list). Add `import { useI18n } from "vue-i18n"` and `const { t } = useI18n()` in the script. Define `device.refresh` as “Refresh devices” in English and “刷新设备” in Chinese. Replace the CrudPage tag with the following.

```vue
<CrudPage :port="port" :permissions="permissions" page-key="asset/device"
  :add-defaults="addDefaults">
  <template #toolbar="{ reload }">
    <el-button @click="reload()">{{ t("device.refresh") }}</el-button>
  </template>
</CrudPage>
```

Search by device number and click refresh. Expect one list request with the same filters. If you see two, check whether the handler also called the page instance's `refresh()`.

| Extension point | Available values | Use |
| --- | --- | --- |
| `toolbar` | `query`, `reload` | Read filters or rerun the query |
| `detail-content` | `record`, `items`, `display`, `dictionaries` | Render authorized display values |
| `form-extra` | `mode`, `values`, `errors`, `disabled` | Disable extra inputs while saving |
| Instance | `refresh()`, `reload()` | Refetch rows or reinitialize the page respectively |
