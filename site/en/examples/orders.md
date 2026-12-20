# Build an order module

Use the built-in development example to practice search and approval. Production hides the sample order route. For a real business module follow the [device tutorial](../quick/manual) with a separate key and table.

## 1. Create an order workspace

From a built `server` preview the target before applying.

```bash
pnpm jim init ../order-demo --modules order --setup
pnpm jim init ../order-demo --modules order --setup --apply
```

Follow [local setup](../guide/start) in the new project, initialize a fresh database and sign in. Search for `DEMO` as a baseline.

## 2. Define the fields

Open `server/src/modules/order/entity/test.entity.ts`. Reproduce the required number input below. Keep the existing indexes and approval fields.

```ts
@CrudField({
  label: '订单编码',
  list: { sortable: true },
  form: { component: 'input', required: true },
  code: { charset: 'unrestricted' },
})
@IsString()
@MaxLength(64)
@Column({ name: 'order_no', type: 'varchar', length: 64 })
orderNo: string;
```

`unitPrice` is a decimal string, `qty` is an integer and `state` uses `sys.common_status`. Changes to persistent types need migrations. Clients cannot write the approval status.

## 3. Connect the service and search

Use the business source in `server/src/modules/order/service.ts`. `isEnabled` checks the dictionary value. The review fields exclude price from queries.

```ts
import { Injectable } from '@nestjs/common';
import { DocumentReviewService } from '../workflow/service/document-review.service.js';
import { TestEntity } from './entity/test.entity.js';
@Injectable()
export class OrderService extends DocumentReviewService<TestEntity> {
  protected readonly entity = TestEntity;
  protected readonly source = 'order/test';
  protected readonly enabledField = 'state';
  protected readonly fields = [
    { field: 'orderNo', title: '订单编码' },
    { field: 'unitPrice', title: '单价', queryable: false },
    { field: 'qty', title: '数量', numeric: true },
  ] as const;
  protected isEnabled(row: TestEntity) {
    return row.state === '1';
  }
}
```

In `controller/admin/test.controller.ts` the decorator binds `OrderService` and the `order/test` prefix. Search order numbers by keyword. Match quantity and state exactly.

```ts
pageQuery: {
  keyWords: ['orderNo'],
  fieldEq: ['unitPrice', 'qty', 'state'],
}
```

Temporarily remove `qty` and compare the allowed filters. Restore it and [sync the API](../backend/contracts) after endpoint changes.

## 4. Connect the menu and Vue

Check `order:test:page` and `order:test:submit` in `test.menu.json`. Mount the approval page in `admin/src/views/order/test/index.vue`.

```vue
<script setup lang="ts">
import ReviewCrudPage from "../../workflow/ReviewCrudPage.vue";
</script>
<template><ReviewCrudPage source="order/test" /></template>
```

`ReviewCrudPage` selects the client and review actions based on the source. [Add a hint](../guide/first-change).

## 5. Verify

Use synthetic orders to check search, details and review preview. Try a role without submission permission and a different tenant. The first must be denied submission. The second must never see the original order. Check the [snapshot](../workflow/business) and [audit log](../system/audit).
