# 第一次改代码，给订单页加一个提示

**做完后**，查询区前面会多出「订单编码」四个字，列表里的数量会加粗。即使测试库一条订单都没有，也能看到第一处变化。整个练习不需要新增订单或改数据库。

## 1. 找到页面

先按[本地启动](../guide/start)打开管理端，用 `default` 租户登录。搜索菜单「订单测试」。如果你只想移动列或调整每页条数，可以直接用[模块配置](../components/page-settings)。

打开 `admin/src/views/order/test/index.vue`。找到这一行。

```ts
const { port, permissions } = generatedCrud("orderTest", "order:test");
```

`port` 告诉页面怎么读写数据，`permissions` 告诉页面每个按钮需要什么权限。`CrudPage` 是共用的列表和表单组件。CRUD 就是新增、查询、修改和删除这四类常用操作。

修改前先搜索 `DEMO`，记住输入框左边没有文字。修改后用同样的条件对照。

[![搜索 DEMO 后的订单查询区](/images/guides/crud-zh.png)](/images/guides/crud-zh.png)

## 2. 替换一小段模板

保留原来的 `<script setup>` 和外层 `<div>`。只把原来的 `<CrudPage ... />` 替换成下面这一段，然后保存文件。

```vue
<CrudPage :port="port" :permissions="permissions" page-key="order/test">
  <template #query-before>
    <span>订单编码</span>
  </template>
  <template #cell-qty="{ text }">
    <strong>{{ text }}</strong>
  </template>
</CrudPage>
```

`#query-before` 是组件留在搜索区前面的空位，`#cell-qty` 只负责数量这一列。`qty` 来自实体字段名。这里使用组件处理过的显示文字 `text`，保留原有的字段权限处理。

**如何验证**　回到订单测试页，看看有没有出现「订单编码」。输入 `DEMO` 并点击搜索。没有匹配记录时，空列表也是正常结果。有可见数量的行才会显示加粗效果。完成后撤销刚才这一段修改即可。

## 3. 看懂一次搜索

在浏览器开发者工具的「网络」中筛选 `order/test/page`，重新搜索。打开这条请求的载荷，重点看下面三个字段。实际每页条数由你的页面决定。

```json
{ "page": 1, "size": 20, "keyword": "DEMO" }
```

| 想知道什么 | 去哪个文件找 | 找哪个名字 |
| --- | --- | --- |
| 输入框怎样变成请求 | `admin/src/platform/generated-crud.ts` | `keyword: query.search` |
| 哪个接口收到请求 | [接口速查](../reference/api#crud) | `orderTestPage`，对应 `/admin/order/test/page` |
| 为什么输入数量搜不到 | `server/src/modules/order/controller/admin/test.controller.ts` | `keyWords` 只有 `orderNo`。数量用高级查询里的等于条件 |
| 数量列为什么叫 `qty` | `server/src/modules/order/entity/test.entity.ts` | 标注「数量」的字段 `qty` |

::: tip 改完需要重新生成代码吗？
这次只改 Vue 页面，运行 `admin` 目录下的 `pnpm typecheck` 即可检查类型。以后修改接口字段或请求结构时，再看[同步接口](../backend/contracts)。
:::

看不到订单测试菜单时，先查[租户套餐](../permission/tenant)和 `order:test:page` 权限。能打开列表但没有提示时，检查是否改了正确的文件，以及「模块配置」是否还保留搜索框字段。

接下来试试[从数据表开发一个模块](../generator/codegen)，或看[同一套查询怎样给 AI 助手使用](../mcp/mcp-development)。
