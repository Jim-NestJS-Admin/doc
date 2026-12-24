# 把一个业务资源接入 MCP

先[完成一次系统参数查询](../mcp/mcp)。下面从这次调用反查源码，再给自己的设备台账接入只读查询。已有的 CRUD 控制器可以继续处理业务校验和数据权限，你通常只需检查资源声明和授权。

## 1. 从工具追到控制器

打开 `server/src/modules/system-log/controller/admin/system-log.controller.ts`，找到 `SystemParameterController`。对照下表跟踪请求。

| 客户端传入 | 框架如何定位 |
| --- | --- |
| `resource: "system.parameter"` | 去掉管理端前缀后，控制器的 `system/parameter` 转为点分资源名 |
| `name: "query"` | 对应 `page` 动作，与 `POST /admin/system/parameter/page` 使用同一处理逻辑 |
| `input: { page: 1, size: 5 }` | 进入原有的参数管道和查询逻辑 |
| 用户和应用的授权 | 校验 `system:parameter:page` 与 `system:read`，继续应用数据范围和字段权限 |

`ActionRegistry` 在启动时发现管理端控制器，用 Nest 的守卫、拦截器和参数管道执行动作。它会跳过平台、开发工具、MCP 自身的控制器，以及匿名控制器、缺少权限元数据或忽略租户的动作。依赖原始请求、响应、文件流或动态路径参数的接口也不适用。

打开「关闭的模块或资源」，搜索 `system.parameter` 或「系统参数」。只检查它是否受限，然后按 Esc 退出。勾选表示关闭，别为接入工具把它勾上。

[![关闭的模块或资源选择器](/images/guides/mcp-resource-zh.png)](/images/guides/mcp-resource-zh.png)

### 管理接口与 MCP 工具对照

| 已登记动作 | 对应工具 | 如何用只读客户端核对 |
| --- | --- | --- |
| `page`、`info` | `query`、`get` | 在 `describe_resource` 核对每个动作及输入结构 |
| `add`、`update`、`delete` | `create`、`update`、`delete` | 只读授权下当前资源应看不到写动作 |
| 符合条件的自定义动作 | `invoke_action` | 调用前核对注册动作、读写属性与授权范围 |

将[管理端接口](../reference/api)逐项对照 `ActionRegistry`，再按当前组织核对 `list_resources` 和 `describe_resource`。统计时按**资源与动作组合**去重。多个资源共用同一个工具，OpenAPI 中存在的路径也可能未登记或未授权。变更角色、租户开关或授权后重新连接并核对动作。

复查授权时，调用 `list_resources` 并传入 `{"review":true}`。查看返回的 `review` 动作和分类，这份清单只覆盖当前授权下可见的动作。

已有[教程设备台账](../quick/manual)时，沿用 `DeviceEntity` 和 `deviceNo`、`deviceName`，跳过下方替代控制器，直接检查授权。即使控制器支持写入，也能只授权只读查询。

## 2. 给新模块声明只读动作

假设你已按 [CRUD 教程](../crud/crud) 建好 `Device` 实体，有一个可查询的 `name` 字段。以下是新模块的控制器片段，`asset.device` 是示例资源，需要在自己的项目中实现。

```ts
@CrudController({
  prefix: 'asset/device',
  label: 'Device',
  entity: Device,
  api: ['page', 'info'],
  pageQuery: { keyWords: ['name'] },
})
export class DeviceController extends BaseController<Device> {}
```

1. 将控制器和实体注册到业务模块，完成[接口同步](../backend/contracts)并重启测试服务。检查 `POST /admin/asset/device/page` 在后台能否按名称查询。
2. 为测试角色配置 `mcp:use`、`asset:device:page`。需要详情时再加 `asset:device:info`。为 OAuth 应用配置并重新授权 `asset:read`。沿用旧授权时新增范围不会自动出现。
3. 调用 `list_resources`，确认存在 `asset.device`。用 `describe_resource` 检查 `actions`，应有 `page`，不应有 `add`、`update` 或 `delete`。将 `D-01` 换成测试设备名称的一部分。

