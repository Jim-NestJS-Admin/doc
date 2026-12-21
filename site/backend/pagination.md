# 分页、筛选与排序

## 一页启用的设备

按[设备案例](../quick/manual)登记模块。控制器的 `pageQuery.keyWords` 允许编号和名称，`fieldEq` 允许开关，实体 `list.sortable` 声明可排序字段。用浏览器网络面板查看 `POST /admin/asset/device/page`。

```json
{
  "page": 1, "size": 20, "keyword": "DEV",
  "eq": { "enabled": true },
  "sort": [{ "field": "deviceNo", "order": "asc" }]
}
```

## 在 Vue 调用

在同步客户端后，从 `@/api/client` 引入 `api`。

```ts
const { data } = await api.assetDevicePage({
  body: { page: 1, size: 20, keyword: "DEV", eq: { enabled: true } }
})
const { list, total } = data
```

`list` 是本页，`total` 是当前账号在筛选范围内的总数。改变开关后回到第一页。检查关闭状态时保留 `false`，清除筛选时去掉整个键。新字段被拒时，先检查允许的字段和角色策略，禁止直接拼接 SQL。
