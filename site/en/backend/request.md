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

## Filter devices by status

After the [manual](../quick/manual) or [generator](../quick/generate) tutorial, prepare one active and one inactive device. Copy the page request from the browser network panel in your development environment. Keep pagination and add a condition.

```json
{ "page": 1, "size": 10, "eq": { "enabled": false } }
```

1. In the device controller, append `enabled` to `@CrudController` → `pageQuery.fieldEq` if missing. Use a searchable boolean column. Put text fields for partial matches in `keyWords`.
2. Choose inactive and verify that the request retains boolean `false`. Choose all and remove the key. Compare `list` and `total`. Repeat with a role that cannot read the field to check filtering restrictions.
3. Changing the query allowlist alone requires no migration. For a new column, decide how to populate old rows, add a migration, entity field, DTO validation and UI metadata, then [refresh the contract](./contracts).

| Task | Implementation | Check |
| --- | --- | --- |
| Restrict rows and fields | Controller data scope and [role grants](../permission/access) | Check list, details, export and search separately |
| Add a business action | Validate state in the service, declare permission and response DTO on the controller | Deny direct calls without permission |
| Write multiple tables | [Transactions](./writes) | Fail the second write and verify rollback of the first |
| Process work asynchronously | [Tasks](../system/tasks) | Check final state and duplicates after a retry |
