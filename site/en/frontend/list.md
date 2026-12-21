# Lists, search and editing

## Create a list

Complete [registration and client generation](../quick/manual). Put this in `admin/src/views/asset/device/index.vue`.

```vue
<script setup lang="ts">
import CrudPage from "@/components/Crud/CrudPage.vue";
import { generatedCrud } from "@/platform/generated-crud";
const { port, permissions } = generatedCrud("assetDevice", "asset:device");
const addDefaults = { enabled: true };
</script>

<template>
  <div class="generated-page">
    <CrudPage
      :port="port"
      :permissions="permissions"
      :page-key="'asset/device'"
      :add-defaults="addDefaults"
    />
  </div>
</template>
```

## Search and save

`generatedCrud` connects the operation prefix to the client. The permission prefix controls actions. Give this list a unique `page-key`. `port.describe` supplies columns and form metadata. Search for `DEV`, open details and verify that the edit carries the ID and original version.

[![Generated device list](/images/guides/ledger-en.png)](/images/guides/ledger-en.png)

Edit a disabled record. Preserve explicit `false` instead of applying new-row defaults. For missing buttons, [check grants](../permission/checks).
