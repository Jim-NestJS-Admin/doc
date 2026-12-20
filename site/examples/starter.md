# 从初始化到供应商准入

想做一个按组织管理的供应商目录？先检查会生成哪些接口和权限，再用项目里已有的示例体验送审。供应商电话对普通角色默认脱敏，超级管理员可查看原值，审批只需要看名称。

## 1. 先看计划，不连接数据库

按[本地启动](../guide/start)准备并排的 `server` 和 `admin` Git 仓库。进入原始的 `server`，运行以下命令。

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm jim doctor
pnpm jim plan supplier --approval
```

`doctor` 默认离线检查 Node、关键依赖、Git、环境配置和接口契约。[项目诊断](../generator/codegen#project-doctor)介绍如何在本机核对数据库。计划中的 `dataScope` 应为 true，`privateFields` 包含 `contactPhone`。查看 `review.submitPermission` 确认单独的送审权限。规划自己的业务时可以把 supplier 换成 [ModuleSpec 文件](../generator/codegen)。

## 2. 选择要启用的模块

已有完整项目时可以跳到第 3 步。以下命令从干净源码创建一份独立副本。先查看目标路径和两个版本号，确认后才加 `--apply`。

```bash
pnpm jim init ../demo --modules supplier,member
pnpm jim init ../demo --modules supplier,member --apply
```

| 选择 | 新项目运行时 |
| --- | --- |
| 省略模块参数 | 保留公共后台、表单、审批等基础能力，关闭下列四个模块 |
| `supplier` | 供应商列表和准入审批 |
| `order` | 示例订单及核价审批 |
| `cms` | 站点、栏目和内容 |
| `member` | 独立会员，自动启用依赖的 CMS |

初始化从 Git 索引导出前后端。父目录必须存在，目标目录必须全新。不会复制本地环境变量文件、依赖、Git 历史或发布工作流。检查 `demo/jim-project.json` 和 `demo/server/src/examples.ts`。源码、公共迁移和接口类型仍然保留，测试与契约导出覆盖全量模块。请勿在已有审批实例的项目中随意取消模块。

在新目录分别建立 Git 仓库并提交初始版本，随后按[本地启动](../guide/start)从创建环境文件开始，在独立的本机环境安装依赖、初始化数据库和菜单。不要让练习项目指向已有业务库。初始化命令本身不启动服务或修改数据库。

## 3. 试一次送审

1. 打开 **业务模块 → 供应商**，新增一家测试供应商并启用。菜单不可见时，先核对所选模块、本机迁移和菜单，再检查租户套餐和角色的 `purchasing:supplier:page`。
2. 在 **流程管理** 新建流程，选择 **业务单据 → 供应商准入**。添加一名有该组织供应商详情权限的审批人，发布流程。
3. 回供应商列表点 **送审**，核对名称和流程版本。送审人需要详情、`purchasing:supplier:submit` 和 `workflow:instance:add`。未发布流程时确认按钮不可用。
4. 在 **我的待办** 打开审批单。通过后回到列表查看状态。审批中和已通过的记录锁定，驳回或撤回后可以修改再送审。

![隔离浏览器中的供应商送审确认](/images/guides/supplier-zh.png)

## 4. 在自己的业务中复用

[开发 MCP](../generator/codegen) 的 `inspect_module` 和离线计划共用规格。普通模板生成实体、控制器、模块、菜单、迁移和页面。接入审批还需要实现业务规则。仓库中的供应商已完成这些定制，看到同名冲突请停止覆盖。

```ts
// server/src/modules/purchasing/service.ts
export class SupplierService extends DocumentReviewService<SupplierEntity> {
  protected readonly entity = SupplierEntity
  protected readonly source = 'purchasing/supplier'
  protected readonly enabledField = 'enabled'
  protected readonly fields = [{ field: 'name', title: '供应商名称' }] as const
  protected isEnabled(row: SupplierEntity) { return row.enabled }
}
```

使用支持项目 Skills 的客户端时，可加载 `server/.agents/skills/jim-approval/SKILL.md`，输入「用 $jim-approval 检查供应商送审是否泄露电话，并列出并发回写验收步骤」。

`fields` 决定条件和历史快照能读取哪些值。后端复查详情权限和组织范围，用版本与行锁保护送审及回写。前端复用 `ReviewCrudPage.vue`，由生成的接口客户端提交编号、版本和流程编号。参阅[审批规则](../workflow/workflow)和[接口清单](../reference/api#starter)。

在独立测试库运行 `pnpm test:e2e -- test/codegen.e2e-spec.ts test/stage6-smoke.e2e-spec.ts`。测试库会清理数据。检查其他租户读不到记录、并发只生成一份申请、审批快照没有电话、回写后不能再删除。

## 5. 给设备领用单加审批

进入新项目的 server 目录，先用随附的设备领用规格查看文件清单。

```bash
npm run build
node dist/scripts/jim.js plan .agents/skills/jim-approval/references/access.json --approval
```

找到 `review.generated: true`。命令里的 --approval 表示要看审批方案，真正开启生成的是规格中的以下选项。

```json
{
  "scopeEnabled": true,
  "deleteMode": "soft",
  "exportEnabled": false,
  "reviewFields": [
    "device",
    "reason"
  ]
}
```

单表需要启用组织隔离和软删除，并有一个非空的 enabled 布尔字段。reviewFields 只选 1 到 20 个不重复、非空、可公开的标量字段。这里仅向审批人展示设备名称和领用事由。不要添加受字段权限保护的列。审批状态和实例编号由服务端维护。

1. 按[开发 MCP 指南](../generator/codegen)预览和写入。逐项核对实体、控制器、审批服务、模块、迁移、菜单、页面和 review.document.json，遇到同名冲突先停止。
2. 注册 AccessModule、迁移和 asset/access 前端页面。导出 OpenAPI，重新生成客户端和 CRUD 描述。核对后再对获准的库执行迁移、补齐菜单和授权。
3. 在流程管理中选择业务单据「设备领用」，配置审批人并发布。申请人需要单据详情、送审、流程发起权限。审批人需要单据及对应字段的读取权限。用[交付检查](../generator/codegen#module-audit)定位缺项。

### 驳回后怎样查原稿

用两级审批的设备领用单试一次。先填写「外出培训使用」，请复核人驳回并要求补充地点和归还日期。申请人在原单补齐资料，重新提交，审批通过后再回到列表。

1. 在「设备领用」找到同一台设备，点「审批进度 → 历次送审」。
2. 对比最近两次送审。新记录应显示补充后的地点和日期，旧记录仍显示「外出培训使用」。展开旧记录，点「完整记录」核对驳回意见。重提会产生新流程实例，每次送审单独留档。
3. 检查「申请人」和「所属组织」显示名称。若无可见名称，界面显示占位符。切换英文后检查菜单、面包屑和「创建时间」，业务内容保留原文。

这里只列出当前用户有权查看的送审。若同事看到的次数更少，先检查他是否参与相应实例，以及是否仍可查看这张单据。接入自定义模块见[双语标题与历史查询](../generator/codegen#submission-history)。

## 6. 核对带明细的采购单

下面是独立采购测试项目。进入「业务模块 → 采购单」，在 PO-7359498 这一行点「审批进度」。核对两行明细，5 × 28.50 加上 12 × 3.25 应为 181.50 元。

![隔离项目中的采购列表和审批进度入口](/images/guides/procurement-zh.png)

同目录的 procurement.json 提供主子表 CRUD 骨架。服务端还需要核对供应商范围，用分计算小计和总额，保存送审版本与当时的明细。下面从 `@/components/Crud/BusinessDocument.vue` 引入单据组件，snapshot 和 rows 只传这次送审且当前用户有权查看的数据。

```vue
<BusinessDocument
  title="PO"
  :record="snapshot"
  number-field="orderNo"
  currency="CNY"
  :amount="{ field: 'totalAmount', label: 'CNY', kind: 'money' }"
  :fields="[{ field: 'supplierName', label: 'Supplier' }]"
  line-title="Items"
  :lines="rows"
  :columns="[
    {field:'product', label:'Product'},
    {field:'quantity', label:'Qty', kind:'number', sum:true},
    {field:'unitPrice', label:'Price', kind:'money'},
    {field:'amount', label:'Subtotal', kind:'money', sum:true}
  ]"
