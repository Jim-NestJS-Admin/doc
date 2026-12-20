# Backend handbook

Trace one order query before adding an endpoint.

## From request to data

1. Open `server/src/modules/order/controller/admin/test.controller.ts`. Check the endpoint group, resource permissions and actions against the [API index](../reference/api#crud).
2. Inspect fields, tenant indexes and deletion guards in `entity/test.entity.ts`. Apply [field permissions](../permission/access) to lists, details and exports.
3. Read `service.ts` for custom actions. Use the shared CRUD queries and pass the same transaction manager to related writes. Take tenant identity from context.

## Verify the contract

```bash
pnpm typecheck
pnpm test
pnpm openapi:export
```

Review the diff and [sync the client](../backend/contracts). Test an authorized role, a role without access and another tenant against one fixture. Only the authorized role should see it.
