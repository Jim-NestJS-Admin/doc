# 从零开发订单管理

目标是通过一条订单记录理解从实体到页面的完整链路。在独立项目中启用 `order` 示例，使用合成数据。

```bash
pnpm jim init ../order-demo --modules order --setup
```

按[创建项目](../cli/create)确认导出，在新项目中完成初始化。

1. 对照 `server/src/modules/order/entity/test.entity.ts` 和 `controller/admin/test.controller.ts`，找出业务字段、查询白名单和路由。
2. 从 `test.menu.json` 跟到[页面源码](../reference/views)，对照 [CRUD 示例](../crud/crud)调整列显示。
3. 用一条测试记录验证查询、详情和审批预览。用另一租户确认相同编号不能读出原记录。

接口变更后先[同步契约](../backend/contracts)。页面空白时依次确认模块登记、菜单资源和角色权限。
