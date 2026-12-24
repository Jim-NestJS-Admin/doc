<script setup>
import SettingsPractice from '../../.vitepress/theme/SettingsPractice.vue'
</script>

# Preview a number that restarts at 0001 each day

Read `PO-202612160001` from left to right. `PO-` identifies a purchase, `20261216` is the date and `0001` is the first request that day. The next ends in `0002`. Tomorrow the date changes and the sequence restarts at `0001`.

Try changing the prefix to `IN-` and the width to 6.

<SettingsPractice example="number" />

[Switch to a standalone preview service](../modules/service#custom) if needed. The default local setup is enough for this exercise.

## Preview without allocating a number

1. Open **System settings → Numbering rules** (编码规则) and click **Add**. You can cancel at the end of this exercise.
2. Fill in the fields below. Administrators use the rule code to find the rule. The printed prefix belongs in the segments.

| Field | Example | Why |
| --- | --- | --- |
| Rule code (规则编码) | `demo_purchase` | Start with a lowercase letter. Digits and underscores are allowed. Locked after creation |
| Rule name | Practice purchase numbers | Easy to find later |
| Time zone | Search for `Asia/Shanghai` | The day starts at midnight in that zone |
| Reset period | Daily | Restart from the initial value each day |
| Start | `1` | Enter 1. The width supplies the leading zeros |
| Status | Enabled | Only enabled rules are eligible for binding |

3. Under **Segments** (编码段), edit existing rows. Use **＋ Fixed text**, **＋ Date** and **＋ Sequence** for missing rows. Remove unused example segments and put these in order.

| Position | Segment | Input | Example |
| --- | --- | --- | --- |
| 1 | Fixed text | `PO-` | PO- |
| 2 | Date | `yyyyMMdd` | 20261216 |
| 3 | Sequence | Width `4` | 0001 |

4. Click **Check format and examples**. Expect today's date in the chosen zone. Check the prefix, date and four digits. Click **Cancel** to finish practicing.

::: tip Why do two previews differ?
The editor uses the starting value. The details view estimates upcoming numbers from the current sequence. Neither preview allocates or reserves a number.
:::

Compare all three segments and the example below them. If you see the default prefix, edit the first literal and check again.

[![Daily purchase number segments and preview](/images/guides/numbering-en.png)](/images/guides/numbering-en.png)

## When do I need a binding?

Saving a rule stores the format. A binding tells the system **which field receives the number**. Check the target and impact before proceeding.

1. Save a fresh rule in a test environment. For a custom form, add an automatic numbering field in the [form designer](../form/forms) and save the design first.
2. Return to **Numbering rules → Usage configuration**. Select your rule and search by business name and target field. Check the target, current binding and maximum length.
3. If already bound, stop and confirm whether replacement is intended. Only then choose **Save binding** and confirm.
4. After a real business save, use **More → Sequence records** on the rule row to check the period and latest code. A preview creates no issuance record.

| Problem | What to check |
| --- | --- |
| Daily reset rejected | Include a full date such as `yyyyMMdd` and exactly one sequence at the end |
| Missing target | Check the saved form design or the module's registered automatic numbering fields. Plain text inputs cannot be bound directly |
| Unavailable rule | Check its status and previous bindings. Replacement needs a never-bound rule with an unused prefix |
| Return to old numbering | History is read-only. Replacement leaves existing numbers intact. Previously bound rules cannot be reused. Check with the process owner first |

Continue to [list and form layouts](../components/page-settings) · [System settings](../system/settings)

## Developer example

This calls the preview used by the draft editor. It returns examples without consuming a sequence number.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.codeRuleValidate({
  body: {
    data: {
      timezone: 'Asia/Shanghai', resetPeriod: 'day', start: '1',
      segments: [
        { type: 'literal', value: 'PO-' },
        { type: 'date', format: 'yyyyMMdd' },
        { type: 'sequence', width: 4 }
      ]
    }
  }
})
console.log(data.codes)
```
