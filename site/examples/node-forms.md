# 实战：一张采购单，三个部门分别填表

采购部申请 **12 把办公椅**。财务只需要写付款用途，仓库只需要写收货库位。两边都同意后，复核人应当能核对原申请和两份办理记录。

跟着做完，你会得到一个可以在「我的消息」里直接办理的流程。示例只登记信息，不会付款或变更库存。

![采购会审流程图，财务核验与仓库登记并行，合并后复核](/images/workflow/flow-zh.png)

## 1. 准备三张表

在测试租户的 **表单与流程 → 表单定义** 里分别新建三张[表单](../form/forms)。每张放一个必填的单行文本框，保存第一版。下面故意让三个字段都叫 `note`，用来验证每份答案独立保存。

| 表单名称 | 字段标题 | 谁填 | 示例值 |
| --- | --- | --- | --- |
| 采购申请 | 采购事由 | 发起人 | 办公椅 12 把 |
| 财务核验 | 付款用途 | 财务专员 | 办公费 |
| 仓库登记 | 收货库位 | 仓库人员 | A-02 |

准备两个不同的办理账号，分别负责财务和仓库。复核可以再指定一人。示例截图使用测试管理员兼任仓库和复核，实际业务可分开指派。

::: tip 什么时候只用一张表？
如果财务只是纠正主单上的金额，在「表单字段权限」中给该节点开放金额字段即可。要保留每个人的独立答复，或让多个部门同时填写，就用办理表单。
:::

## 2. 把表单放在对应的节点

1. 在 **流程管理 → 新建流程 → 流程设置** 里填写「采购会审」。审批对象选「自定义表单」，绑定 **采购申请 · v1**。
2. 在申请人下方点 **＋**，添加并行分支。给两条分支分别添加审批人节点，命名为「财务核验」「仓库登记」。在「审批设置」里指定不同的成员。
3. 点财务节点，切到 **办理表单**，选 **财务核验 · v1**。预览里应该看到必填的「付款用途」。仓库节点同样绑定 **仓库登记 · v1**。
4. 在合并节点**下方**新增审批人「复核」。不绑定新表，只打开 **查看本轮其他办理表单**。财务和仓库节点保持关闭。
5. 点 **检查流程**，保存草稿，再从列表发布。流程卡片上的「需填表」表示同意前要提交一份答复。

![财务节点的办理表单页签，绑定第一版，付款用途必填](/images/workflow/settings-zh.png)

绑定表单后不能自动通过无人办理的节点，也不能跳过重复审批人。多人会签时，每个办理人各填一份。**版本固定**，后续新建财务表 v2 不会改变这条流程。要用 v2，需要创建流程新版本、重新选择并发布。

## 3. 走一遍采购会审

**发起人** 在「审批工作台 → 发起申请」选择采购会审，输入「办公椅 12 把」并提交。财务和仓库现在都应有待办。

**财务** 打开「[我的消息](../system/inbox) → 我的待办」，在「本次需要填写」录入「办公费」并同意。此时复核人还没有这张复核待办。

**仓库** 在「审批工作台 → 我的待办」点 **办理**。先留空点同意，确认页面提示必填。再输入 `A-02` 并同意。下图蓝色区域是本次的答复，下方的采购事由仍是原值。

![仓库只填收货库位，申请内容仍为办公椅 12 把](/images/workflow/fill-zh.png)

**复核人** 打开新待办，展开 **办理表单记录**。应看到两份只读结果，每份都注明节点、办理人、轮次、表单版本和时间。核对之后再同意。

![复核人查看原申请、财务付款用途和仓库收货库位](/images/workflow/review-zh.png)

::: details 如果驳回、转交或重新提交，会发生什么？
- 驳回或转交不必填完办理表，未提交的答案不会交给下一人。
- 驳回后重提会开始新轮次。新待办从空表开始，本人以前提交的记录可按轮次回看。
- 查看其他人的授权只覆盖本轮已经提交的记录，并继续受字段权限约束。申请人身份本身不授予查看他人答复的权限。
:::

### 进阶练习：核对报价和付款凭证 {#purchase-review}

