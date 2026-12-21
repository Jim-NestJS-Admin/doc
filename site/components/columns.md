# 自定义列与行操作

## 突出编号并追加一项操作

在[设备列表](../frontend/list)中保留 `CrudPage` 的所有属性，把自闭合标签改成一对标签。在其中插入下列片段，`inspect` 是页面自行实现的详情函数。

```vue
<template #cell-deviceNo="{ text }">
  <strong>{{ text }}</strong>
</template>
<template #row-actions-extra="{ row, disabled }">
  <el-button :disabled="disabled" @click="inspect(row)">Details</el-button>
</template>
```

`text` 是当前列用于展示的文字，使用它可以保留格式化和脱敏。`row-actions-extra` 保留默认操作，`row-actions` 会替换默认操作。已有详情按钮时只需第一段。

## 验收

进入普通表格和虚拟表格，分别在中英文的 390 像素宽窗口核对操作列。若调用详情接口，按钮按详情权限控制，服务端仍需校验角色、组织和字段权限。
