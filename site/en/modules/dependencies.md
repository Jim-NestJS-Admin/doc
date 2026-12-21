# Purchasing and inventory dependencies

## Built-in examples and custom modules

`supplier` supplies the vendor example. Register purchase orders and stock according to your domain. The built-in catalog has no `inventory` option. Practice with the real `member → cms` dependency and the [device module](../quick/manual).

```bash
pnpm jim modules member
pnpm jim profile "supplier,member"
pnpm jim discover
pnpm jim sync --module asset/device --state disabled
```

CMS should appear before members. Use the final command only after installing the sample, using its discovered key.

## Plan a purchasing installation

1. Decide whether receiving stock is mandatory. For a required dependency install stock first.
2. Preview disabling stock. Keep the current state if dependencies remain. For optional receiving define both the hidden action and server rejection.
3. Pause writes and resolve outstanding transfers. Disable consumers before inventory. Rebuild and verify controlled access to historical orders.
4. Restore dependencies first. Recheck plans, roles and [compensation](../composition/transfers).
