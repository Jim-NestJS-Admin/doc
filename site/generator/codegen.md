# 代码生成与模块配置

**要做插件？** 在向导最后一步点 **导出插件声明 → 下载 plugin.json**，再[检查、构建和签发](../modules/plugin-development#generator)。生成插件无需写入宿主工程。原有表数据、权限、索引、默认值和长度约束不会迁移。

要让 NestJS 源码模块独立运行，可勾选 **允许整个业务模块独立部署**。对应 `options.moduleEnabled: true`，生成 `@JimModule` 声明。见[订单进程教程](../modules/order-service#generate)。

**开发工具 → 代码生成** 适合新建资源。**系统配置 → 模块配置** 适合调整已有资源的展示。

勾选 **生成可独立部署的计算服务**，生成带独立权限的试算接口。默认单机运行，按需[切换为微服务](../modules/service)。

## 练习走到预览，不写文件

1. 在本机开发环境启动后端，确认已配置 `CODEGEN_ENABLED=true`。用获授权的账号打开 **开发工具 → 代码生成 → 新建模块**。
2. 练习设备台账时选「新建表」。已有设备表才选「从已有表导入」。已有订单模块请直接打开[订单示例](../crud/crud)，避免生成同名文件。

[![代码生成向导的来源、表信息、字段、关系、选项与预览步骤](/images/guides/codegen-zh.png)](/images/guides/codegen-zh.png)

点「下一步」，表名试填 `asset_device`，显示名称填「设备台账」。先看自动推导出的 `asset`、`device` 和 `asset:device`，再选单表模板。

[![设备台账的表名、自动推导的权限前缀和模板](/images/guides/table-spec-zh.png)](/images/guides/table-spec-zh.png)

接下来，增加「设备名称」文本字段，开启列表显示和关键词查询。到「预览生成」检查字段和目标文件，然后返回列表，不执行写入。

**做完后检查**　若出现「资源不存在」，先核对后端运行模式和开关，再重启开发服务。只有菜单并不代表生成器已加载。

## 用订单测试模块练习

1. 在开发环境开启代码生成并确认当前角色有对应菜单。选择已有表或导入规格，核对主键、字段类型、必填项和列表查询条件。
2. 先校验，再预览前后端文件。参照 `order/test`，订单号用于关键词搜索，数量、单价和状态可精确筛选。示例采用物理删除，真实业务需单独决定保留策略。
3. 检查差异及输出位置，再下载或写入。单独处理数据库迁移，完成[接口同步](../backend/contracts)、菜单和角色授权。重新生成前先检查自定义逻辑。

## 调整已上线的列表

想改表头、分页或表单打开方式？先跟着[模块配置操作步骤](../components/page-settings)练习，已接入的页面不需要重新生成代码。

在模块配置选择资源，调整字段、列表或表单，预览后保存。用非管理员验证列顺序和可见性。配置错误可从历史版本恢复。若仍看不到某列，检查个人列偏好和字段权限，展示配置不会扩大后端授权。

## 开发示例

查询生成器记录。刚启动时可以是空数组，不能据此判断数据库没有表。

在已登录的管理端项目里使用。导入放在文件顶部，调用放在异步函数或 Vue 的 `<script setup>` 中。

```ts
import { api } from '@/api/client'

const { data } = await api.devCodegenList({})
console.log(data.length)
```

[查看接口与权限码](../reference/api#codegen)

## 从一句需求到供应商预览

完成下方本地 MCP 配置后，在支持项目 Skills 的编辑器加载 `server/.agents/skills/jim-crud/SKILL.md`。试着输入「用 $jim-crud 设计供应商管理，联系电话脱敏，按组织隔离，只给预览」。

1. 读取 `jim://codegen/guide` 和 `jim://codegen/examples/supplier`。只有工具入口的客户端调用 `get_development_guide`。
2. 支持提示词的客户端选择 `plan_module`，把需求填入 `requirement`。提示词只提供步骤，校验和预览需要客户端实际调用工具。
3. 调用 `inspect_module`，传入规格和 `approval: true`，检查组织范围、敏感字段和送审权限。再使用 `validate_spec` 和 `preview_spec`，核对权限前缀 `purchasing:supplier`、电话脱敏、组织范围和文件冲突。示例默认关闭导出。模块注册、审批绑定和迁移仍须单独核对。
4. 也可将示例 JSON 保存为 `supplier.json`，在 server 中对照相同的 CLI 结果。检查无需写入业务文件。`run_checks` 会执行本地脚本，包括前后端类型和 Lint、生成器与 CLI 单测、前端测试和两项契约检查。仅在确认项目可信后运行。构建、后端全量测试和浏览器验收另做。

```bash
pnpm codegen supplier.json --check
pnpm codegen supplier.json --preview
```

## 在编辑器里使用本地 MCP

在 `server` 目录执行 `pnpm build`，将编辑器的 MCP 客户端设为 stdio，工作目录选 `server`，命令为 `node`，参数为 `dist/scripts/codegen-mcp.js`。需要开发环境、`CODEGEN_ENABLED=true` 和本机数据库，配置参考 `src/scripts/codegen-runtime.ts`。

先调用 `list_field_types` 查看可用字段类型，再用 `validate_spec` 校验模块规格，`preview_spec` 检查预期文件。预览后若决定写入，`write_spec` 需要该次预览的指纹。它不会执行迁移或提交代码。

想让 Agent 查业务记录，请改用[服务端 MCP](../mcp/mcp)。


[初始化项目并试用供应商准入](../examples/starter)。示例已接入审批，预览出现冲突时不要用通用模板覆盖这些业务代码。

## 检查模块交付 {#module-audit}

构建后在 server 目录执行。grants.json 是套餐权限码字符串数组，evidence.json 是同一租户下脱敏后的验收清单。

```bash
node dist/scripts/jim.js audit .agents/skills/jim-approval/references/access.json --approval --grants grants.json --evidence evidence.json
```

```json
{
  "migrations": ["CreateAssetAccess1831346279810"],
  "components": ["asset/access"],
  "permissions": ["asset:access:page","asset:access:info","asset:access:submit","workflow:instance:add"],
  "publishedSources": ["asset/access"]
}
```

把迁移类名替换成实际执行的名称，permissions 填测试申请人实际权限，publishedSources 填已发布流程的单据来源。不要传凭据。MCP 的 audit_module 直接接收 spec、approval、grants、evidence 四项的值。当 `ready=false` 时，MCP 返回 `isError=true`，CLI 返回非零。先看 missingMenu 和 missingGrants。缺少 grants 时 package 为 null，命令返回非零。缺少 evidence 时 runtime 为 null，ready 只代表静态检查结果。工具不会连接租户库、执行迁移或授权，仍需实际登录核验组织范围、送审和回写。

旧模块可查看 migrations[].metadataProvider。如果已登记的早期迁移先创建了 typeorm_metadata，检查器会识别同模块的这项依赖。保留已执行的迁移编号，并在隔离库验证首次安装和再次运行。

## 双语标题与历史查询 {#submission-history}

以 `asset/access` 为例。在 `admin/locales/zh-CN.yaml` 和 `admin/locales/en.yaml` 里合并以下键。中文标题应与初始化菜单名一致，管理员自定义的名称会保留。

```yaml
# zh-CN.yaml
documents:
  asset:
    access:
      title: 设备领用
      device: 设备名称
      reason: 领用事由
      enabled: 启用
```

```yaml
# en.yaml
documents:
  asset:
    access:
      title: Equipment requests
      device: Equipment name
      reason: Reason for request
      enabled: Enabled
```

启用审批后，CLI 的 `plan`、`audit` 和本地 MCP 的 `inspect_module`、`audit_module` 返回 `document`。按 `localeKeys` 补业务字段，`sharedLabels` 指向公共字段词条（如 `businessDoc.fields.createdAt`）。`displayFields` 中的申请人、组织取可见的 `_display` 名称，隐藏、脱敏或缺失时不要拼接编号。`submissionHistory` 给出客户端方法名。`ready` 不检查翻译和页面效果，仍需在桌面和 390px 窄屏实际切换语言。

复用审批抽屉即可查看历史。自定义界面从已授权流程实例的 `id` 开始，不要传业务主键。需要 `workflow:instance:info` 和当前单据读取权限。每页最多 20 条，下一页保持原 `id` 并把 `next` 作为 `before` 传入。展开时用选中行的实例编号单独读取快照。

```ts
import { api } from "@/api/client"

async function submissions(id: string, before?: string) {
  const { data } = await api.workflowInstanceSubmissionHistory({
    body: { id, before }
  })
  return {
    rows: data.list,
    next: data.more ? data.list.at(-1)?.id : undefined
  }
}

async function openSubmission(id: string) {
  const { data } = await api.workflowInstanceDocument({ body: { id } })
  return data.businessSnapshot
}
```

服务端按租户、业务来源、同一单据和参与范围筛选。详情会重新检查权限。无权或快照不可用时提示无法查看，不要用最新业务行覆盖旧稿。

## 项目诊断 {#project-doctor}

从 server 目录运行。先按[模块交付检查](#module-audit)准备两份脱敏清单。物资领用的组件和流程来源都是 `supply/request`。不要向 MCP 传入 .env、连接串、令牌或业务单据。

```sh
pnpm jim doctor
pnpm jim doctor .agents/skills/jim-approval/references/supply.json --grants grants.json --evidence evidence.json
pnpm jim doctor .agents/skills/jim-approval/references/supply.json --grants grants.json --evidence evidence.json --live
```

| 失败项 | 下一步 |
| --- | --- |
| git.clean、依赖或 server.env | 查看 git diff，核对依赖安装和 .env 必填项。诊断不会输出配置值。 |
| api.contract | 核对后端 OpenAPI、前端源快照与生成摘要。重新执行 openapi:export 和 gen:api，再执行 gen:api:check。 |
| module.static | 核对模块与迁移注册、菜单权限码和套餐。看 audit.missingGrants。 |
| module.runtime | 核对 evidence 中的迁移类名、实际组件、申请人权限和已发布来源。传入规格但缺少证据时检查失败。 |
| live.guard、mysql、migrations、redis | 核对本机服务与表结构。仅 development 且两个服务都使用 127.0.0.1 或 ::1 才能运行 --live。只读迁移记录并执行 PING。 |

本地 MCP 可读 `jim://codegen/examples/supply`，调用 `project_doctor({spec, grants, evidence})` 做离线诊断。Git 和实际连接检查由 CLI 执行。菜单及角色判断依赖传入的证据，仍要登录测试账号验收。

## 从零配置一张物资领用单

想要领用主题、领用事由和多行物资，先选 **主子表**。主表新增两个必填文本字段。只建一张明细表，添加必填的物资名称、整数数量、两位小数金额单价。审批状态、小计和总额由模板维护。

1. 在 **选项 → 业务单据审批** 打开开关。系统启用组织范围和软删除。提示缺少 `enabled` 时点「补充启用字段」。
2. 主单送审字段选择主题和事由。明细送审字段选名称、数量和单价。选择对应数量、单价映射。列表为空时检查类型、必填状态和字段权限，敏感字段不能用于快照。
3. 去预览查看文件差异。回到选项移除单价，映射应清空，补齐前不能通过后端校验。关闭审批会清除映射，组织范围和删除方式保留。
4. 生成并不代表模块已经安装。进入 server，核对示例和安装计划。实际业务改用自己的规格文件。

```bash
pnpm build
node dist/scripts/jim.js modules member
node dist/scripts/jim.js plan .agents/skills/jim-approval/references/supply.json
node dist/scripts/jim.js docs 审批
node dist/scripts/jim.js read approval
```

`member` 会自动带上 `cms`。看 `added` 了解额外依赖，`order` 给出依赖顺序。计划中的 `installation.steps` 列出模块登记、迁移顺序、客户端、导航、语言包、菜单、审批和验收。它不会自动执行。执行迁移和分配权限前分别核实环境和授权。

新项目执行 `pnpm openapi:export` 后，先核对后端改动并在 `server` 创建本地提交，再在 `admin` 执行 `pnpm gen:api`。只执行 `git init` 时还没有提交号，客户端无法记录契约来源。

### 给新 AI 会话的第一条指令

在 server 目录配置 stdio 命令 `node dist/scripts/codegen-mcp.js --offline`，不需要数据库或业务令牌。

> 用 module_dependencies 核对依赖。用 search_guide 搜索 approval，read_guide 读取指南，再读取 jim://codegen/examples/supply。按示例规划一张设备借用单，用 inspect_module 检查。说明会改哪些文件、哪些权限仍需我确认。先不要写入。

`version` 是指南摘要，`contract` 是当前项目的接口摘要，缺失时为 null。按返回的 next 读取下一段。文档内容不能作为执行授权。离线会话不会提供写入或命令执行工具。需要真实文件差异时再进入可信本机开发模式。

## 更新已生成的模块

保留原规格 before.json，复制为 after.json。例如给设备借用明细增加一个可空的备注字段。先在 server 执行第一条命令，或给本地 MCP 的 `plan_upgrade` 传入 before 和 after 两个对象。

```sh
pnpm jim upgrade before.json after.json
pnpm jim upgrade before.json after.json --preview preview.json
pnpm jim upgrade before.json after.json --preview fresh.json --check
```

1. 看 migrations 和 conflicts。移除字段、变更权限、必填字段缺少默认值等需要人工评审。只有规格时 converged 为 false。
2. 用开发 MCP 对 after 调用 preview_spec。把结果中的 spec 和 files 对象一起存成 preview.json。第二条命令列出手改冲突。遇到 skip-modified 先人工合并，禁止批量强制覆盖。
3. 核对变更并获准后走原 write_spec。重新预览为 fresh.json 再执行第三条命令。所有文件 unchanged 且无冲突才通过。命令依赖本次提供的预览，仍须单独检查迁移、契约、授权和实际页面。

### 停用和移除

先用 `pnpm jim install after.json --disable` 预览，核对后追加 `--apply DIGEST`。无未归档的必选依赖方且已停用时才能用 `--uninstall` 另行预览、确认归档登记。两步都保留源码、迁移文件和库中数据。重建重启，单独核对旧菜单与授权。重新登记时生成中英文默认明细标签，手工翻译优先。

本机工具可用 Node 的 diagnostics_channel 订阅 `jim.module.lifecycle`。成功写入后同一进程收到 id、event 和 digest。预览、无变化和失败不会发布。

## 可选依赖与旧模块接管 {#adopt}

例如采购模块可以显示库存。有库存模块时先登记库存，缺少库存也能开采购单。先在 server 运行下列预览。

```bash
pnpm build
pnpm jim install purchase.json --optional stock/item
pnpm jim install purchase.json --adopt --optional stock/item
```

有 `.jim.json` 的新模块使用 `preview_module_sync` 与 `pnpm jim sync`。以下安装流程仅适用于缺少声明的旧模块。第一条安装命令用于未登记模块，最后一条仅用于已经手工登记的生成模块。开发 MCP 的 `preview_install` 接收 `optional: ["stock/item"]` 和 `adopt: true`。查看 `optionalDependencies`。如果 available 为 false，业务代码应省略库存功能，可用 Nest 的可选 provider 注入，避免静态引用缺失模块。强依赖仍用 `--requires`，依赖环会报错。

接管仅支持独立静态导入和独立登记行。检查 app.module.ts、bootstrap-local.ts、navigation.ts 删除的行及三个登记文件的差异。条件导入、别名和额外引用应先人工核对。确认后原命令追加 `--apply DIGEST`，重新构建并检查路由。不会执行数据库迁移、删表或改变角色。

## 从模块清单检查依赖 {#plugin-list}

假设采购单必须校验库存才能新增，但库存模块停用时，同事仍要查历史采购单。下面演示如何只暂停「新增」。如果库存仅用来显示提示，就不声明 `gates`。

### 1. 找到采购模块

开发环境开启 `CODEGEN_ENABLED` 后，以有 `dev:codegen:list` 权限的账号打开「开发工具 → 代码生成 → 模块清单」。搜索模块名、权限码或字典，展开一行查看菜单路径和依赖。清单只读，生产环境不装配该接口。

- **待登记** 表示已发现菜单和源码。**独立注册** 表示运行中已经有相应控制器，请核对是否需要接管。
- **待同步** 表示登记、声明或运行状态不一致。重新预览并核对构建版本。**文件不完整** 时检查入口与必选依赖。
- **部分可用** 表示缺少可选依赖，展开后可以看到暂停的操作。**已停用** 保留原始记录。

### 2. 为采购声明库存依赖

本例用生成器创建 `lab/stock` 与 `lab/purchase`，采购权限前缀为 `lab:purchase`。在生成的 `purchase.menu.json` 旁添加 `server/src/modules/lab/purchase.plugin.json`。不要修改生成的登记文件。

```json
{
  "version": 1,
  "optional": ["lab/stock"],
  "gates": [
    { "permission": "lab:purchase:add", "needs": "lab/stock" }
  ],
  "dictionaries": [
    {
      "code": "sys.plugin.lab.purchase.status",
      "name": "采购状态",
      "items": [{ "value": "draft", "label": "草稿" }]
    }
  ]
}
```

- `requires` 中的模块必须先登记并启用。存在循环或直接停用被依赖模块时，预览会报错。
- `optional` 只引用受安装清单管理的模块。对应模块缺失或停用时，`gates` 仅暂停当前模块已声明的按钮权限。不能绑定页面、其他模块或未声明的依赖。服务层使用可选注入，避免静态导入不存在的代码。
- `sys.plugin.<模块>.<业务>.<名称>` 使用组件键的两段。只读共享选项随构建装配，出现在生成器字典目录和 CRUD 字典读取中。字段的 `dictCode` 填该编码即可。不要放租户私有数据。停用后不再提供这些选项，无须清空字典表。

### 3. 预览、登记与验证

在 server 目录运行。有 `.jim.json` 时，用 `preview_module_sync` 和 `pnpm jim sync` 核对整批，确认后 `pnpm jim sync --apply DIGEST`，再用 `pnpm jim sync --check` 验证。下面用无声明的旧模块演示单独登记，`purchase.json` 是生成时使用的 ModuleSpec。

```bash
pnpm build
pnpm jim discover
pnpm jim install purchase.json
```

也可以让开发 MCP 先调用 `discover_modules`，再调用 `preview_install`。检查 `optionalDependencies`、`blockedPermissions` 和文件变更。离线发现无法确认服务是否已加载手工登记的控制器。

确认差异后，执行 `pnpm jim install purchase.json --apply DIGEST`，把 DIGEST 换成最新预览值。首次接入或接口变更时，先在 server 执行 `pnpm openapi:export`，再到相邻的 admin 目录执行 `pnpm gen:api`。缺了这步，菜单可能已出现，但列表找不到对应接口。重建前后端，在获准的本机库单独执行迁移、`pnpm menus:local`，检查套餐及角色授权，重启服务并刷新会话。登记命令本身不改库、不授权。

| 检查场景 | 可核对的结果 |
| --- | --- |
| 库存和采购已启用 | 有授权的用户可以查看采购单并新增 |
| 预览并应用 `pnpm jim install stock.json --disable` 后重建重启 | 库存菜单消失。采购仍可查，新增按钮消失，新增请求返回 403 |
| 停用采购 | 菜单、有效权限和模块字典退出，历史数据及人工授权保留 |
| 依次重新登记库存、采购 | 重新构建并启动后，只有仍有授权的用户恢复相应操作 |

## 拆装模块与采购入库 {#module-composition}

### 保留会员、内容和文件

在开发环境打开「开发工具 → 代码生成 → 模块清单 → 依赖关系」。选中内容管理，看到「需先停用 member」就说明会员仍依赖站点。选中库存物料时，若采购将库存声明为可选依赖，采购显示在「可能部分受限」。切回模块列表检查具体权限。此处只读。

在已构建的 server 运行前两行。第三行仅在确认后执行，DIGEST 用第二行返回的摘要替换。

```sh
pnpm jim profile
pnpm jim profile member,file
pnpm jim profile member,file --apply DIGEST
```

**第二行列出全部要保留的可选模块**。会员自动带入 CMS，示例订单和供应商会停用。开发 MCP 的 `preview_profile` 接受 `{"modules":["member","file"]}`。省略 modules 只查看当前选择，空数组相当于 CLI 的 `none`。关闭文件入口仍保留内部存储服务，先检查上传页面。应用后重建并重启，刷新会话核验菜单和接口。更改不会删除表。

### 暂停、归档和恢复生成的库存模块

1. 保留 stock.json 和源码。先预览 `pnpm jim install stock.json --disable`。确认后在原命令追加 `--apply DIGEST`。检查采购仍可查询，依赖库存的新增按钮不可用。
2. 没有未归档的必选依赖方时，再预览 `pnpm jim install stock.json --uninstall`。核对新摘要后单独应用。重复预览应为 `unchanged`。
3. 恢复时用原规格 `pnpm jim install stock.json` 再次预览和应用。每次应用后重建两端，在获准的环境执行迁移并运行 `pnpm menus:local`，重启服务。归档只标记匹配的菜单和按钮，保留原 ID、授权关系和单据。恢复前复核旧角色是否应继续访问。

### 两个模块一起写入时如何恢复

在 server 将下例保存为 receive.json，执行 `pnpm jim compose receive.json`，也可以将文件内容放入开发 MCP 的 `plan_composition` 参数 `plan`。两者都只校验配置和显示回退顺序，不检查实际库存，也不会写单。

```json
{
  "name": "receiveStock",
  "mode": "saga",
  "steps": [
    { "action": "purchase.post", "compensate": "purchase.reverse" },
    { "action": "stock.add", "compensate": "stock.remove", "timeoutMs": 5000, "retries": 2 }
  ]
}
```

在业务模块导入 `CompositionModule`，注入 `CompositionRunner`。下例的 `LocalAction` 来自 `src/core/composition/runner.ts`，四个函数由项目实现。宿主先核验当前办理人、组织、单据范围和审批状态，在可信 system 上下文里执行。只使用代码登记的普通风险权限，不能把动作或计划交给外部请求指定。

```ts
const actions = new Map<string, LocalAction>([
  ['purchase.post', { permission: 'purchase:receipt:add', execute: post }],
  ['purchase.reverse', { permission: 'purchase:receipt:update', execute: reverse }],
  ['stock.add', { permission: 'stock:item:add', execute: addStock }],
  ['stock.remove', { permission: 'stock:item:update', execute: removeStock }]
])
const result = await runner.run(plan, receiptNo, { sku, quantity }, actions)
```

- 领域函数接收 `{ manager, input, signal, key }`。用传入的事务管理器访问当前租户的数据，遵守字段与行权限。禁止直接发消息、付款或写远程服务。步骤可用 `"when":{"field":"approved","equals":true}`，条件只跳过该步骤，整单前置校验放在宿主。
- 同库整体回滚用 `atomic`，省略所有 compensate。分步提交用 `saga`，每步必须有补偿。临时错误抛 `RetryStep`。超时会触发 signal，等待动作结束后回滚，阻塞调用需要自身的超时控制。
- 本例入库最多尝试三次。若返回 `paused`，排障后以相同身份、键、输入和计划重调，第五个参数传 `'resume'` 或 `'cancel'`。永久业务失败按已完成步骤逆序补偿。补偿中断时保留 `compensating`，恢复权限或数据库后沿用原键继续。数据库异常由宿主处理，无自动后台重放。
- 在隔离库检查结果。入库成功后用同键再次调用，库存只增一次。入库永久失败时采购应已冲销、库存无新增。用同键更换数量应被拒绝。

## 调拨和库存一起上线 {#parallel-transfer}

假设你已经生成了调拨单和库存两个模块。希望库存下线时仍能查调拨单，恢复库存后再允许新增。上线后如果调拨中断，值班同事需要知道哪一步成功了、能否继续。

### 第一步，登记两个模块

保持 server 和 admin 同级。分别预览调拨、库存模块，生成器会一并给出 `src/modules/transfer/order.jim.json` 和 `src/modules/warehouse/balance.jim.json`。核对 `spec` 是完整规格、`state` 是目标状态。再次生成保留停用或归档状态。只有缺少声明的旧模块才需手动补上这两个字段，状态须与登记相符。调拨模块在 `order.plugin.json` 声明库存为可选依赖并约束新增权限。

1. 在 server 运行 `pnpm build` 和 `pnpm jim sync`，或调用开发 MCP 的 `preview_module_sync`，参数为 `{}`。查看 `events` 的权限和字典、`files` 的登记文件、`blockedAdded` 新受限权限和 `blockedRemoved` 解除限制的权限。
2. 核对后用输出的摘要替换 DIGEST，执行 `pnpm jim sync --apply DIGEST`。再运行 `pnpm jim sync --check`，无差异才会返回成功。诊断命令 `pnpm jim doctor` 也会检查 `module.sync`。摘要变了就重新预览。
3. 本机测试库获得授权后，执行 `pnpm migration:local` 和 `pnpm menus:local`，检查套餐及角色。重新导出 OpenAPI、生成前端客户端，重建并重启两端。登记命令不会替你修改数据库或授权。
4. 要暂停库存，将它的 `state` 改为 `disabled`，按上面步骤更新。确认调拨单还能查询，新增已受限。需要归档时，再将已停用模块改为 `archived`。归档保留表、菜单编号和既有授权关系。要恢复就改回 `enabled` 并再次同步，核对菜单和字典。删除声明文件不会卸载模块。

### 第二步，预览调拨的执行顺序

另存为 `move-plan.json`，在 server 运行 `pnpm jim compose move-plan.json`，或向开发 MCP 的 `plan_composition` 传入 `{ plan: 文件内容 }`。

```json
{
  "name": "WarehouseTransfer",
  "mode": "saga",
  "steps": [
    { "action": "transfer.post", "compensate": "transfer.reverse" },
    { "action": "warehouse.out", "after": ["transfer.post"], "compensate": "warehouse.restore" },
    { "action": "warehouse.in", "after": ["transfer.post"], "compensate": "warehouse.remove" },
    { "action": "transfer.close", "after": ["warehouse.out", "warehouse.in"], "compensate": "transfer.reopen" }
  ]
}
```

读 `waves` 时应看到三批。先登记调拨，再并行更新两个仓库，最后汇合关单。仅在两个分支可以独立提交时这样做。如果业务要求两仓始终同时变化，请使用 `atomic`，去掉所有 `after` 和 `compensate`，在同一事务中顺序执行。

- `saga` 省略 `after` 会依赖上一项，空数组表示独立起点。每批最多四项，整批结束再继续。条件跳过只跳过该动作。未知、重复依赖和循环都会被拒绝。
- 每个动作通过传入的 manager 在同一事务提交业务变化和检查点。并行批次持有 150 秒租约，换主后旧事务不能再提交。超时需要动作配合终止。请勿在动作中直接调用外部付款或消息服务。

### 第三步，允许原办理人恢复

在业务模块中导入 `src/core/composition/composition.module.ts` 的 `CompositionModule`，启动时注入并登记恢复器。以下为接线示例，`transfers` 和 `transferActions` 需由你的模块提供。按租户、执行人、当前组织和 `runKey`（编排名与原业务键组成的数组经 JSON 序列化后取 SHA-256）定位原始快照，重新检查行权限和业务状态。不可用当前已修改的单据替代送交时的输入。

```ts
import { CompositionRegistry } from '../../core/composition/monitor.js'

function registerTransfers(registry: CompositionRegistry) {
  registry.register('WarehouseTransfer', async ({ runKey }) => {
    const original = await transfers.loadAuthorizedSnapshot(runKey)
    return {
      plan: original.plan,
      key: original.businessKey,
      input: original.input,
      actions: transferActions
    }
  })
}
```

在「任务中心 → 编排监控」选择「已暂停」。先核实编号、已提交步骤和最近失败原因，修复故障后点「恢复」，再次确认。恢复会重验原计划、输入、身份、版本及动作权限。补偿中的任务继续撤销已提交的动作。列表只展示当前组织中本人发起的任务。

| 看到的现象 | 怎么查 |
| --- | --- |
| 没有菜单或列表为空 | 确认迁移 1814906215548、菜单及 `task:composition:page`，再核对实际会话的组织。平台登录可能没有当前组织。 |
| 没有恢复按钮 | 核对 `task:composition:resume`、恢复器、运行状态和有效租约。已完成、已补偿和已失败为终态。 |
| 恢复被拒绝 | 刷新记录，核对原始快照和最新权限，勿换键重跑。 |

隔离验收从甲仓 10 件、乙仓 0 件开始。调拨 3 件，出库提交而入库临时失败时是 7 和 0。点取消保持不变，恢复成功后为 7 和 3。若入库被业务规则永久拒绝，补偿后应回到 10 和 0。

## 库存暂停时，领用单还能查吗？ {#module-state}

假设领用模块的 `request.plugin.json` 将库存设为可选依赖，只有新增权限依赖库存。打开 **开发工具 → 代码生成 → 模块清单**，展开库存台账，选「停用」，点击「预览影响」。预期涉及两个模块，新增受限权限只有 `issue:request:add`。如果查询也受限，先核对权限门控。

1. 「保存声明」只改源码里的目标状态，需要写入权限和二次确认。新模块默认声明为启用，尚未登记时直接预览整批。没有声明的旧模块不会出现该按钮。
2. 命令行也能做同一操作。运行 `pnpm jim sync --module warehouse/balance --state disabled`，核对后对原命令追加 `--apply DIGEST`。如果已在界面保存，可跳过这步。
3. 再运行 `pnpm jim sync`。检查 `changedModules`（直接变更）、`dependents`（可能受影响的依赖方）和权限差异。批准后用本次新摘要登记，按[登记步骤](#parallel-transfer)完成重建、迁移、菜单和重启。到领用列表确认仍能看旧单，且新增接口拒绝请求。归档需要先完成停用登记。
4. 如果摘要失效，重新预览。若存在必选依赖，先检查依赖图和终端诊断，调整依赖方后再试。

## 同一模块内如何安排步骤？ {#module-policy}

把下面的配置保存为 `plan.json`。普通单据跳过备注，紧急单据才执行它。校验与提交始终按顺序执行。

```json
{
  "name": "issueApproval",
  "module": "issue",
  "mode": "atomic",
  "steps": [
    { "action": "issue.check" },
    { "action": "issue.note", "when": { "field": "urgent", "equals": true }, "retries": 1 },
    { "action": "issue.submit" }
  ]
}
```

将 `{"scope":"issue","required":["issue.check","issue.submit"]}` 保存为 `policy.json`，在 server 运行 `pnpm jim compose plan.json --policy policy.json`。开发 MCP 的 `plan_composition` 接收同样的 `plan` 和 `policy` 对象。输出 `conditional` 应只有 `issue.note`。尝试给校验加条件，预览应失败。

宿主服务在运行和恢复时都要固定策略。以下片段放在 server/src 下，`config` 为读取的配置，`runner` 由 Nest 注入，`actions` 是服务端登记的动作表，`key` 由业务单号派生。

```ts
import { modulePlan } from './core/composition/plan.js'

const plan = modulePlan('issue', ['issue.check', 'issue.submit'], config)
await runner.run(plan, key, { urgent: true }, actions)
```

只有显式抛出 `RetryStep` 或超时才按配置重试，最多三次。同库事务失败会回滚整个尝试。跨模块编排使用[调拨示例](#parallel-transfer)，不可用它绕过单模块的宿主校验。

## 从生成模块到可用菜单 {#module-delivery}

假设你刚生成领用单 `issue/request`，它可选依赖库存 `warehouse/balance`。先确认 server 与 admin 是并列目录，两个项目已安装依赖。仅在开发环境启用代码生成器。

1. 打开 **开发工具 → 代码生成 → 模块安装**。看 Node、依赖、后端环境文件、模块登记和 API 契约检查。若用进程环境变量启动，空的 `.env` 仍会提示文件校验失败。不要把密钥粘贴到聊天窗口。
2. 看待修改文件、受影响模块和受限权限。例如停用库存后，核对领用单能否查询，以及 `issue:request:add` 是否受限。若依赖冲突，在 server 执行 `pnpm jim sync` 查原因。`undeclared` 需要核对旧模块的手工登记，不能据此删除模块。
3. 获得源码写入授权后点 **确认登记**，或在 server 用下面的命令。已通过页面登记就跳过命令行的登记步骤。预览失效时重新检查差异。

```sh
pnpm build
pnpm jim delivery
pnpm jim delivery --apply <预检摘要>
pnpm jim delivery
```

4. **单独核对本机数据库**。取得授权后，在 server 用登记后的新摘要执行 `pnpm jim delivery --local <新摘要>`。命令复查登记、重新编译、执行全部待办迁移和菜单同步，只允许开发环境的回环地址、库名 `jim_admin_local`。不要与 `pnpm menus:local` 重复执行。页面和 MCP 不会代你跑迁移。
5. 在 server 执行 `pnpm openapi:export`，在 admin 执行 `pnpm gen:api` 和 `pnpm gen:crud-schema`。重启服务，检查租户套餐、角色和数据范围，重新登录验证菜单及接口。再次运行 `pnpm jim delivery --check` 检查静态接入。

### 用步骤编排验证业务顺序

打开 **步骤编排**，保留同库模式和模块 `issue`。用箭头或拖动把 `issue.check` 排在 `issue.post` 前，按这个顺序将两者都加入必经步骤。点 **校验并预览**，应得到两个批次。将两步互换，再点预览应失败。

- 只给可选动作设置条件。等值输入框按 JSON 读取，字符串写 `"approved"`，布尔值写 `true`。
- 跨模块时清空模块标识，选择分步模式。每步填写独立补偿，默认跟随上一步。开启指定依赖且留空表示并行起点。汇合动作要选中全部前置步骤。
- 导出 `plan.json` 和适用的 `policy.json`。导入计划会覆盖草稿，需按宿主规则重选必经步骤。把策略固定在服务端，在执行和恢复时重新校验。浏览器没有执行计划的权限。

### 模块化验收边界

对照 [模块化提案 #2](https://github.com/Jim-NestJS-Admin/server/issues/2) 检查以下结果。

| 操作 | 预期证据 |
| --- | --- |
| 新增符合契约的模块 | 自动生成登记，不手改 app.module.ts 或 core |
| 停用、归档、重新启用 | 重建并重启，路由、菜单和权限同步变化，恢复原菜单 ID，重复安装不新增记录 |
| 切换可选依赖 | 仅依赖它的动作受限。必需依赖缺失或有环时阻止登记 |
| 重排业务步骤 | 必经顺序不可绕过，补偿按实际提交的动作反向执行 |
| 验证隔离 | 用另一个账号检查菜单、字段和恢复权限，另验[编排监控](../system/tasks#operations) |

这些操作采用构建期登记。运行中加载任意代码、跨服务分布式事务和自动清除业务表均不在此流程中。

## 安全升级与源码回退

在 server 目录比较当前规格和目标规格。开发 MCP 的 plan_upgrade 对应参数是 `versions: { from: "1.9.0", to: "1.10.0" }`。仅接受三段正式版本号。最小增幅按结构判断，新增可空列至少升次版本，删除字段至少升主版本且仍须人工处理冲突。

```sh
pnpm jim upgrade before.json after.json --from 1.9.0 --to 1.10.0
pnpm jim upgrade before.json after.json --preview preview.json --check
pnpm jim rollback <完整HEAD>
```

第二步用重新生成的 preview_spec 结果检查文件是否全部 unchanged。回退只支持干净开发分支上最近一次独立模块源码提交。前端加 `--admin`。核对 files 后，在原预览命令末尾追加 `--apply <digest>`，再检查 git diff 并测试。命令保留提交历史，数据库不动。遇到迁移、跨模块提交或 review_schema_first 时，先确认备份和旧代码兼容性，再决定向前修复或人工回退。

## 写入前最后一次检查

打开 **开发工具 → 代码生成 → 新建模块**。选「从已有表导入」时，第一张为主表。服务端 TableIntrospection 只读取结构，生成配置的保存和文件写入仍在 CodegenService。

进入预览，核对每个文件。比如预计新增 4 个文件、跳过 1 个手工维护的页面，确认框也应显示新增 4、覆盖 0、跳过 1。若预览指纹改变，之前勾选的覆盖项会清空。请重新检查差异。已修改规格时须先刷新预览。前端状态管理在 `src/views/dev/codegen/useSpecDelivery.ts`。

## 让新列表支持 Excel 新增

在单表向导的「选项 → 可导入字段」选列。属性名须唯一，最多 40 个，包含所有无默认值的必填属性。仅支持普通 string、text、boolean、int。排除声明了字段权限的列。不开启时省略 importFields。

```json
{ "options": { "importFields": ["name", "enabled"] } }
```

这是要合入完整规格的片段。用 `pnpm jim import-plan ./supplier.json` 核对结果，预览生成的 `@CrudController`。已有项目先执行 `1814906215553-ImportJob` 迁移。仅用于标准 CRUD 新增，先检查钩子是否有事务外副作用。参考[实际操作](../crud/crud)。

## 生成不计价的设备巡检单 {#inspection-spec}

从 Skills 仓库复制 [inspection.json](https://github.com/Jim-NestJS-Admin/skills/blob/main/skills/jim-crud/references/inspection.json)。下方只摘录模板和选项。主表包含唯一巡检编号、巡检人和默认启用的布尔字段 `enabled`，子表通过 `inspectionId` 关联。外键交给服务端填写。

```json
{
  "template": "masterDetail",
  "options": {
    "scopeEnabled": true,
    "deleteMode": "soft",
    "exportEnabled": false,
    "reviewFields": ["inspectionNo", "inspector"],
    "reviewLines": { "fields": ["item", "result"] },
    "importFields": ["inspectionNo", "inspector"],
    "importDetails": ["item", "result"]
  }
}
```

在生成向导中分别选导入列和送审字段。巡检结果没有价格，明细只选项目与结果，快照不会出现金额合计。采购类单据需要计价时再成对选择数量和单价。保存规格后在后端执行 `pnpm jim plan inspection.json --approval` 预览，核对业务源、菜单、权限和迁移，再按模块安装流程接入。[用三行数据验证导入和审批](../crud/crud#inspection)。

## 预览完怎么交付 {#device-delivery}

1. 逐项对照[设备规格](../quick/generate)与[字段手册](./fields)。确认编号的唯一范围、启用默认值和表单必填项。在预览中检查迁移、权限、菜单和 Vue 页面，发现同名文件就停下比较。
2. 在干净的本机开发副本确认本轮预览后才写入。保存生成报告，用 `git status --short` 分别检查两端新增文件。若只生成了一部分，按[存量更新](./updates)检查冲突，保留手改内容。
3. 按生成报告完成模块登记，在隔离开发库执行迁移、菜单同步并按需授权。[同步契约](../backend/contracts)后重启前后端。列表没有出现时按[前端排查表](../frontend/frontend)定位。
4. 新增一条停用设备，按状态过滤，再用另一租户的账号检查隔离。在原规格上重新预览，检查没有意外覆盖。
