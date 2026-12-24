# Build and sign an order plugin

Create orders and search by number or note. Install the dependencies in a matching development checkout and run these commands in `server`. Only the publisher needs a signing key. Already have a `.jim` file? [Install it in the UI](./plugins).

## 1. Create a plugin {#create}

```bash
pnpm build
pnpm jim plugin create fulfillment ./my-plugin
```

Open `my-plugin/plugin.json`. The plugin ID `fulfillment` and resource key `order` give the page path `/plugin/fulfillment/order`. The host uses the manifest to prepare tables, menus and standard CRUD pages. The scaffold uses Chinese display labels.

```json
{
  "id": "fulfillment",
  "version": "1.0.0",
  "title": "履约订单",
  "resources": [{
    "key": "order",
    "title": "履约订单",
    "fields": [
      { "key": "orderNo", "title": "订单号", "type": "string", "required": true },
      { "key": "quantity", "title": "数量", "type": "integer", "required": true },
      { "key": "remark", "title": "备注", "type": "string", "required": false }
    ],
    "dashboard": { "title": "订单件数", "sum": "quantity" },
    "search": ["orderNo", "remark"]
  }]
}
```

- Use 2–20 lowercase letters or digits starting with a letter for plugin IDs and resource keys. Use three numeric version components of up to eight digits each with no leading zeros.
- Declare 1–12 resources and 1–24 fields per resource. Use up to 31 letters or digits starting with a lowercase letter for each field key. Avoid system names like `id`, `tenantId` and `version`. Titles take 1–40 characters.
- Fields support `string`, `integer` and `boolean`. Set `required` explicitly. Include up to six string fields in `search`, or use an empty array.

### Already using the generator? {#generator}

Open **Developer tools → Code generation**, finish a regular single-table spec and click **Export plugin manifest** on the final step. Review the scope and click **Download plugin.json**. Put the downloaded `plugin.json` into a new `my-plugin` directory. Skip this section if you used the scaffold.

Export requires `dev:codegen:save`. The module and business names become the plugin ID and resource key. The first two string fields are searchable by default. Export converts plain text, integers and booleans. Data, defaults, indexes and grants stay in the original system. Use [source generation](../generator/codegen) for approvals, imports, calculation services, field permissions, dictionaries and automatic numbering.

## 2. Check, build and sign {#sign}

The publisher runs these commands in a controlled offline development environment. Generate a key pair once in a new directory and keep the same key for later versions. `$HOME` is the user’s home directory in PowerShell and Bash.

```bash
pnpm jim plugin keygen "$HOME/jim-keys"
```

Keep `signing.pem` private and offline. The host receives the public `verify.pem`. Review the manifest and scripts first. Stop on any error. Choose new output paths. Links and overwrites are rejected.

```bash
pnpm jim plugin check ./my-plugin/plugin.json
pnpm jim plugin build ./my-plugin/plugin.json ./orders-1.0.0.json
pnpm jim plugin sign ./orders-1.0.0.json "$HOME/jim-keys/signing.pem" ./orders-1.0.0.jim
```

`check` validates structure and references. `build` merges scripts. Neither executes scripts. `sign` takes an absolute path to an Ed25519 private key. Expect `signed: true`. Deliver only `orders-1.0.0.jim` and the verified `verify.pem`. [Configure trust](./plugins#trust), install the plugin and create test order `QA-001`.

## 3. Change search in the next release {#upgrade}

Change the top-level `version` to `"1.1.0"` and set `search` to `["orderNo"]` in the `order` resource. Keep the plugin ID, resource key and fields.

```bash
pnpm jim plugin check ./my-plugin/plugin.json
pnpm jim plugin build ./my-plugin/plugin.json ./orders-1.1.0.json
pnpm jim plugin sign ./orders-1.1.0.json "$HOME/jim-keys/signing.pem" ./orders-1.1.0.jim
```

[Upgrade and roll back](./plugins#upgrade). Check that only number searches work in the new version, note searches return after rollback and the updated quantity stays saved. These versions refer to the example plugin.

## Optional validation and a custom view {#scripts}

In a separate practice version, add these two properties to `resources[0]`. Place the scripts beside `plugin.json`. Each filename starts with the resource key. Omit the corresponding inline `validate` and `page` properties.

```json
{
  "validateFile": "order.validate.js",
  "pageFile": "order.page.js"
}
```

**`order.validate.js`** contains one expression. For adds and updates, `data` contains the business fields submitted in that request. Allow note-only updates and reject nonpositive quantities.

```js
data.quantity === undefined || data.quantity > 0
```

The rule runs inside QuickJS WebAssembly in a separate process. Only `true` allows submission. The environment provides no database, file or network access. After installation test rejection with quantity 0 and acceptance with 1.

**`order.page.js`** adjusts the standard list view.

```js
self.onmessage = ({ data }) => {
  self.postMessage({
    title: data.title,
    description: 'QA-001',
    columns: ['orderNo', 'quantity', 'remark']
  })
}
```

Rebuild, sign and install or upgrade. Open the orders page and click **Use plugin view**. Look for the `QA-001` hint. The restricted worker receives only title, field and search metadata and can return a title, description or list columns. It has no access to login credentials, business records or the host DOM. The standard page remains available if the script fails.

## Review a manifest with AI {#agent}

[Connect development MCP](../dev-mcp/connect) and paste the public JSON from step one after removing scripts and file references.

> Read the plugin topic with read_guide. Call inspect_plugin on the supplied manifest and list its page path and five permissions. Do not read local files, sign, upload or install anything.

Expect `/plugin/fulfillment/order` and permissions such as `plugin-fulfillment:order:page`. Both `signatureVerified` and `runtimeVerified` remain `false`. Check signatures, access and behavior in the UI.

## Add a dashboard card {#dashboard}

In `my-plugin/plugin.json`, put `"dashboard": { "title": "Items ordered", "sum": "quantity" }` beside the order resource’s `fields`, as shown in step 1. Omit `sum` to count records. Only declared integer fields can be summed. Each resource can supply one card. The host renders it without executing plugin code on the dashboard.

Build, sign, install and enable the package. For an existing installation, bump the version and upgrade. Grant page access and sign in to the business tenant. Create a test order with quantity 3 and refresh Home. On an empty resource the card should read 3. Select it to open orders. Change the quantity to 5 and refresh to see 5. The sparkline groups current values by creation day over seven days. It does not track historical changes.

The host calls the resource’s existing `page` action with `{ "dashboard": true, "offset": 480 }` for UTC+8. It applies the same tenant, page and row scope. A hidden or masked sum field suppresses the card. Refresh after disabling the plugin or changing access. No custom SQL, HTML or script is accepted in the card declaration.
