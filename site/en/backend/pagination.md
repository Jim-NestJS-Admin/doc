# Pagination, filters and sorting

## A page of enabled devices

Register the [sample](../quick/manual). The controller permits number and name in `pageQuery.keyWords` and the switch in `fieldEq`. The entity sets `list.sortable`. Inspect `POST /admin/asset/device/page` in Network.

```json
{
  "page": 1, "size": 20, "keyword": "DEV",
  "eq": { "enabled": true },
  "sort": [{ "field": "deviceNo", "order": "asc" }]
}
```

## Call from Vue

Import `api` from `@/api/client` after generating the client.

```ts
const { data } = await api.assetDevicePage({
  body: { page: 1, size: 20, keyword: "DEV", eq: { enabled: true } }
})
const { list, total } = data
```

`list` contains the current page. `total` counts all matching rows visible to the caller. Go back to page one on filter changes. Keep `false` for disabled devices and omit the key to clear the filter. Check allowed fields and role policies when adding a filter. Never interpolate client fields into SQL.
