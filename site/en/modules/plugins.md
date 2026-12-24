# Install and upgrade plugins

Open **Platform → Plugin management**, click **Upload plugin** and select a trusted publisher's signed `.jim` file. The host checks the signature and manifest. You can install a new plugin without registering source code or rebuilding the host.

Use [matching server and admin versions](../changelog/releases). Plugin management requires Jim v1.1.0 or later. The 1.0.0 and 1.1.0 versions below refer to the plugin package itself.

**Need a package?** [Build the example orders plugin](./plugin-development). If you see “Configure a plugin trust file”, finish [host setup](#trust) first. Use an isolated environment and test tenant for this exercise.

## 1. Upload, install and enable {#install}

1. Upload `orders-1.0.0.jim` and click **Refresh status**. Check the ID `fulfillment`, version **1.0.0**, resources and fields.
2. Click **Install**, review the target version, digest and impact, then confirm. The host prepares tables and menus. Expect **Disabled**.
3. Click **Enable**, confirm and refresh. Expect **Enabled**. Business accounts still need access grants.

![Uploaded orders plugin ready for installation](/images/guides/plugin-before-en.png)

## 2. Grant access and create an order {#permissions}

Use a platform account to edit the [test tenant’s plan](../permission/tenant). Select the new order folder, page and four buttons (details, add, edit and delete). Then grant access to the [business role](../permission/access). Sign in again with the business account. Open the order menu at `/plugin/fulfillment/order`. The CLI example uses the title **履约订单**.

| Access | Permission |
| --- | --- |
| List and details | `plugin-fulfillment:order:page` and `plugin-fulfillment:order:info` |
| Create, edit and delete | Add `add`, `update` and `delete` under the same prefix as needed |

Click **Add**. Enter order number `QA-001`, quantity **5** and note `fragile`. Save and search by note. Confirm a read-only role cannot modify the order and another test tenant cannot see it.

## 3. Upgrade and roll back {#upgrade}

Use the [second version](./plugin-development#upgrade) to search by order number only. Return to **Plugin management** and upload `orders-1.1.0.jim`. The current version stays at **1.0.0**.

Click **Upgrade**, select the higher version **1.1.0** and confirm. Check the current version and rollback target.

![Current plugin version and rollback action after upgrade](/images/guides/plugin-after-en.png)

1. Refresh the order page and search for `fragile`. The order should disappear from the results. Search for `QA-001` and check that the quantity is **5**. Edit it to **8** and save.
2. As a platform administrator, click **Roll back**, check the previous version **1.0.0** and confirm.
3. Refresh the order page. The note matches again and the quantity remains **8**. Rollback restores the previous definitions and preserves committed data.

Back up before upgrading and verify data compatibility. You can add nullable fields. Preserve existing fields and types. Verify uncertain writes before taking action and avoid automatic retries. If another operator changed the version, refresh status before choosing again.

## 4. Disable and uninstall {#remove}

- **Temporary suspension.** Click **Disable** to close business endpoints and archive menus. Packages and data remain. Recheck tenant plan and role permissions after enabling again.
- **Removal.** Keep a recovery copy of the signed package. Disable the plugin and click **Uninstall**. Acknowledge removal of all managed packages and confirm. This removes the installation record and stored packages. Tables and business data remain. Upload again to reinstall.

## First-time host setup {#trust}

Complete [local setup](../guide/start) and use a single host process on one machine. Obtain `verify.pem` from the publisher and check the public key through a trusted channel. **Keep the signing key off the host.**

1. Create a dedicated private directory outside the repository and web root. Place `verify.pem` there and create `trust.json` alongside it. On Unix use mode `700` for the directory and `600` for files. On Windows limit access to the service account and authorized operators. The host must be able to store state and hold an exclusive lock.

```json
{
  "publishers": [
    { "key": "verify.pem", "plugins": ["fulfillment"] }
  ]
}
```

2. Set `JIM_PLUGINS=D:/jim-private/plugins/trust.json` in the host's `server/.env`, using the actual absolute path. Restart the host. Restart again after changing publishers or allowed IDs.
3. Grant the platform role `platform:plugins:list` and the appropriate actions under the same prefix. These are `upload`, `install`, `enable`, `disable`, `upgrade`, `rollback` and `uninstall`. Return to [step one](#install).

The `plugins` list restricts which IDs a publisher can sign. Prefer explicit IDs. `["*"]` trusts every plugin from that publisher. A host supports up to 16 plugins, eight versions each and 700 KiB per package. Use the original publisher for subsequent releases. A version cannot be overwritten with different content.

::: warning Security boundary
The host handles authentication, permissions, data access and schema management. Plugins declare resources, fields and search rules. They can include [restricted validation and view scripts](./plugin-development#scripts). Review the publisher and manifest. The plugin entry point rejects arbitrary NestJS code, SQL, or npm installation scripts.
:::

## Troubleshooting {#help}

| Symptom | What to check |
| --- | --- |
| Missing Plugin management | Matching frontend and backend, synchronized platform menus, account and role permissions |
| Upload rejected | Check the signed `.jim` file, size, public key, plugin ID and original publisher |
| Enabled but missing from business menus | Check plan, role, organization and list access, then sign in again |
| Plugin view failed | Use the standard page and check the script and returned fields |
| Fault | Check host logs and dependencies, then verify any uncertain writes before re-enabling |

[Develop a plugin](./plugin-development) · [Business API and permissions](../reference/api#plugins) · [Independent workers](./order-service)