```json
{
  "name": "query",
  "arguments": {
    "resource": "asset.device",
    "input": { "keyword": "D-01", "page": 1, "size": 5 }
  }
}
```

## 3. 选择合适的工具

| 工具 | 资源动作 | 开发注意事项 |
| --- | --- | --- |
| `query`、`get` | `page`、`info` | 从 `actions[].inputSchema` 读取入参约束 |
| `create`、`update`、`delete` | `add`、`update`、`delete` | 资源必须已声明动作，写操作还要传 `requestId` |
| `invoke_action` | 已注册的自定义动作 | 在 `arguments.action` 传描述结果中的动作名。保留原接口权限和校验 |
| `operation_status` | 回执查询 | 传字符串 `operationId`。查询不会替用户确认 |

`OAuthScopesService.scopeFor` 按权限码计算范围。高风险动作对应模块的 `:risk`，普通权限码以 `:page`、`:list`、`:info` 或 `:tree` 结尾时对应 `:read`，其余普通动作对应 `:write`。避免只凭 HTTP 方法推断授权范围。

写操作的 `arguments.requestId` 使用 8–64 位字母、数字、下划线或短横线。同一次重试保持请求 ID 和参数一致，新操作换新 ID。发布、删除等高风险操作需要在服务端声明风险并走[确认流程](../mcp/mcp)。不要在客户端把 `pending` 当作执行成功。

## 4. 回归检查与源码入口

- 同账号、同组织、同过滤条件，比对后台和工具的可见记录。隐藏字段不应出现在工具结果里。
- 用无业务权限的角色复测。即使客户端知道资源名，也不能查询。再用缺少 scope 的授权复测。
- 在隔离测试环境查看 `server/test/stage6-smoke.e2e-spec.ts` 的「MCP资源发现」和「MCP高风险待确认」用例。按[测试与排错](../testing/testing)准备独立测试库。

```text
server/src/
├── core/endpoint/action-registry.ts
├── modules/oauth/service/oauth-scopes.service.ts
└── modules/mcp/service/
    ├── mcp-runtime.service.ts
    ├── mcp-primitives.service.ts
    └── mcp.service.ts
```

从 `mcp-runtime` 查连接和身份，从 `mcp-primitives` 查工具名与动作映射，从 `mcp.service` 查资源可见性、幂等与确认。要查控制器为何没有注册，直接看 `action-registry`。

## 5. 比较两次送审

先用业务 MCP 执行 `tools/list`。切换组织、重新授权或管理员关闭模块后需要重新读取。列表会按当次请求收窄，服务端仍会在每次调用时验证权限。开发 MCP 的 [本地指南与安装计划](../generator/codegen) 独立运行。

用同一张单据的两个流程实例编号替换示例。前一个编号要小于后一个。需要 `workflow:read`、来源模块读取范围、相应详情权限和两次流程的参与资格。

```json
{
  "name": "workflow.compare_submissions",
  "arguments": { "previousInstanceId": "7", "currentInstanceId": "8" }
}
```

读 `structuredContent.data.changes` 查看前后值，旧客户端可读文本 JSON。若领用金额从 175.00 改为 146.50，`delta` 为 `"-28.50"`。明细无稳定行键时 `lines.mode` 为 `side-by-side`，逐版展示，不能靠名称或顺序猜测。不能读取任一版本时停止，不重试写入或申请提权。

自定义查询可以用 `@Perms('asset:device:info', { effect: 'read' })` 声明只读。调用 `list_resources` 并传入 `{"review":true}`，可列出当前授权内的高风险和推断动作。用 `describe_resource` 查看 classification。declared 表示显式声明，risk 表示必须按高风险处理，inferred 表示仍使用原先的推断规则。effect 不授予权限。高风险和需要确认的操作仍走服务端策略。

## 6. 先检查审批配置，再发布 {#check-workflow}

把下面的对象作为本地开发 MCP 工具 `check_workflow` 的参数。也可保存为 `server/flow.json`，在后端目录运行同一个检查。示例编号仅为占位，实际发布前要换成本组织有审批权限的成员。