1. 按[明细和附件配置](../form/forms#purchase-lines)更新采购申请。在财务核验表单中添加必填的「附件上传」，标题填「付款凭证」，标识填 `proof`。把新版本分别绑定到主单和财务节点，保留复核节点查看办理记录的权限。发布后发起一张新申请。
2. 点「新增明细」填两行，人体工学椅 12 把、每把 369.90，显示器支架 6 个、每个 99.99。上传测试报价单，确认合计 **5038.74** 后发起。可以先把数量改成 0，看错误是否指向对应行，再改回正确数量。
3. 财务在**办理表单**上传付款凭证。放到下方的意见附件里，仍然无法满足表单必填要求。仓库完成登记后，复核人从「我的待办」打开申请。
4. 点击主单的「预览」核对报价，再展开「办理表单记录 → 财务核验」核对凭证。只做练习时，停在复核即可。

[![复核人看到采购明细、合计、报价单及财务办理凭证](/images/guides/approval-lines-zh.png)](/images/guides/approval-lines-zh.png)

自定义客户端从审批详情的 `form.values.quote` 取报价单编号。读取付款凭证时，从当前可见的 `taskForms` 中找到财务记录，另传该条记录的 `form.id` 作为 `entryId`，字段名用 `proof`，文件编号来自 `form.values.proof`。两个字段都存编号数组。

```ts [attachment.ts]
import { api } from "@/api/client"

export function readAttachment(
  instanceId: string, field: string, fileId: string,
  taskId?: string, entryId?: string
) {
  return api.workflowInstanceFormAttachment({
    body: { id: instanceId, field, fileId, taskId, entryId }
  })
}
```

返回值是文件 Blob。办理时带当前待办的 `taskId`。主单不传 `entryId`。如果字段不可见、已脱敏或附件不属于该记录，先刷新详情核对当前权限。普通文件中心不能直接下载表单附件。

### 核对已有订单的报价 {#order-review}

先按[选择已有订单](../form/forms#business-reference)配置表单。在审批工作台发起采购核价，选择一条单价 12.50、数量 3 的测试订单。提交后，在测试环境把同一订单改成单价 29.00、数量 5。用有订单读取权限的复核人打开 **我的待办 → 采购复核 → 办理**。

[![复核时单价保留提交值，数量显示最新值](/images/guides/business-reference-zh.png)](/images/guides/business-reference-zh.png)

- **提交时**　订单编码和单价保留提交值，单价仍为 12.50。重新发起时选择器显示 29.00。
- **实时**　每次打开单据重新读取数量，此时为 5。不要将历史单价与实时数量相乘作为原始报销金额。
- **权限变化**　收回来源权限、停用或删除订单后，引用内容不再可见。若仅隐藏单价，详情也会隐藏原单价。选择后、提交前发生变化时，重新选择再提交。审批通过不会修改订单。

### 只在财务核验时要求流水号 {#node-required}

付款申请提交时，银行还没返回打款流水号。把流水号放在**主单**，到财务同意时再补齐，仓库就能独立办理。如果要每位财务人员各交一份凭证，请用上面的独立办理表单。

1. 在「表单定义」新建采购付款申请。添加单行文本「付款事由」「付款方式」「打款流水号」，最后一项用字段名 `receipt`，在表单里保持选填。可配置联动，让它仅在付款方式为「银行转账」时显示。
2. 新建自定义表单流程，绑定刚保存的版本。在财务核验节点打开「表单字段权限」，把流水号设为「可编辑」，勾选「本节点必填」。仓库节点保持默认权限。发布后发起一张银行转账申请，流水号留空。

[![财务核验的主单字段权限，打款流水号设为可编辑并勾选本节点必填](/images/guides/node-required-config-zh.png)](/images/guides/node-required-config-zh.png)

3. 到「审批工作台 → 我的待办」打开财务核验。直接点「同意」，页面会标出缺少的流水号。输入 `BANK-873` 后再同意并确认。回到已处理记录，核对主单上的流水号。
4. 改用现金发起另一张申请。配置了上述联动时，流水号隐藏，财务无需补填。若管理员收回原本可见的必填字段权限，系统会阻止同意，仍可驳回或转交。

[![办理人留空点同意后，流水号下方显示必填提示](/images/guides/node-required-task-zh.png)](/images/guides/node-required-task-zh.png)

**配置限制**　开启本节点必填会关闭无人自动通过和跳过重复审批人。并行分支不能同时改同一字段。切换为只读、脱敏或隐藏时会清除该节点的必填设置。改动随新流程版本生效。

将以下属性放在审批节点上。自定义办理页读取带 `taskId` 的详情，使用 `form.fields` 里当前生效的 `required` 和 `form.fieldStates` 判断必填与编辑权限。办理时将流水号放在 `values.receipt`，独立办理表单的答复放在 `taskValues`。

```json
{
  "fieldPermissions": { "receipt": "editable" },
  "requiredFields": ["receipt"],
  "empty": "stop",
  "skipRepeated": false
}
```

## 4. 接入自己的页面

已有后台可以直接完成以上操作。开发自定义页面时，复用 `admin/src/api/client.ts` 导出的 `api`。下面的 TypeScript 示例放在前端 `src` 内。先确认[接口类型已同步](../backend/contracts)。

### 三种 ID 怎么用

| 从哪里获取 | 用在哪里 |
| --- | --- |
| 表单定义列表中的 `id` | 主表 `formDefinitionId` 或节点 `taskFormId`。用版本记录 ID，不填 `v1`、编码或提交记录 ID |
| 待办的 `instanceId` | 读取审批单时的 `id` |
| 待办的 `id` 和 `version` | 读取可填区域时的 `taskId`，同意时的 `id` 和 `version`。不要使用主单版本 |

### 读取当前人的待办

```ts [inspect-task.ts]
import { api } from "@/api/client"

export async function inspectTask(instanceId: string, taskId: string) {
  const { data } = await api.workflowInstanceDocument({
    body: { id: instanceId, taskId }
  })
  return {
    main: data.form?.values,
    pending: data.taskForm,
    history: data.taskForms ?? []
  }
}
```

`main` 是主表，`pending` 是当前待办可填的表，`history` 是已按权限筛选的记录。不传 `taskId` 时只能查看。自定义页面要尊重 `fieldStates`，若 `blocked` 为真，禁用同意并提示管理员检查必填字段的权限。

### 提交仓库答复

```ts [record-location.ts]
import { api } from "@/api/client"

export async function recordLocation(
  taskId: string, location: string, requestKey: string
) {
  const { data: task } = await api.workflowTaskInfo({ body: { id: taskId } })
  if (task.status !== "pending" || task.nodeId !== "warehouse") {
    throw new Error("Expected a pending warehouse task")
  }
  return api.workflowTaskApprove({
    body: {
      id: task.id, version: task.version,
      taskValues: { note: location }
    }
  }, { headers: { "Idempotency-Key": requestKey } })
}
```

在用户确认时用 `crypto.randomUUID()` 生成一次 `requestKey`。同一请求重试要复用原请求体和键。遇到 `409` 先刷新待办，请勿自动再次同意。示例中的 `warehouse` 是下方代码指定的节点 ID，画布自动生成的 ID 请按实际流程替换。

`taskValues` 只传本次办理的字段。主单允许修改的字段另放在 `values` 里。**只调用一次同意接口**，服务端会一起保存答复和推进流程。无需单独调用表单提交接口。

::: details 用代码构造与截图相同的流程
调用 `purchaseFlow(forms, users)`，传入三张表的版本记录 ID 和办理人 ID。返回值放在 `POST /admin/workflow/definition/add` 的 `data` 中，保存后仍需发布。注意只在合并后的复核节点设置 `reviewForms`。

```ts [purchase-flow.ts]
import type { components } from "@/api/schema"

type Node = components["schemas"]["WorkflowNode"]
type Definition = components["schemas"]["WorkflowDefinitionInput"]

export function purchaseFlow(
  forms: { main: string; finance: string; warehouse: string },
  users: { finance: string; warehouse: string; review: string }
): Definition {
  function step(id: string, name: string, user: string): Node {
    return {
      id, name, type: "approve",
      actor: { type: "users", ids: [user] },
      mode: "all", empty: "stop", skipRepeated: false,
      rejectTo: "applicant"
    }
  }

  return {
    name: "采购会审", category: "采购", description: "按部门独立填写",
    formDefinitionId: forms.main,
    designer: {
      schemaVersion: 1,
      nodes: [
        {
          id: "parallel", type: "parallel", name: "部门会审",
          branches: [
            {
              id: "b_fin", name: "财务",
              nodes: [{
                ...step("finance", "财务核验", users.finance),
                taskFormId: forms.finance
              }]
            },
            {
              id: "b_wh", name: "仓库",
              nodes: [{
                ...step("warehouse", "仓库登记", users.warehouse),
                taskFormId: forms.warehouse
              }]
            }
          ]
        },
        { ...step("review", "复核", users.review), reviewForms: true }
      ]
    }
  }
}
```
:::

## 常见问题

| 现象 | 先检查 |
| --- | --- |
| 打开详情没有蓝色填写区 | 从本人当前待办打开，确认发布的是已绑定办理表的版本。复核节点只读，无需填表 |
| 复核人看不到两份记录 | 检查复核是否放在合并后，是否开启本轮查看权限，以及当前字段是否可读 |
| 在提交记录里找不到财务的表 | 独立办理记录随审批单查看，不在通用提交列表中重复展示 |
| 想让两个分支修改主单的同一项 | 改为各填一份办理表，在合并后统一核对，避免并行覆盖 |

继续阅读 [流程设计](../workflow/workflow) · [已有 CMS 单据送审](../cms/approval) · [审批接口与权限](../reference/api#workflow)
