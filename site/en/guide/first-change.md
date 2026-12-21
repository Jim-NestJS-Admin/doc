# Your first change on the order page

Add a search hint above the order form. You can finish with an empty list without creating an order.

## 1. Locate the page

Sign in to `default`. Open the order example and search for `DEMO`. If the menu is missing, check that the `order` module and role grants are present.

[![Order search before the change](/images/guides/crud-en.png)](/images/guides/crud-en.png)

Open `admin/src/views/order/test/index.vue`. It passes `order/test` to `admin/src/views/workflow/ReviewCrudPage.vue`. Keep this change in the entry file so other review pages stay untouched.

## 2. Replace the entry file

Keep the original component. The first grid row sizes itself to the hint. The second holds the table and review actions.

```vue
<script setup lang="ts">
import ReviewCrudPage from "../../workflow/ReviewCrudPage.vue";
</script>
<template>
  <div class="order-demo">
    <el-alert title="Search by order number" type="info" :closable="false" />
    <ReviewCrudPage source="order/test" />
  </div>
</template>
<style scoped>
.order-demo {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  height: 100%;
  gap: 8px;
}
</style>
```

## 3. Inspect the result

Reload and check that the hint appears only on this page and pagination still works on a narrow screen. Search for `DEMO` again. In the Network tab open `POST /admin/order/test/page` and find `keyword`. The matching configuration is `keyWords: ['orderNo']` in `server/src/modules/order/controller/admin/test.controller.ts`.

If nothing changes, check the workspace served on this port. Restore the original file before [building the device register](../quick/manual).
