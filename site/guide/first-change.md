# 第一次改代码，给订单页加一个提示

在订单测试页的查询框上方添加一行「按订单编号搜索」。本练习不需要写入订单，也不会改变其他单据的页面。

## 1. 认出页面入口

用 `default` 登录，打开「订单测试」，在搜索框输入 `DEMO` 查看当前效果。看不到菜单时先确认项目保留了 `order` 模块及其角色授权。

[![修改前的订单查询区](/images/guides/crud-zh.png)](/images/guides/crud-zh.png)

打开 `admin/src/views/order/test/index.vue`。它把 `order/test` 交给 `admin/src/views/workflow/ReviewCrudPage.vue`。后者同时服务多种审批单据。只想调整订单时，改入口文件就够了。

## 2. 替换入口文件

保留原组件，外面放两行网格。第一行按提示内容决定高度，第二行给表格和审批操作。

```vue
<script setup lang="ts">
import ReviewCrudPage from "../../workflow/ReviewCrudPage.vue";
</script>
<template>
  <div class="order-demo">
    <el-alert title="按订单编号搜索" type="info" :closable="false" />
    <ReviewCrudPage source="order/test" />
  </div>
</template>
<style scoped>
.order-demo {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  height: 100%;
  gap: 8px;
}
</style>
```

## 3. 看效果和请求

保存后刷新，确认提示只在订单页显示，窄屏仍能使用分页。再次搜索 `DEMO`。开发者工具的网络面板中找到 `POST /admin/order/test/page`。请求里的 `keyword` 会传给 `server/src/modules/order/controller/admin/test.controller.ts` 配置的 `keyWords: ['orderNo']`。

没有订单时可以用空列表完成练习。若页面没有变化，核对当前端口对应的工作区。恢复原文件后继续[手动开发设备管理](../quick/manual)。
