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

## From purchase request to stock receipt {#receiving}

Use the source checkout or include `--with-examples` in both `jim init` commands to get the optional scripts.

Create a separate [workspace](../cli/create) with `supplier`, an isolated database and one enabled synthetic supplier. Note its ID. This exercise shares enabled suppliers within a tenant. The requester proposes prices and two other people review them.

In the exported server, inspect the plan and preview before applying anything. Check the tables, permissions, migrations and page. Substitute the current fingerprint and registration digest.

```bash
pnpm jim plan .agents/skills/jim-approval/references/receiving.json
node dist/scripts/codegen.js .agents/skills/jim-approval/references/receiving.json --preview --json
node dist/scripts/codegen.js .agents/skills/jim-approval/references/receiving.json --write --confirm FINGERPRINT --json
pnpm jim sync
pnpm jim sync --apply DIGEST
```

1. Merge the checks from `examples/delivery/request.review.ts.txt` into `src/modules/receiving/request.review.ts`. Add and update validate the supplier in the write transaction. A supplier from another tenant must fail. Add organization visibility checks if required.
2. Follow [generation](../quick/generate) through build, migrations, menus, contract export and client generation. Grant the package and roles access to requests, supplier details and workflow operations. Publish a two-step flow for `receiving/request` with separate reviewers.
3. Enter two PEN at 1.25 and three PAD at 0.10. Return the 2.80 request at step one. Change PEN to four, resubmit and approve both steps. Verify 5.30 in details and 2.80 in [submission history](../workflow/business).
4. Run `node examples/delivery/check.mjs` in server to rehearse interruptions. Follow `examples/delivery/README.md` to call `verifyStock` with an authorized workflow participant and the approved document version. Expect one posting, two movements and seven units. Changing the request key cannot add units. A revoked session must fail.

The generator creates the request and approval flow. The exercise uses temporary local files and experimental SQLite on Node 22.13+. Real stock handling requires a posting permission, transactional checks on supplier and approved version, and an audit trail.
