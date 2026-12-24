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

## 给设备列表增加一个筛选条件

完成[手动开发](../quick/manual)或[生成设备模块](../quick/generate)后，用启用、停用各一条设备做测试。先在浏览器网络面板复制分页请求，在开发环境保留原分页参数，加一个条件。

```json
{ "page": 1, "size": 10, "eq": { "enabled": false } }
```

1. 在设备控制器的 `@CrudController` 中检查 `pageQuery.fieldEq`，缺少时将 `enabled` 追加到现有数组。实体字段须为可查询的布尔列。用 `keyWords` 声明支持模糊匹配的文本字段。
2. 在列表组件切到停用，确认请求保留布尔值 `false`。切回全部时移除这个键。比较返回的 `list` 和 `total`，再换一个没有该字段读取权限的角色检查过滤限制。
3. 如果只改查询白名单，无需改表。新增列时，先为旧记录设计默认值，补迁移、实体、DTO 校验和页面声明，再更新 [OpenAPI 和客户端](./contracts)。

| 开发任务 | 在哪里处理 | 怎么验证 |
| --- | --- | --- |
| 限制行和字段 | 控制器数据范围、[角色授权](../permission/access) | 列表、详情、导出和搜索逐个核对 |
| 加一个业务动作 | 在业务服务校验状态，控制器声明权限和返回 DTO | 直接调用时无权限必须失败 |
| 同步写多张表 | [写入与事务](./writes) | 让第二次写入失败，第一张表也不能留下变更 |
| 发起异步处理 | [任务管理](../system/tasks) | 重试后检查最终结果和重复记录 |
