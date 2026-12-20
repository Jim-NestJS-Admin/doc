# 列表、搜索与编辑

## 建一个列表

按[手写版](../quick/manual)先登记接口，完成客户端同步。在 `admin/src/views/asset/device/index.vue` 放入以下内容。

```vue
<script setup lang="ts">
import CrudPage from "@/components/Crud/CrudPage.vue";
import { generatedCrud } from "@/platform/generated-crud";
const { port, permissions } = generatedCrud("assetDevice", "asset:device");
const addDefaults = { enabled: true };
</script>

<template>
  <div class="generated-page">
    <CrudPage
      :port="port"
      :permissions="permissions"
      :page-key="'asset/device'"
      :add-defaults="addDefaults"
    />
  </div>
</template>
```

## 从查询到保存

`generatedCrud` 用操作前缀连接接口，权限前缀决定按钮。`page-key` 要与当前页面匹配，避免复用其他列表的设置。`port.describe` 提供可显示的列和表单。输入 `DEV`，打开详情，编辑后核对请求携带 ID 与原版本。

[![英文切换前的设备列表](/images/guides/ledger-zh.png)](/images/guides/ledger-zh.png)

勾选关闭状态的记录，查看编辑弹窗。不要在编辑时把 `false` 当作空值套用新增默认值。若缺少按钮，先[核对授权](../permission/checks)。
