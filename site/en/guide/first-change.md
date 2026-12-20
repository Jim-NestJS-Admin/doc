# Make your first change to the orders page

Add a label to the search area and show quantities in bold. You can verify the label even with an empty database. No new orders or database changes are needed.

## 1. Find the page

Follow [Local setup](../guide/start), sign in to `default` and search the menu for the sample order page (订单测试). To move columns or change pagination, use [Module configuration](../components/page-settings) instead.

Open `admin/src/views/order/test/index.vue`. Find this line.

```ts
const { port, permissions } = generatedCrud("orderTest", "order:test");
```

`port` tells the page how to read and write records. `permissions` maps buttons to permissions. `CrudPage` supplies a reusable list and form. CRUD stands for create, read, update and delete.

Before editing, search for `DEMO`. The box has no label on its left. Repeat the search after the change.

[![Order search with the DEMO filter applied](/images/guides/crud-en.png)](/images/guides/crud-en.png)

## 2. Replace one template block

Keep `<script setup>` and the outer `<div>`. Replace only the self-closing `<CrudPage ... />` with the following block and save the file.

```vue
<CrudPage :port="port" :permissions="permissions" page-key="order/test">
  <template #query-before>
    <span>Order number</span>
  </template>
  <template #cell-qty="{ text }">
    <strong>{{ text }}</strong>
  </template>
</CrudPage>
```

`#query-before` is a slot before the search controls. `#cell-qty` customizes the quantity column only. The name `qty` comes from the entity. Using the provided display `text` preserves the component's field access handling.

**Verify.** Look for “Order number” in the search area. Enter `DEMO` and click Search. An empty list is normal when nothing matches. Bold text requires a row with a visible quantity. Undo this edit to finish the exercise.

## 3. Trace one search

Open the browser developer tools, filter Network by `order/test/page` and search again. Inspect the request payload. Focus on these three fields. Your configured page size may vary.

```json
{ "page": 1, "size": 20, "keyword": "DEMO" }
```

| Question | File | Look for |
| --- | --- | --- |
| How does input become a request? | `admin/src/platform/generated-crud.ts` | `keyword: query.search` |
| Which endpoint receives it? | [API reference](../reference/api#crud) | `orderTestPage` calls `/admin/order/test/page` |
| Why does a quantity fail to match? | `server/src/modules/order/controller/admin/test.controller.ts` | `keyWords` contains only `orderNo`. Use an equality filter for quantity |
| Where does `qty` come from? | `server/src/modules/order/entity/test.entity.ts` | The property `qty` labeled 数量 |

::: tip Do I need to regenerate the client?
For this Vue-only change, run `pnpm typecheck` in `admin`. If you change API fields or request shapes, [sync the API](../backend/contracts).
:::

Missing menu? Check the [tenant plan](../permission/tenant) and `order:test:page` permission. If the list loads without your label, check the file path and the configured search fields.

Next, [build a module from a table](../generator/codegen) or [make a query available to an assistant](../mcp/mcp-development).