/>
```

页首显示送审金额，表尾只合计标有 sum 的列。隐藏、脱敏或缺值时不推算该列合计。把窗口缩到 390 像素，逐项检查商品和小计。退回改量重提后，核对旧单金额不变。ReviewTrail 显示节点进度，有权限时展示最近四条记录。

## 7. 生成带明细的物资领用单 {#supply-request}

目标是让申请人只填物资、数量和单价。审批人看到送审当时的明细，申请人改量重提后仍能对比旧稿。

在 server 目录运行下列命令，检查计划里的 `document.lines.resource` 是否为 `line`，`review.generated` 是否为 true。下面的 JSON 是示例文件中 options 的一部分。

```sh
pnpm build
pnpm jim plan .agents/skills/jim-approval/references/supply.json
```

```json
{
  "reviewFields": ["subject", "purpose"],
  "reviewLines": {
    "fields": ["item", "quantity", "unitPrice"],
    "quantity": "quantity",
    "unitPrice": "unitPrice"
  }
}
```

1. 打开 `.agents/skills/jim-approval/references/supply.json`。模板选 masterDetail，开启组织范围和软删除，主表保留必填布尔字段 enabled。使用一张子表，声明 3–20 个不重复、必填且无字段权限限制的明细字段。数量用正整数，单价用非负 money，精度为两位小数。
2. 用 [MCP 工具](../generator/codegen) 先预览，检查覆盖范围并取得写入授权。领用示例应生成 10 个文件，包含两份迁移和 review.document.json。注册 RequestModule、主表和子表迁移、导航页面。重新导出 OpenAPI 并生成前端客户端。在两个语言包的 `documents.supply.request` 下配置 title、subject、purpose 和 lines 下的 title、item、quantity、unitPrice。
3. 在获准的测试环境执行迁移、同步菜单。给经办人开通领用单新增、修改、详情、送审和流程发起权限。给两位复核人分配同组织的详情与办理权限。在「流程管理」新建流程，来源选「业务单据 → 物资领用」，按顺序添加部门初审、资产复核并发布。按[诊断清单](../generator/codegen#project-doctor)检查开通结果。
4. 进入「业务模块 → 物资领用」，新增「办公用品领用」，录入下表。编辑器显示预计合计。保存时后端在同一事务中写入主单、明细并按分计算总额。不要从客户端提交 `reviewTotal` 或 `lineAmount`。

| 物资 | 数量 | 单价（元） | 小计（元） |
| --- | ---: | ---: | ---: |
| A4 复印纸 | 5 | 28.50 | 142.50 |
| 黑色签字笔 | 10 | 3.25 | 32.50 |

5. 点「提交审批」，核对 175.00 元。初审驳回后回原单把 5 改成 4，再提交。两人依次通过后，列表应显示「已通过」和 146.50 元。「审批进度 → 历次送审」中的驳回稿仍是 175.00 元。

模板支持 1–200 行，明细快照上限为 256 KiB。含税折扣、汇率和多子表需要自定义计价。见[审批保护与恢复](../workflow/workflow#review-guards)。

### 全新目录的第一次检查

从 `server` 执行 `pnpm build`，再运行 `pnpm jim review` 和 `pnpm jim verify`。没有 Git 历史时，前端只在来源路径、契约摘要都与随附清单一致时复用原生成版本。首次生成有变化的契约前，先在后端审查并提交 OpenAPI。两仓尚未初始化时 `jim doctor` 将 `git.clean` 标为 `skipped`，完成独立建仓和首次提交后再检查。

设备巡检不需要核价。执行 `pnpm jim plan .agents/skills/jim-crud/references/inspection.json --approval`，或读取开发 MCP 的 `jim://codegen/examples/inspection`。明细可选 1–20 个不同的必填公开字段，省略数量和单价。检查 `item` 和 `result`、禁止自审和快照版本，无须验收合计。
