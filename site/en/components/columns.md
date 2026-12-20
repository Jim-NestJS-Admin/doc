# Custom cells and row actions

## Highlight a number and append an action

Keep all props in the [device list](../frontend/list). Replace the self-closing `CrudPage` tag with paired tags. Insert these slots and implement `inspect` in the parent. Use just the first slot when the default Details action is sufficient.

```vue
<template #cell-deviceNo="{ text }">
  <strong>{{ text }}</strong>
</template>
<template #row-actions-extra="{ row, disabled }">
  <el-button :disabled="disabled" @click="inspect(row)">Details</el-button>
</template>
```

`text` preserves formatting and masking. `row-actions-extra` appends to built-in actions. `row-actions` replaces them.

## Verify

Test standard and virtual tables in both languages at 390 pixels. Gate the detail button on the appropriate permission. The endpoint must independently check roles, organization scope and field visibility.
