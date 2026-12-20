# 表单设计与提交记录

**跟着做** · [实战：采购多表单审批](../examples/node-forms) 用一张采购申请，演示财务和仓库怎样各填一份表，复核人怎样核对两份记录。

## 先做一张只有一个问题的申请表

1. 打开 **表单与流程 → 表单定义 → 新建表单**，命名为「采购申请」。
2. 添加一个输入框。标题填「采购事由」，字段标识填 `note`，打开必填。预览时输入「办公椅 12 把」。
3. 保存后在列表中找「采购申请」，记下版本。以后修改设计时保留字段标识，让流程仍能识别这个答案。

[![采购申请、财务核验、仓库登记三张表单及版本](/images/guides/forms-zh.png)](/images/guides/forms-zh.png)

**做完后检查**　列表中出现的是可反复使用的空白表单。预览输入的办公椅没有成为一条申请。要走审批，下一步[配置流程](../workflow/workflow)。

## 选择已有订单 {#business-reference}

已有订单时，申请人只需选一条记录，复核人就能看到订单编码、报送单价和当前数量。需要逐行填写新商品时，用下方的明细表格。

1. 用有订单列表权限的测试账号登录，确认同一租户的订单列表里有一条启用的订单。没有订单模块时也可以试用站点或栏目。
2. 打开 **表单与流程 → 表单定义**，新建「采购核价申请」。添加「业务数据引用」，字段名称填「关联订单」，字段标识填 `order`，开启必填。
3. 在右侧 **属性配置 → 业务来源** 选择「示例订单」。订单编码固定选中。保留单价和数量，或取消不需要的列。引用字段不能作为查询条件或自动编号。
4. 点击 **检查表单 → 填写预览 → 选择示例订单**。输入订单编码片段，搜索后点击行尾的「选择」。可更换或清除，预览不会发起审批。
5. 保存表单并[配置审批流程](../workflow/workflow)。如果由财务在办理时选订单，把这个字段放在[财务节点的独立表单](../examples/node-forms#order-review)上。

[![在订单选择器中按编码搜索](/images/guides/reference-picker-zh.png)](/images/guides/reference-picker-zh.png)

**找不到记录？** 先用同一账号检查原列表。未授权的来源不会出现。停用、删除或不在本人数据范围内的订单无法选择。「字段受限」表示缺少所选列的读取权限，可请表单设计者减少展示列。

### 接入自定义申请页

下面的示例假设表单还有 `note` 字段。将 `searchOrders` 返回的候选项交给用户选择，把 `purchaseValues` 返回值放入发起接口的 `values`。不要自己拼编号或把单价作为可信输入。

```ts [order-reference.ts]
import { api } from "@/api/client"

export const business = {
  source: "order/test",
  fields: ["orderNo", "unitPrice", "qty"]
}

export async function searchOrders(keyword: string, page = 1) {
  const { data } = await api.formReferenceSearch({
    body: { ...business, keyword, page }
  })
  return data.list
}

export function purchaseValues(selected: { value: string }) {
  return { note: "Office equipment", order: selected.value }
}

export async function readOrder(value: string) {
  const { data } = await api.formReferenceRead({ body: { ...business, value } })
  return data
}
```

`api.formReferenceSources()` 返回可用来源、列和 `live` 标志。表单设计使用 `type: "input"`、`field: "order"`、`meta: { business, queryable: false }`。保存后将服务端返回的 `values.order` 原样交给 `readOrder`，按 `cells` 展示可见值，用 `changed` 提醒记录有更新。

**扩展来源**　在服务端 `src/modules/form/service/business-sources.ts` 登记已有 CRUD 的资源路径、`snapshot` 和 `live` 列，第一列须能识别记录。需要限制可选状态时，在来源 CRUD 开放相应等值过滤，再配置 `enabled`。确认该资源启用了所需的数据范围，分别用本人、其他组织和字段受限账号测试。升级时先运行 `FormReference1814906215538` 迁移。

## 给采购单加明细和报价单 {#purchase-lines}

**先在测试环境操作。** 打开「表单与流程 → 表单定义」，编辑采购申请，保留原来的采购事由。依次点击左侧的「明细表格」和「附件上传」。选中画布上的控件，在右侧调整配置。

| 控件 | 字段标识 | 如何设置 |
| --- | --- | --- |
| 明细表格 | `items` | 标题填「采购明细」，保留商品 `item`、数量 `qty`、单价 `price` 三列。勾选必填 |
| 附件上传 | `quote` | 标题填「报价单」，设置数量上限，勾选必填 |

点击「检查表单」，然后保存。已有流程需要**选用新表单版本并重新发布流程**。旧申请继续按原版本显示。下一步按[采购会审教程](../examples/node-forms#purchase-review)添加财务凭证并核对合计。

- 每张明细表最多 100 行、12 列。文本最多 200 字，数量为 1 至 99999 的整数，单价非负且最多两位小数。数量和单价各最多一列，两者都有才显示小计和合计。
- 每个附件字段最多 5 个文件，单个 PNG、JPG、WebP 或 PDF 不超过 10 MB。上传人需要文件上传权限。移除附件仅从本次填写中移除引用。
- 如果提示第几行有错，先检查该列的类型和必填开关。不要保留空行。上传未结束时请等候再提交。

### 自定义发起页

选择文件时用 `crypto.randomUUID()` 创建请求键，重试同一次上传时沿用它。将 `uploadQuote` 返回的编号交给 `purchaseValues`，把结果作为发起申请接口的 `values`。只提交原始单元格，额外的小计、合计列会被拒绝。

```ts [purchase.ts]
import { api } from "@/api/client"

export async function uploadQuote(file: File, requestKey: string) {
  const { data } = await api.fileAssetFormUpload(
    { body: { file } },
    { headers: { "Idempotency-Key": requestKey } }
  )
  return data.id
}

export function purchaseValues(fileId: string) {
  return {
    note: "Office equipment",
    items: [
      { item: "Chair", qty: 12, price: 369.90 },
      { item: "Monitor arm", qty: 6, price: 99.99 }
    ],
    quote: [fileId]
  }
}
```

## 以请假申请为例

在「表单与流程 → 表单定义」添加请假事由和天数，给字段设置稳定的键，如 `reason` 和 `days`。配置必填、数字范围后先预览，分别尝试空值和超出范围的天数。

设计器的规则和服务端可接受的字段需要一致。使用 `/admin/form/definition/inspect` 检查解析出的字段，`validate` 检查规则。修改已使用的定义时通过 `revise` 创建新版本，保留旧记录所用的定义。

## 先验证，再决定是否保存

只想检查天数格式时，向 `POST /admin/form/definition/validate` 发送下面的请求体。`123` 代表当前表单版本的记录 ID。

```json
{
  "definitionId": "123",
  "data": { "reason": "年假", "days": 2 }
}
```

成功时响应的 `data.valid` 是 `true`。把天数改成字符串 `"两天"` 再试一次，数字字段应返回错误。两次调用都不会创建提交记录。

| 你的目的 | 下一步 |
| --- | --- |
| 收集问卷、登记资料 | 用下方的独立提交接口 |
| 提交请假并发起审批 | 直接[发起申请](../workflow/workflow)，让流程创建主单 |
| 办理人补填结果 | 从本人的[待办](../system/inbox)进入，用 `taskValues` 提交 |

## 提交和查看

只收集数据时向 `POST /admin/form/submission/add` 传入以下请求体，将示例编号替换为当前定义 ID。

```json
{"data":{"definitionId":"123","values":{"reason":"年假","days":2}}}
```

在「提交记录」中核对字段和值。需要审批时从[流程管理](../workflow/workflow)绑定表单并发起申请。已有原稿的 CMS 审核可直接选择业务单据。

## 归档并恢复未使用的表单

例如你试做了一张「访客申请」，还没有人提交，也没有被流程或 CMS 引用。

1. 打开 **表单与流程 → 表单定义**。只有一版时点 **更多 → 归档表单**，核对名称和版本再确认。
2. 有多版时，先从 **更多 → 版本历史** 归档旧版，再归档最新版。这样列表不会意外启用旧版。已使用的版本必须保留。
3. 从工具栏打开 **表单归档库**，搜索「访客申请」。先恢复最高版本，再按需恢复旧版。回到主列表后可以继续修订。

调用 `POST /admin/form/definition/set-archived` 时，从当前行读取 `id` 和并发控制版本号 `version`，它与修订序号可能不同。恢复时使用归档库返回的新 `version`，设置 `archived` 为 `false` 并省略 `retireCurrent`。

```json
{"id":"42","version":1,"archived":true,"retireCurrent":true}
```

## 开发示例

读取已保存的表单定义。下文用独立的请假表演示字段校验。

在已登录的管理端项目里使用。导入放在文件顶部，调用放在异步函数或 Vue 的 `<script setup>` 中。

```ts
import { api } from '@/api/client'

const { data } = await api.formDefinitionPage({
  body: { page: 1, size: 20 }
})
console.table(data.list.map(({ name, revision }) => ({ name, revision })))
```

[查看接口与权限码](../reference/api#forms)
