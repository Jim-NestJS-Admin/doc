# 后端开发手册

跟踪一笔订单查询，确认每一层负责什么，再新增接口。

## 从入口到数据

1. 在 `server/src/modules/order/controller/admin/test.controller.ts` 核对端、资源权限和允许的操作。用[接口索引](../reference/api#crud)对照请求参数。
2. 在 `entity/test.entity.ts` 核对字段、租户索引和软删除约束。列表、详情和导出都应受到[字段权限](../permission/access)限制。
3. 在 `service.ts` 看自定义动作如何取得上下文。复用现有 CRUD 查询。跨表写入传递同一事务管理器，避免自行拼接租户条件。

## 验证接口

```bash
pnpm typecheck
pnpm test
pnpm openapi:export
```

核对契约差异，再[同步前端](../backend/contracts)。分别用正常角色、无权限角色和其他租户读取同一条测试记录。后两者均不得拿到记录。
