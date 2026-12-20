# Build an order module

Trace one sample order from its entity to the UI. Use synthetic data in a standalone project with the order example enabled.

```bash
pnpm jim init ../order-demo --modules order --setup
```

Follow [project creation](../cli/create) to confirm export and initialize the new project.

1. Inspect `server/src/modules/order/entity/test.entity.ts` and `controller/admin/test.controller.ts` for business fields, allowed filters and routes.
2. Follow `test.menu.json` to the [page index](../reference/views). Adjust column visibility with the [CRUD example](../crud/crud).
3. Verify search, detail and approval preview with a fixture. Check that another tenant cannot read it by ID.

[Sync the contract](../backend/contracts) after API changes. For a missing page, check registration, menu resources and grants in that order.
