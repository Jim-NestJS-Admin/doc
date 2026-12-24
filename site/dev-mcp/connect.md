# 连接 MCP 开发

[开发插件](../modules/plugin-development#agent)时用 `read_guide` 读取 `plugin` 主题，给 `inspect_plugin` 传公开声明，排除脚本、文件引用、包与密钥。签发人离线签名，平台管理员在后台验签安装。

[自行管理订单进程](../modules/order-service#agent)时，用 `inspect_modules` 查看本地清单，`preview_module_change` 预览变更。两个工具只读，不探测或切换生产流量。

想让 AI 帮你做一个带审批的设备借用模块？先用本机代码确定字段、页面和权限。第一次练习只读源码，**不需要后台账号、数据库或模型密钥**。

| 你要做什么 | 在客户端选什么 | 接通后能看到什么 |
| --- | --- | --- |
| 看当前项目的示例、规划模块 | 本地 stdio，带 `--offline` | `search_guide`、`inspect_module`、`preview_module_sync` |
| 对照开发库生成源码 | 本地 stdio，去掉 `--offline` | 额外提供 `preview_spec`、`write_spec` 等 |
| 查询已有业务数据或发起送审 | Streamable HTTP，后端 `/mcp` | `list_resources` 和本次授权可用的工具 |

[Skills](https://github.com/Jim-NestJS-Admin/skills) 告诉 Agent 应该先做什么、怎样验收。MCP 让 Agent 读取当前项目并调用工具。CLI 让开发者在终端里复核和应用计划。客户端可以只连接第一个服务。

检查微服务时，用 `inspect_services` 查看已登记的目标，`preview_service_change` 预览切换。两者不改变流量。[复制检查指令](../modules/service#agent)。

## 1. 连上本机项目

[安装 Skills](../skills/catalog#install) 后只选一种配置。[Codex](#codex) 用 TOML，[Claude Code](#claude-code) 用命令行。支持下方 JSON 格式的其他客户端才需要复制 JSON。客户端会启动 Node 进程。先检查构建结果，配置后再回到[连接测试](#probe)。

按[本地启动](../guide/start)准备 Node 和 pnpm，把 server 和 admin 放在同一目录下。在 **server** 目录执行以下命令。

```bash
pnpm install --frozen-lockfile
pnpm build
node dist/scripts/jim.js modules member
```

看到 `order` 中包含 `cms`、`member`，说明 CLI 能解析依赖。现在在编辑器的 MCP 设置里新增 stdio 服务。以下配置适用于支持 `mcpServers` 和 `cwd` 的客户端。两处绝对路径都要替换。客户端不支持工作目录时，从 server 目录启动客户端并确认子进程继承该目录。

```json
{
  "mcpServers": {
    "jim-dev": {
      "command": "node",
      "args": ["D:/code/jim-nestjs-admin/server/dist/scripts/codegen-mcp.js", "--offline"],
      "cwd": "D:/code/jim-nestjs-admin/server"
    }
  }
}
```

### 连接测试 {#probe}

重连服务，展开工具列表。请 Agent 执行以下请求。

> 只使用 jim-dev。调用 module_dependencies，传入 {"modules":["member"]}。调用 read_guide，传入 {"topic":"generator","language":"zh"}。告诉我依赖顺序和下一步，先不写入文件。

成功时依赖顺序为 cms → member，第二次调用返回指南内容。终端里单独启动 stdio 后没有网页弹出是正常现象，它在等客户端发消息。

### Codex

可信项目可使用项目级 `.codex/config.toml`。把示例路径换成已经构建的后端绝对路径。有同名服务时先核对当前设置。

```toml
[mcp_servers.jim-dev]
command = "node"
args = ["dist/scripts/codegen-mcp.js", "--offline"]
cwd = "D:/work/jim/server"
```

执行 `codex mcp list` 查看条目，再做上面的依赖查询。参见 [Codex MCP 配置](https://developers.openai.com/codex/mcp/)。

### Claude Code

本机配置先进入后端目录，`--` 后面的参数交给 Node。

```bash
cd D:/work/jim/server
claude mcp add --transport stdio --scope local jim-dev -- node dist/scripts/codegen-mcp.js --offline
claude mcp list
```

在相同目录重新打开 Claude Code，查看 `/mcp`。找不到资源时先核对后端工作目录。参见 [Claude Code MCP 配置](https://code.claude.com/docs/en/mcp)。

### 测试失败时

检查客户端能否找到 Node，`cwd` 是否指向已构建 `dist/scripts/codegen-mcp.js` 的 `server`。离线看不到 `preview_spec` 属正常现象。首次[开发设备页面](../quick/assistant)只在独立练习库切换模式。下面用设备借用演示进阶需求。

## 2. 让 Agent 给出可检查的模块方案

> 读取 jim://codegen/examples/supply，改成设备借用 equipment/loan。主表保留用途和归还日期，明细含设备名、数量、单价。按组织隔离，要求业务单据审批。先走 inspect_module，列出拟生成的文件、金额字段、权限和需要人工确认的步骤，然后停下。

可将 Agent 给出的 JSON 保存为 server 下的 `loan.json`，运行 `pnpm jim plan loan.json`。检查主子表名、金额来源、敏感字段和审批人。只传 `--approval` 只能看到接入建议，模板实际生成审批需要 `reviewFields`，主子表还要配置 `reviewLines`。详见[代码生成](../generator/codegen)。

### 从预览到安装

要用英文核对手工步骤和 SQL 注释，给 `preview_spec` 和 `write_spec` 的参数对象都加上 `"lang": "en"`。省略时用中文。切换语言不会修改生成文件，也不会授权覆盖手改。

使用本机开发库时，先核对 `NODE_ENV=development`、`CODEGEN_ENABLED=true` 和回环数据库地址。移除客户端参数中的 `--offline` 后重连。先用 `validate_spec`、`preview_spec` 核对差异，明确许可后才用同一规格与指纹调用 `write_spec`。不要把环境文件、密钥、生产连接或真实单据贴给 Agent。

核对生成的 `.jim.json` 声明。用 `preview_module_sync` 预览整批变化，逐项检查涉及的模块、权限和文件，再决定是否应用摘要。

```bash
pnpm jim sync
# 核对后，替换 DIGEST 为刚才输出的 digest
pnpm jim sync --apply DIGEST
pnpm jim sync --check
pnpm build
pnpm jim audit loan.json
```

登记清单在 `server/src/installed.json`。另两份生成文件是 `server/src/installed.ts` 和 `admin/src/platform/installed.ts`。检查迁移顺序、页面路径和默认英文译名。不要直接改生成文件。无声明的旧模块才用 `preview_install` 和 `pnpm jim install loan.json`。声明模块按[模块生命周期](../reference/modules)预览影响、更新声明、同步并重建两端。

**登记完成不代表可以登录使用。** 单独确认后才能执行本地迁移、菜单同步和授权。按[同步接口](../backend/contracts)更新客户端，检查套餐、角色、组织范围和已发布流程。用不同账号实测驳回重提和结果回写。未提供授权证据时，审计可能仍显示未就绪。

### 让 Agent 核对部署准备

在离线模式调用无参数的 `inspect_deployment`，只报告问题码和下一步。将结果与[CLI 预检](../cli/commands)比较。工具不会替你连接 Docker、切流或验证恢复。

将[恢复清单示例](../deployment/rollback)中的 `expected` 和 `actual` 两个对象作为 `compare_recovery` 的参数。只传已脱敏的清单，不传路径、凭据、日志或原始单据。先看 `status`，再按 `findings` 的类型和行号定位。即便一致，`runtimeVerified` 仍为 false。

## 3. 连接业务 MCP

现在换到测试租户。管理员打开「MCP → MCP 设置」，核对租户开关和角色准入。为应用授予最小范围。让客户端用 Streamable HTTP 连接实际后端的 `/mcp`，通过浏览器完成 OAuth 授权。先读 [MCP 工具与确认](../mcp/mcp) 的只读示例。

[![租户 MCP 设置](/images/guides/mcp-zh.png)](/images/guides/mcp-zh.png)

已配置审批并发布流程后，先调用 `tools/list`。示例订单启用时，给有订单详情、送审和流程发起权限的用户配置 `order:read`、`order:risk`。以下为 `tools/call` 的 params。替换示例编号，别把编号传成数字。

```json
{"name":"workflow.preview_submission","arguments":{"resource":"order.test","id":"12"}}
```

查看 `structuredContent.data` 中的单据字段、流程名称和版本。预览不会提交审批。需要模型协助时，由外部客户端决定哪些字段可以交给已获准使用的模型。客户端可以使用 `review-submission` 提示词，或导入下面的适配器。这里的 `client` 是已授权的 MCP 客户端，`summarize` 是你提供的函数，返回 `{summary, questions}`，不需要在后台保存模型密钥。

```ts
import { reviewAssistant } from './dist/scripts/review-assistant.js'

const review = await reviewAssistant(
  (name, args) => client.callTool({ name, arguments: args }),
  summarize,
  { resource: 'order.test', id: '12' },
  ['qty']
)
console.log(review.advice.questions)
```

**在这里暂停**。人工核对同意后，在客户端确认按钮的处理函数中调用 `review.requestConfirmation({ reviewedDigest: review.preview.previewDigest, requestId })`。首次请求用 `crypto.randomUUID()`，重试同一请求复用原值。适配器复查预览并请求 `workflow.request_submission`。把链接交给确认人，登录后台核对后自行决定。用 `receipt.statusCheck()` 查询操作结果。送审执行成功后，审批人还需要在工作台办理。

### 常见问题

| 现象 | 先检查 |
| --- | --- |
| 工具列表空白 | 尝试终端命令，确认 Node、工作目录、dist 和客户端日志，构建后重连 |
| 只有查询工具 | 是业务端还是开发端？检查租户开关、角色、应用范围和资源屏蔽 |
| 摘要变化或流程失效 | 停止重试，重新获取预览并请用户复核 |
| 需要对照退回前后 | 同一单据按先后顺序将两个实例编号传给 `workflow.compare_submissions`，还需要来源详情权限 |

[从工具追到控制器](../mcp/mcp-development) · [排查测试环境](../testing/testing)

## 4. 用本人授权查统计

在业务 MCP 客户端重新列出工具。以测试订单为例，先询问能否按状态筛选，再算数量。下面每行是一次 tools/call 的参数。

```json
{"name":"permission.explain","arguments":{"resource":"order.test","action":"page","field":"state"}}
{"name":"data.aggregate","arguments":{"resource":"order.test","groupBy":"state","sum":"qty"}}
{"name":"data.aggregate","arguments":{"resource":"order.test","day":true,"eq":{"state":"1"}}}
{"name":"workflow.analyze_bottlenecks","arguments":{"days":7}}
```

- 看 `structuredContent.data`。allowed 仅代表动作权限，queryable 表示字段能否用于等值查询。not_visible 可能是不可见或未授权，不要枚举资源。检查应用范围、角色和套餐后重新授权。
- 普通 CRUD 统计延用列表数据范围，仅支持开放等值过滤的可见列表字段。count 是行数，sum 为精确字符串或空值。day 按创建日期分组，不能同时传 groupBy。超过 100 组时用 eq 缩小范围。自定义列表可能拒绝统计。
- 审批统计只看自己的审批任务。pending 和 overdue 统计当前待办与过期数，handled 和 avgSeconds 统计近 1–90 天内办结的同意、驳回及平均秒数。不同流程的同标识同名节点合计，最多返回 50 组，检查 truncated。不能据此判断整个部门效率。

## 5. 给送审增加条件

把以下内容保存为 policy.json，在 server 运行 `pnpm jim workflow policy.json`。这一步只校验配置，不连接模型。

```json
{"fields":["qty"],"when":{"field":"qty","equals":3},"pauseOnQuestions":true,"retries":1}
```

在可信客户端复用前面的 client 和 summarize。条件只限制能否继续申请确认，模型此前已经看过允许字段。

```js
import { reviewWorkflow } from './dist/scripts/review-workflow.js'
const result = await reviewWorkflow(
  (name, args) => client.callTool({name, arguments: args}),
  summarize, { resource: 'order.test', id: '12' }, policy
)
if (result.state === 'paused') console.log(result.reason)
```

条件不符或模型提出疑问时，不提供申请确认的方法。只有 human_review 才能按上文由用户点按申请确认，后台仍需独立确认。只对指定网络异常重试 0–2 次，复用原 requestId。拒绝授权、版本变化、模型输出异常时停止。不要把确认链接、令牌和原始预览写入日志。

## 在编辑器里预览模块变更

连接开发 MCP 后，可以这样提问：

> 调用 discover_modules 列出采购和库存的依赖。用 preview_profile 预览仅保留 member 和 file 的影响。用 plan_composition 检查采购入库的失败补偿，列出回退顺序，停在预览。

内置模块用完整保留清单，声明模块用 `preview_module_sync`。工具不会代为迁移、改变授权或入库。见[采购入库示例](../generator/codegen#module-composition)。

### 一次接入多个模块

向开发 MCP 发送「调用 preview_module_sync，列出登记、字典和权限变化。再用 plan_composition 检查调拨任务的并行步骤和补偿顺序。仅预览。」核对输出后按[调拨与库存操作指南](../generator/codegen#parallel-transfer)用 CLI 应用。开发 MCP 不代替后台确认恢复。

## 预览采购单

从开发 MCP 读取资源 `jim://codegen/examples/receiving`，将规格传给 `inspect_module`，核对 `document.preventSelfReview` 和 `document.pricing`。用 jim-approval 复核供应商可见范围、审批快照和失败恢复。规划结果不证明业务已运行。按[采购实战](../examples/orders#receiving)在隔离工程复现。
