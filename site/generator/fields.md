# 字段、默认值与数据范围

## 一个开关的两个默认值

在[设备规格](../quick/generate)中找到 `enabled`。

```json
{
  "property": "enabled",
  "column": "enabled",
  "label": "启用",
  "type": "boolean",
  "defaultValue": true
}
```

数据库默认值只在插入时未指定值才生效。前端开关在用户点击前就可能初始化为 `false`。检查预览中的迁移默认值为 1，普通页面的 `addDefaults` 或审批页的 `adapter.addDefaults` 包含 `enabled: true`。不要把字符串 `"true"` 当布尔值。

## 检查可见范围

1. `scopeEnabled` 打开后，给测试人员分配不同组织范围。
2. 新增时保留默认开启，再新增一条手动关闭，编辑第二条名称。刷新后分别为开和关。
3. 用范围以外的角色按编号精确查找，核对列表和详情。字段不可见时避免在自定义列拼出原值。
