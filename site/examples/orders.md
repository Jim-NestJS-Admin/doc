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

## 从采购申请走到入库 {#receiving}

本节演示脚本在源仓中。导出项目时，请在 `jim init` 预览和创建两次命令中都加上 `--with-examples`。

用另一个含 `supplier` 的[独立项目](../cli/create)。先初始化独立测试库，创建一个启用的合成供应商并记下 ID。本例允许租户内共享启用供应商，由申请人填单价，两位审批人依次核价。全程使用合成数据。

在导出的 server 运行以下命令。前两条只规划和预览。逐项核对表名、权限、迁移和页面后，才使用本次预览的指纹。

```bash
pnpm jim plan .agents/skills/jim-approval/references/receiving.json
node dist/scripts/codegen.js .agents/skills/jim-approval/references/receiving.json --preview --json
node dist/scripts/codegen.js .agents/skills/jim-approval/references/receiving.json --write --confirm FINGERPRINT --json
pnpm jim sync
pnpm jim sync --apply DIGEST
```

1. 将 `examples/delivery/request.review.ts.txt` 的校验并入 `src/modules/receiving/request.review.ts`。新增和修改在同一事务中校验供应商。向另一个租户借一个测试 ID，应拒绝保存。若供应商还有组织范围，请另加可见性检查。
2. 按[生成教程](../quick/generate)完成构建、迁移、菜单、接口导出与客户端生成。给套餐和角色开通采购单、供应商详情与审批权限。发布来源为 `receiving/request` 的两级流程，申请人不能兼任审批人。
3. 新增一张单据。填 PEN 两件、单价 1.25，PAD 三件、单价 0.10。合计应为 2.80。一级审批退回，将 PEN 改为四件，重新提交并逐级通过。详情显示 5.30，[历次送审](../workflow/business)仍能看到旧的 2.80。
4. 在 server 运行 `node examples/delivery/check.mjs` 演练中断和重试。再按 `examples/delivery/README.md` 把有权读取这次流程的参与人会话接到 `verifyStock`。使用核准后的单据版本，验收一张入库凭证、两条流水、合计七件。换请求键也不能多入库，撤权后重试必须拒绝。

生成器提供单据及审批。演练账本只写本机临时文件，使用 Node 22.13+ 的实验性 SQLite。正式库存还需要独立办理权限、供应商和核准版本的事务内校验以及业务审计。
