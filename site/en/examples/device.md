# Device register from scratch

## Deliver a working device register

Track two projectors with a number, name and enabled state. An administrator can maintain and restore records. A viewer can only search. Begin with [an isolated project](../quick/prepare).

```bash
pnpm jim modules "member,supplier,order"
```

[![Projectors with different states](/images/guides/ledger-en.png)](/images/guides/ledger-en.png)

## Choose one implementation

|Path|Review|
|---|---|
|[Seven files by hand](../quick/manual)|Index, validation, service, routes, menu and Vue page|
|[Generator](../quick/generate)|Specification, diff, migration, fingerprint and edited files|
|[Assistant](../quick/assistant)|Read scope, write approval, evidence and test results|

Each path uses the same data. Complete [registration, migrations and plan grants](../quick/manual#install).

## Acceptance record

1. Add `DEV-002` enabled and `DEV-003` disabled. Reload, search by number and switch languages. Reject a duplicate.
2. Rename one device. Submit the old version from another tab and check for a conflict.
3. Soft-delete the second projector and restore it. Verify name, switch and row count.
4. Check viewer write denial. Use the same number in a second tenant and verify isolation in both directions.
5. Record both commits, migration, roles and sanitized results. [Add a location](../quick/extend) next.
