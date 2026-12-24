# Module lifecycle

**Installing or updating business plugins?** Open [Platform → Plugin management](./plugins). This page covers source registration. The `*.jim.json` declarations in the source tree cannot be uploaded as plugins.

For separate processes, see [calculation services](./service) or [CRUD workers](./order-service).

A manifest and static registration connect a business module to the application. Rebuild and restart after a change. The server does not load arbitrary code at runtime.

## Choose the right entry point

```bash
pnpm jim modules member
pnpm jim profile "cms,member,file"
pnpm jim discover
pnpm jim sync
```

Use `profile` for built-in modules and inspect the change to `server/src/examples.ts`. For custom modules, `discover` scans each folder under `src/modules/` for `*.menu.json`. Check the corresponding `*.module.ts`, optional dependency manifest `*.plugin.json` and registration file `*.jim.json`. Preview registration, menus, dictionaries, permissions and migrations with `sync`. Review database execution and role grants separately.

## Rehearse deactivation

Suppose the discovered key is `facility/inspection`. Substitute the actual key.

```bash
pnpm jim sync --module facility/inspection --state disabled
```

1. Inspect dependents. Stop on missing required dependencies or cycles. Optional dependencies require an explicit fallback.
2. Apply the reviewed fingerprint, rebuild, then check that history stays readable and dependent actions are unavailable.
3. Preview recovery with `enabled` and review grants again. Back up before archiving. Archival does not erase business data.

## Optional exercise with a simulated inventory service {#hybrid}

Keep replenishment in the main process and move only stock queries to a separate process. Use Node 22 in a **server** checkout containing `examples/hybrid/`. You can leave the database and Jim stopped. No package install is needed. CLI exports include the sample only with `--with-examples`.

```bash
node examples/hybrid/demo.mjs
node --test examples/hybrid/host.test.mjs
```

This removable local prototype reads two synthetic stock records. Child processes listen on random ports on `127.0.0.1` and stop when the demo ends. **The main admin application still uses the static registration procedure above.**

| Look for in the output | What happened |
| --- | --- |
| Local process, quantity 12 for alpha | The host calls the shared function in `inventory.mjs` directly |
| Beta needs replenishment, quantity 2 | Beta starts with inventory disabled. The demo enables inventory before enabling replenishment |
| Alpha loses inventory access while beta retains it | A dependency blocks disabling inventory until replenishment has been turned off for alpha |
| Two different inventory process IDs | The host uses the same logic over loopback HTTP. Revision 2 adds `lowStock`, which is `true` for beta |
| Revision 2 remains active after a failed check | The failed candidate receives no traffic. An explicit switch back to local revision 1 keeps the original host PID |

### Try a switch yourself

Start a `node` REPL and enter these statements. Use the same call to check replenishment before and after switching.

```js
const { inventoryHost } = await import('./examples/hybrid/host.mjs')
const { remoteInventory } = await import('./examples/hybrid/remote.mjs')
const host = inventoryHost()
try {
  console.log(await host.needsRestock('alpha')) // false
  await host.switchTo(() => remoteInventory(2))
  console.log(await host.needsRestock('alpha')) // false
  host.toggle('alpha', 'replenishment', false)
  host.toggle('alpha', 'inventory', false)
  await host.read('alpha') // Expected rejection
} finally {
  await host.close()
}
```

The example's `replenishment.plugin.json` uses the regular manifest format. Its `requires` field lists `stock/inventory` as mandatory for replenishment. The server does not scan or register manifests in `examples/`. Compare this required dependency with the [optional dependency](./dependencies) in the purchasing simulation on the home page.

In `host.mjs` the candidate must pass tenant and response checks for both fixtures before receiving new requests. The previous service closes after its requests finish. A test holds an old request open while a new request reads the new revision. A second switch is blocked during this interval. Changing a tenant's switches discards pending results for that tenant. Failures after activation require an explicit switch to a known good version.

### Deployment limits

- **One host by default.** Keep a single `all` process. For increased traffic, try [multiple instances](../deployment/scale) and [draining a replica](../deployment/proxy) first. Replicating the application and splitting out a service serve different purposes.
- **Local prototype.** Switches live in memory. This sample omits production identities, menus, permission caches, job queues, migrations and runtime loading of external code. Keep the example on loopback.
- **Before deployment.** Establish trusted identities and tenant context, authenticate services, enforce timeouts and monitor failures. Keep both revisions compatible with the schema. Block new dependent work and resolve pending approvals, jobs, retries and [compensation](../composition/recovery). Sync routes, menus, authorization caches and MCP resources. Follow the [recovery plan](../deployment/rollback) when the previous version cannot use the new schema.
- **Host failures.** Local processes share the same physical host. Test [shared storage and data failover](../deployment/failover) separately across independent failure domains.

[Generate and upgrade](../generator/codegen) · [Recover orchestration](../composition/recovery)