```json
{
  "designer": {
    "schemaVersion": 1,
    "nodes": [
      {
        "id": "warehouse",
        "name": "Warehouse",
        "type": "approve",
        "actor": {
          "type": "users",
          "ids": [
            "12",
            "15"
          ]
        },
        "mode": "any",
        "claimPool": true,
        "notification": "inbox",
        "empty": "stop",
        "skipRepeated": false,
        "allowTransfer": false,
        "rejectTo": "applicant"
      }
    ]
  }
}
```

```sh
pnpm build
pnpm jim workflow-check flow.json
```

成功时 `valid` 为真，`queues` 和 `inboxOnly` 都包含 `warehouse`，`restart` 为 `full`。把 `mode` 改为 `all` 再试，应收到配置错误。涉及表单时一并提供 `fields` 字段元数据和 `delegable` 权限上限。按字段重审设置 `designer.smartReview`，且需使用单人直线节点。

这是离线结构检查。它不查租户成员、数据权限、外部渠道或线上状态，也不会发布。切勿把真实单据、访问令牌或密码放进参数。发布后按[交接和认领步骤](../workflow/workflow#continuity)做双账号验收。

## 从工单读取供应商 {#pipeline}

假设工单 42 已关联供应商。先确认两种资源对当前普通租户可见，用 `describe_resource` 核对字段。以下是示例资源名，请换成实际登记值。把内容保存为 plan.json。

```json
{
  "steps": [
    { "name": "ticket", "resource": "work.ticket", "id": "42",
      "fields": ["supplierId", "active"], "pause": true },
    { "name": "vendor", "resource": "supply.vendor",
      "id": { "from": "ticket", "field": "supplierId" },
      "when": { "from": "ticket", "field": "active", "equals": true },
      "fields": ["name"] }
  ]
}
```

在 server 执行 `pnpm build` 和 `pnpm jim pipeline plan.json`，或将 JSON 放入开发 MCP 工具 `plan_pipeline` 的 plan 参数。它检查最多 16 步的字段投影和先后顺序，不读取业务库。第二步仅在 active 为真时按供应商编号取名。禁止前向引用、脚本和写入动作。

在可信 Node 宿主里使用底座 RedisService、从独立密钥配置读取的至少 32 字节 Buffer 和已授权的业务客户端。identity 的 tenantId、userId、orgId、clientId 来自服务端已验证身份，与客户端一致。不要让模型指定这些值。

```ts
import { McpPipeline } from './dist/scripts/mcp-pipeline.js'

const runner = new McpPipeline(redisService, hostKey)
const runId = crypto.randomUUID()
const get = (name, args) => client.callTool({ name, arguments: args })
const first = await runner.run(identity, runId, plan, get)
```

第一次运行在工单后暂停。宿主保留 runId 和原计划。收到人工继续指示后，或服务重启并核对任务后，运行以下代码。

```ts
const current = await runner.status(identity, runId)
if (current && current.state !== 'completed' && operatorApproved) {
  const result = await runner.run(identity, runId, plan, get, current.version)
}
```

每次成功推进后，Redis 将版本和带密钥的摘要保留 24 小时。不会存业务原文和令牌。恢复时重新发起只读 get，跳过已确认的暂停点。数据变化、字段隐藏、撤权或并发版本冲突会阻止继续。检查点失效后须重新确认新任务。审批送审仍走原有人工确认流程。

**撤权练习**　在测试租户使用普通账号完成 PKCE 授权，核对隐藏字段不出现在 get 返回中。暂停后到「个人中心 → 我的授权」单独撤销对应业务授权。原令牌再次请求应返回 401，不能继续读取供应商。

### 停用前让 Agent 检查权限

向开发 MCP 的 `preview_module_sync` 传 `{"target":{"source":"warehouse/balance","state":"disabled"}}`，请 Agent 分别列出直接变更、依赖方、新增受限权限。预览不会保存或授权。再用 `plan_composition` 的 `policy` 核对模块的必经动作。参见[领用单示例](../generator/codegen#module-state)。

## 先让 MCP 诊断接入问题

在 server 构建并启动开发 MCP 后，先让 Agent 只读检查项目。

> 调用 diagnose_delivery，列出失败的检查、可能受影响的模块和下一步。先不要写文件、迁移或修改授权。

```json
{"name":"diagnose_delivery","arguments":{}}
```

按 `checks[].hint` 修复依赖、环境或契约。若 `module.manifest` 失败，先运行 `pnpm jim sync`。若有 `undeclared`，用 `preview_install` 核对旧代码。若有 `degraded`，在 `blocked` 中检查受限权限。用 `preview_module_sync` 查看完整差异。登记和本机迁移分别按[模块安装](../generator/codegen#module-delivery)操作。

CLI 的 `staticReady` 对应 MCP 的 `valid`。旧模块提示和可选依赖降级可与静态通过同时出现。`runtimeVerified: false` 表示没有实机验证。拿到授权证据后再用 `audit_module` 和真实账号复验。

## 连上开发 MCP 后的第一个请求

在开发工具列表中找到 `inspect_readiness`，传空对象 `{}`。只连接业务 MCP 的账号看不到它。工具使用本机开发工作目录，不接受路径、口令或令牌。

- 如果 `ready` 为 false，先处理 `blockers[0]`。例如 api.contract 表示后端 OpenAPI、前端快照或摘要不一致。重新导出、复核差异并同步前端，然后再查。
- 如果提示 core.dependencies，按 architecture.violations 找导入位置。把业务实现留在模块，通过注入接口提供给核心。largest 只是人工审查线索。
- 通过后运行 inspect_module 和 preview_spec，逐文件确认再写入。runtimeVerified 始终为 false。继续用 project_doctor 检查权限和运行证据，完成浏览器验收。

本机等价命令为 `pnpm jim readiness`。有阻断项时 CLI 返回非零状态，便于放进检查脚本。

## 先确认模块能被项目加载

在开发 MCP 调用 `inspect_readiness`，参数填 `{}`。本地也可在 server 构建后运行 `pnpm jim readiness --check`。例如新增一个仓库模块后，先看 `structuredContent.assembly`。

| 状态 | 如何处理 |
| --- | --- |
| aligned | 声明与登记一致。继续看 blockers，再核对真实角色的菜单。 |
| drift | 调用 preview_module_sync 或运行 pnpm jim sync。先看变更文件和依赖，再决定是否应用。 |
| invalid | 核对两个项目是否并列、声明格式是否正确、依赖是否缺失或成环。 |

`declared` 是声明数，`enabled` 是装配后的启用数。报告最多列出 20 个受影响模块。命令返回非零时先解决阻断项。即使 ready 为真，runtimeVerified 仍为假，另需执行下方的[模块验收](../reference/modules)。

## 让 Agent 复核导入配置

将完整 ModuleSpec 作为 `inspect_import` 的 `spec` 传入。核对候选列 candidates、已启用列 fields 和新增权限 permission。离线执行 `pnpm jim import-plan supplier` 看到的是默认关闭导入的规格样例。实际供应商控制器显式开放 name、enabled。以目标环境模板为准。工作簿和业务行留在后台。开发 MCP 不负责上传或确认导入。

调用 `compare_benchmark` 时传入 baseline 和 current 两个原始基准 JSON 对象。它只比较已有结果，不主动发起请求。详见[测试](../testing/testing)。

## 改了公共 CRUD，怎么确定要测哪些模块？

在开发 MCP 调用 `inspect_impact`，参数只传仓库相对路径。一次最多传 20 个 `server/src` 或 `admin/src` 下的路径。

```json
{"files":["server/src/core/crud/base.service.ts"]}
```

1. 查看影响总数、缺失路径与受影响文件（最多展示 50 个）。也可以在后端执行 `pnpm jim impact server/src/core/crud/base.service.ts`。静态依赖包含类型引用，遇到环需检查实际调用关系。
2. 用 `audit_module` 核对模块、授权和验收证据。有导入能力时，用 `inspect_import` 检查规格，工作簿留在本机。
3. 得到执行项目脚本的许可后调用 `run_checks`，或在后端执行 `pnpm jim verify`。两端各跑类型、Lint 和单测，前端另查 API 与 CRUD 契约。八项都通过后，再实测跨账号访问、导入和送审。跳过项目不能算通过。
4. 调用 `compare_business` 时，`current` 和 `baseline` 传入[业务测试](../testing/testing#business-probe)产生的两个 JSON 对象。不要传脚本、日志、令牌或业务原文。

## 如何定位和复查依赖环？ {#dependency-review}

在相邻的 `server`、`admin` 源码目录准备好后，从后端运行以下只读检查。

```sh
pnpm build
pnpm jim review
pnpm jim impact admin/src/router/static.ts
```

开发 MCP 可用 `inspect_readiness` 的 `architecture` 查看全局结果。复查单个文件时，调用 `inspect_impact` 并传入 `{"files":["admin/src/router/static.ts"]}`。先看 `review.findings`，每项列出规则、严重性、文件和建议。检查不会改写源文件。

| 结果 | 如何处理 |
| --- | --- |
| `complete: false` | CLI 未找到两端完整的扫描入口，先确认目录和当前工作路径。 |
| `references` | 按显式类型、动态加载和静态值引用统计已解析的本地引用。反向影响包含三类。 |
| `cyclic` 与 `valueCycles` | 前者包含所有引用，后者只看静态值。它们按业务目录聚合，先检查接口和导出方向。 |
| `cycleEdges` | 最多列出 50 条目录环内的静态值引用，按 `from`、`to` 相对路径复核。`cycleEdgesTruncated` 为真时回查源码。 |
| `fileCycles` | 至多列出 20 条静态值闭合路径。按顺序检查文件。类型专用引用可用 `import type`，装饰器、注入令牌和有副作用的模块要保留运行时值。 |
| `severity` | `error` 优先处理未知路径或 core 反向依赖。`review` 需人工核实，重复代码、千行文件和静态环均不会自动阻断。 |

扫描使用 TypeScript 编译器读取源码和 Vue 脚本，不能推导字符串拼接、所有打包别名、运行时装配或 NestJS 注入图。改动后复跑同一条 impact，检查路由恢复、模块启动及实际业务权限。

### 定位检查失败

CLI 与 `run_checks` 对每步分别报告项目、命令、UTC 开始时间和 `durationMs`。进入对应项目复跑失败命令。Vitest 报单例超时后，用 `pnpm test --reporter=verbose` 核对冷启动耗时。子进程另有 120 秒总时限。还应检查缺失目录、找不到命令和 1 MiB 输出上限。故障诊断仅返回分类、建议和可用的退出码。原始日志保留在本机。跳过项不能计作通过。

### 本机初始化与诊断

完整初始化前设置本机 `BOOTSTRAP_PASSWORD`，至少 8 位、最多 72 字节，含字母和数字，与账号不同。`BOOTSTRAP_USERNAME` 省略时为 `admin`。`jim init --setup` 在新项目生成随机密码。`jim doctor` 和 `project_doctor` 的 `bootstrap` 项只检查本机 `.env`，不会显示密码。已有账号不会被重置。初始化后可移除密码，单独迁移和菜单同步无须提供。

冷启动失败时查看 `run_checks` 或 `jim verify` 返回的 `reason`、`durationMs` 与可选的 `suites`。只识别内置测试，不上传原始日志。`compare_business` 可对照相同档位的[分级基准](../testing/testing#business-probe)。

## 导出当前工程的动作清单 {#registry-report}

使用支持 `--mcp-report` 的源码版本。在开发副本的 server 目录执行以下命令，不需要连接数据库或登录业务账号。

```bash
pnpm build
node dist/scripts/export-openapi.js --mcp-report
```

最后一行 JSON 中，`adminOperations` 是管理端契约操作数，`matched` 按 HTTP 方法和路径匹配启动时登记的动作，`resources` 按已匹配的资源名去重。逐项检查 `rows` 中的路径、动作、读写分类和权限码。命令不会更新契约文件。

例如搜索 `/admin/system/parameter/page`，应能找到 `system.parameter` 的 `page`。文件分片上传不在登记范围。登记清单不等于任意用户的可用工具；按[首次业务查询](./mcp)检查当前身份、授权和字段范围。
