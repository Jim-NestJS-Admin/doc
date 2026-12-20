<script setup>
import SettingsPractice from '../../.vitepress/theme/SettingsPractice.vue'
</script>

# Find the right system setting

Where would you add “Store pickup” to a checkout form? Start with the outcome you want. Some settings control what people can select. Others control how a page looks.

| I want to… | Under System settings open | What to expect |
| --- | --- | --- |
| Offer courier delivery or pickup | [Dictionaries](#dictionary) | A set of options reusable across dropdowns |
| Maintain a pickup notice | [System parameters](#parameter) | One value an application can look up by name |
| Generate document numbers | [Numbering rules](../system/numbering) | A preview before you bind a rule |
| Put quantity before unit price | [Module configuration](../components/page-settings) | An instant header preview and a shared layout after saving |

**No installation yet?** Try the exercise below. For the real admin, [run locally](../guide/start) and sign in to the `default` test tenant. A tenant is a separate business workspace. On shared systems, ask the administrator which workspace is safe for practice. Some menu names and field labels come from the server in Chinese. The following steps include those labels.

## Add a delivery option {#dictionary}

A dictionary is a set of choices. Delivery method is the dictionary. Courier and Pickup are its two items. Change Pickup to Store pickup, then clear Enabled. What changes in the preview?

<SettingsPractice example="dictionary" />

### Step 1. Create the group on the left

1. Open **System settings → Dictionaries** (系统配置 → 字典管理). Groups appear on the left and items on the right. If two tabs are visible, choose **Business**. Seeing only Business is normal.
2. Click **＋** beside the left heading. The tooltip says **New dictionary**.
3. Fill in the fields below, click **Save**, then find and select Delivery method on the left.

| Field | Enter | Why |
| --- | --- | --- |
| Code | `demo.delivery` | The application looks up this group by code. The editor locks it after creation |
| Name | Delivery method | The name in the left pane |
| Order | `10` | Lower numbers appear first |
| Enabled | On | Disabled dictionaries cannot receive new items |

### Step 2. Add two items on the right

Keep Delivery method selected. Click **Add** above the right list, fill in the first row and save. Repeat for the second row. The selection on the left determines the dictionary type.

| Value (字典值) | Display name (显示名称) | Tag style | Enabled | Order |
| --- | --- | --- | --- | --- |
| `express` | Courier | Leave unset | On | 10 |
| `pickup` | Store pickup | Leave unset | On | 20 |

**Check your work.** Switch dictionaries and come back. You should see two rows with Courier first. To change the wording, edit the display name and keep the stored value `pickup` stable for existing records.

With 配送方式 selected, check for express and pickup on the right.

[![Delivery dictionary with express and pickup options](/images/guides/settings-en.png)](/images/guides/settings-en.png)

### Step 3. Use the options in a form

Creating a dictionary makes the options available. **It does not add a new field to existing forms.** For an existing dropdown, first identify its dictionary. Add the item there and reopen the form. For a new module, select the dictionary when setting up the dropdown in [code generation](../generator/codegen).

::: details For developers — how a field selects its dictionary
See `state` in `server/src/modules/order/entity/test.entity.ts` for the existing `sys.common_status` example. A new delivery field can reference the dictionary in `@CrudField`. It still needs an entity property and a database column.

```ts
@CrudField({
  label: 'Delivery method',
  form: { component: 'select', required: true },
  dictCode: 'demo.delivery',
})
@Column({ type: 'varchar', length: 32 })
delivery!: string
```

Choosing Store pickup in the test tenant should submit `pickup`. A new column also requires a migration and [API sync](../backend/contracts).
:::

## Maintain a single pickup notice {#parameter}

Suppose a pickup page needs to display “Bring your pickup code”. Use **System parameters** for a single value. Practice saving and reading it back in a test environment.

1. In **System settings → System parameters** (系统参数), search for `demo.pickup_notice`. If someone already uses that key, choose an unused practice key.
2. Click **Add**, fill in the following fields and click **Save**.

| Field | Example | What to change later |
| --- | --- | --- |
| Key (参数标识) | `demo.pickup_notice` | Applications look up this key. Set it at creation |
| Value (参数值) | Bring your pickup code | Edit this text to update the notice |
| Description (说明) | Practice notice for the pickup page | Record where it is used |

3. Refresh, search for the key, open details and check the text. To practice editing, change only your own example and reopen it.

**Why is the pickup page unchanged?** This page is a hypothetical feature. Your application must read the parameter before it can display the notice. Adding a key named “Enable SMS” will not activate messaging. Keep passwords, tokens and application secrets out of this screen.

Check the key and value. Use Description to record where the message appears.

[![Pickup notice key and value](/images/guides/parameter-en.png)](/images/guides/parameter-en.png)

## Missing buttons and save errors {#help}

| Symptom | What to check |
| --- | --- |
| No System tab | Only platform super administrators can switch to system dictionaries. Use Business here |
| No ＋ or Add | Group creation and item creation have separate permissions. Tell the administrator which pane lacks its button. Check [role and organization](../permission/access) |
| Invalid dictionary code | Use 2–64 lowercase letters, digits, dots, hyphens or underscores. Start with a lowercase letter. The `sys.` prefix is reserved |
| The item appears here but not in the form | Check tenant, field dictionary code and both Enabled switches. Reopen the form |
| Undo an exercise | Disable only your own practice item. Check references before changing a shared dictionary. Restore edited parameters to their previous values |

## Where are the other switches?

Use the dedicated menus below. Creating a system parameter will not enable these features.

| Goal | Menu |
| --- | --- |
| Choose where uploads go | [File center → Storage settings](../system/files) |
| Allow website member sign-in | [Members → Login settings](../member/members) |
| Set up WeCom, DingTalk or Feishu for employees | [Messaging and integrations → WeCom → Third-party login](../integration/integrations) |
| Receive updates without refreshing | [Platform management → Real-time communication](../integration/realtime), managed by the platform administrator |
| Allow an external assistant to query data | [MCP → MCP settings](../mcp/mcp), with an application grant |

Continue with [number previews](../system/numbering) · [list and form layouts](../components/page-settings) · [API reference](../reference/api#settings)

## Developer example

Load delivery options in a form. Check for `pickup` when that item is enabled.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.systemDictionaryOptions({
  query: { code: 'demo.delivery' }
})
console.table(data.items)
```
