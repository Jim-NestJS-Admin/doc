# 从零开发订单管理

用内置示例做一张能搜索、能送审的测试单。以下操作仅限独立开发环境，生产部署隐藏订单测试。需要交付自己的订单时，按[设备模块](../quick/manual)另建业务键和表，避免依赖测试路由。

## 1. 创建一份只带订单示例的项目

在已构建的 `server` 中预览目标，确认目录后执行第二条。

```bash
pnpm jim init ../order-demo --modules order --setup
pnpm jim init ../order-demo --modules order --setup --apply
```

按照[本地启动](../guide/start)在新目录安装依赖、初始化空库并登录。先在页面搜 `DEMO`，建立对照。

## 2. 写业务字段

在 `server/src/modules/order/entity/test.entity.ts` 找到订单编码，试着把必填输入框改成下列结构。保留已有索引和审批字段。

```ts
@CrudField({
  label: '订单编码',
  list: { sortable: true },
  form: { component: 'input', required: true },
  code: { charset: 'unrestricted' },
})
@IsString()
@MaxLength(64)
@Column({ name: 'order_no', type: 'varchar', length: 64 })
orderNo: string;
```

单价 `unitPrice` 使用十进制字符串，数量 `qty` 接受整数，状态 `state` 使用 `sys.common_status`。字段类型变化需要单独迁移。前端不能写入审批状态。

## 3. 配置服务和查询

在 `server/src/modules/order/service.ts` 用业务源关联审批。`isEnabled` 根据字典值判断能否使用。单价不参与下列审批查询。

```ts
import { Injectable } from '@nestjs/common';
import { DocumentReviewService } from '../workflow/service/document-review.service.js';
import { TestEntity } from './entity/test.entity.js';
@Injectable()
export class OrderService extends DocumentReviewService<TestEntity> {
  protected readonly entity = TestEntity;
  protected readonly source = 'order/test';
  protected readonly enabledField = 'state';
  protected readonly fields = [
    { field: 'orderNo', title: '订单编码' },
    { field: 'unitPrice', title: '单价', queryable: false },
    { field: 'qty', title: '数量', numeric: true },
  ] as const;
  protected isEnabled(row: TestEntity) {
    return row.state === '1';
  }
}
```

打开 `controller/admin/test.controller.ts`。控制器将 `service` 绑定到 `OrderService`，使用 `order/test` 前缀。以下配置让关键词只搜订单号，数量和状态使用精确匹配。

```ts
pageQuery: {
  keyWords: ['orderNo'],
  fieldEq: ['unitPrice', 'qty', 'state'],
}
```

去掉 `qty` 做一次本地对照，确认数量条件不再可用后恢复。调整接口后先[同步契约](../backend/contracts)。

## 4. 把菜单接到 Vue

在 `test.menu.json` 中核对 `order:test:page` 和 `order:test:submit`。在 `admin/src/views/order/test/index.vue` 挂载审核页。

```vue
<script setup lang="ts">
import ReviewCrudPage from "../../workflow/ReviewCrudPage.vue";
</script>
<template><ReviewCrudPage source="order/test" /></template>
```

`ReviewCrudPage` 根据来源选择接口并接入送审按钮。按[第一次改代码](../guide/first-change)加入提示。

## 5. 做四个对照

用合成订单输入编号、数量和状态，先测试分页，再检查详情和审批预览。换无送审权限的角色，再换另一个租户。前者不能提交，后者读不到这条记录。最后核对[审批快照](../workflow/business)和[操作日志](../system/audit)。
