<script setup>
import ModuleMap from '../.vitepress/theme/ModuleMap.vue'
</script>

# 功能地图

选择一类任务，沿一条分支往下读。点击步骤就能打开教程，也可以[直接查模块索引](#directory)。

<ModuleMap />

**第一次看操作图**　点击教程里的截图可在当前页预览。用工具栏缩放，按左右方向键切换同页截图，按 Esc 关闭。截图来自独立测试环境，里面的账号、站点和单据都是示例。先用测试租户跟着做。遇到共享设置、外部服务或发布操作，先停在预览或取消。只想学操作可以跳过「开发示例」，接入代码前先看[管理端客户端的生成方式](../backend/contracts)。

## 认识项目 {#directory}

- [连接 MCP 开发](../dev-mcp/connect)
- [项目介绍与能力](../guide/overview)
- [技术栈与运行依赖](../guide/stack)
- [选型与五个应用场景](../guide/why)
- [本地启动](../guide/start)
- [第一次改代码](../guide/first-change)

## 系统配置操作指南

- [字典管理与系统参数](../system/settings)
- [编码规则与用途配置](../system/numbering)
- [模块配置与修改历史](../components/page-settings)

## 上手与开发

- [请求与权限](../architecture/architecture)
- [布局、路由与多语言](../frontend/frontend)
- [业务页面与源码](../reference/views)
- [CRUD 与订单示例](../crud/crud)
- [代码生成](../generator/codegen)
- [初始化与供应商准入](../examples/starter)
- [同步接口](../backend/contracts)

## 账号与组织

- [登录与个人中心](../security/login)
- [租户、套餐与配额](../permission/tenant)
- [组织、角色与字段权限](../permission/access)
- [会员、登录入口与设备](../member/members)

## 业务与协作

- [表单设计与提交记录](../form/forms)
- [流程设计与审批工作台](../workflow/workflow)
- [实战：采购多表单审批](../examples/node-forms)
- [站内信与审批待办](../system/inbox)
- [文件、预览与存储](../system/files)
- [多站点、语言与菜单](../cms/sites)
- [Nuxt 内容分发](../cms/cms)
- [CMS 单据审批](../cms/approval)

## 应用与集成

- [企微、钉钉与飞书](../integration/integrations)
- [OAuth、SSO 与授权](../oauth/oauth)
- [首次 MCP 查询与确认](../mcp/mcp)
- [接入业务资源](../mcp/mcp-development)

## 运维与排错

- [定时任务与队列](../system/tasks)
- [WebSocket 实时通信](../integration/realtime)
- [日志与故障定位](../system/audit)
- [插件管理](../modules/plugins) · [插件开发](../modules/plugin-development)
- [环境配置与健康检查](../deployment/runtime)
- [测试与排错](../testing/testing)
- [接口速查](../reference/api)

## 验收一个新模块

在独立测试副本中生成模块，例如 `studio/widget`。不修改 app.module.ts 和 core。每次变更先预览、核对摘要，再按授权应用。重新构建、同步迁移与菜单并重启后检查结果。

| 操作 | 期望结果 |
| --- | --- |
| 启用 | 授权账号能看到菜单，分页接口正常，模块字典可用。 |
| 停用 | 页面和按钮下线，模块权限不可用，接口返回 404。 |
| 归档两次 | 第二次无新增变更，登记拥有的菜单与按钮已归档，模块字典不加载。 |
| 恢复 | 菜单编号保持不变，重新核对账号授权。 |

字典由模块声明提供。归档保留源码、业务数据和授权关联。模块内部步骤可在「步骤编排」调整并预览，宿主继续验证必经顺序。依赖缺失或成环时停止装配。

## 如何验证模块真的停用了

在隔离项目记录启用时的菜单和按钮 ID、接口、字典和权限。依次预览并应用停用、归档、再次归档、恢复，每次重建、同步测试菜单并重启。停用后菜单消失，路由返回 404，权限和模块字典不可用。归档保留记录，第二次归档登记差异应为零，恢复后核对原 ID 和业务数据。内置示例通过 profile 单独选择，会员会引入 CMS。文件中心入口关闭时内部存储仍供其他模块使用。

### 模块验收证据

| 检查项 | 如何核对 |
| --- | --- |
| 新增登记 | 运行 `jim sync --check` 并复核登记文件。新增模块应保持 AppModule 和 core 不变。 |
| 停用内置功能 | `jim profile` 和 `preview_profile` 用 `fileCenter` 分开显示文件中心接口与内部附件存储。重建重启后核对路由、菜单和权限。 |
| 归档与恢复 | 再次归档可返回 `unchanged` 预览。文件变化、影响范围和重复生命周期通知都应为空。恢复后核对字典可用性和菜单原 ID。 |
| 调整步骤 | 仅可调整注册步骤，必经步骤仍受顺序约束。 |
| 依赖校验 | 缺少必选依赖或出现环时阻止装配。缺可选依赖时可停用特定操作。 |
| 授权回归 | 在隔离库复核租户、字段权限和生成模块。预览的 `runtimeVerified: false` 表示尚无运行态结论。 |

### 巡检示例重启验收 {#inspection-state}

只在生成巡检模块的一次性本机副本操作。在 `inspection.jim.json` 旁添加 `inspection.plugin.json` 测试字典。

```json
{"version":1,"dictionaries":[{"code":"sys.plugin.equipment.inspection.status","name":"状态","items":[{"value":"ok","label":"可用"}]}]}
```

1. 在 server 用 `pnpm jim sync --module equipment/inspection --state STATE` 依次预览 enabled、disabled、archived、再次 archived、enabled。核对并获准后只对有差异的步骤追加 `--apply DIGEST`。整批登记另行预览 `pnpm jim sync`，用新摘要确认。
2. 每步运行 `pnpm jim sync --check` 并重建。确认本机迁移和菜单同步后执行 `node test/inspection-state.mjs STATE`。脚本在回环地址启动和关闭应用。五次 identity 摘要应相同，预期状态码依次为 401、404、404、404、401。
3. 核对九个权限码、菜单归档标志、模块字典与前端视图。重复归档应无文件差异。恢复后进行[双账号审批测试](../testing/testing#inspection)。

## 已生成巡检的增量升级 {#inspection-upgrade}

从 `.agents/skills/jim-crud/references/inspection.json` 复制一份 `inspection-v2.json`。仅在主表 `fields` 末尾追加下列字段，保留旧版规格。

```json
{"property":"location","column":"location","type":"string","label":"巡检地点","length":80,"nullable":true}
```

在 server 构建后执行以下只读对照。离线开发 MCP 的 `plan_upgrade` 接收两份 JSON 对象作为 `before`、`after`，并传入 `versions` 的 `from` 和 `to`。两端应返回相同的摘要、`minimumBump=minor`、`add:equipment_inspection.location` 和 `databaseChanged=false`。

```sh
pnpm jim upgrade .agents/skills/jim-crud/references/inspection.json inspection-v2.json --from 1.0.0 --to 1.1.0
node dist/scripts/codegen-mcp.js --offline
```

用完整开发 MCP 的 `preview_spec` 核对实际文件。出现 `skip-modified` 时先备份、人工合并或将定制移到扩展文件。核对 SQL 后，仅将 `spec` 和完整的文件清单（`files[].key`、`files[].action`）保存到本机 `preview.json`，不保存写入令牌。给上面的 CLI 升级命令追加 `--preview preview.json`，或将该对象作为 `plan_upgrade` 的 `preview` 参数。核对 `compatibility`。`migrationOrder` 只列出本次预览的迁移，可能只有 Update。

获准写入后，在 server 运行 `pnpm jim audit inspection-v2.json --approval`，核对完整的 `migrations` 清单依次为 CreateEquipmentInspection、CreateEquipmentLine、UpdateEquipmentInspection。审查 `pnpm jim sync` 的登记差异，再用当次摘要确认。重新预览并更新 `preview.json` 后，在升级命令上加 `--check`。生成器不执行迁移。文件全部 unchanged 仍须单独查迁移记录和旧数据。

**回退前**先验证旧代码能否在新表结构上运行。代码可以单独回退时保留已生效的迁移和新增列。恢复数据前要有已验证可还原的备份，处理迁移后的新增数据。不要直接执行会丢失新列数据的 down。

[在隔离副本验证旧数据](../testing/testing#inspection-live)

### 巡检连续升级与迁移历史

保留三份完整规格。V2 在主表追加可空字符串 `location`（长度 80，巡检地点）。V3 复制 V2，在 `children[0].fields` 末尾追加下面一列。核对中文与英文显示为「巡检备注」和「Remark」。

```json
{"property":"remark","column":"remark","type":"string","label":"巡检备注","length":120,"nullable":true}
```

分两次执行升级。每次先检查手改和生成差异，获准后再登记、构建和执行版本化迁移。用 `pnpm jim audit v3.json --approval` 核对本模块登记的迁移文件。未传 `--grants` 时，`checks.package` 为 `null`，即使登记完整也可能退出 1。单独核对 `checks.migrations` 和每条迁移的 `registered`，再逐项排除其他阻塞项，才能判定模块是否就绪。把已登记的完整文件名按时间戳顺序放入 `history.json` 的 `registered` 数组（含 `.ts`），把数据库迁移表中**仅本模块**的类名按实际执行顺序放入 `applied` 数组。分别保留主表和明细的 Create、主表和明细的 Update。不要把预计执行顺序当成实测历史。

```sh
pnpm jim upgrade v2.json v3.json --from 1.1.0 --to 1.2.0 --preview preview.json --history history.json --check
```

开发 MCP 的 `plan_upgrade` 传入相同的 `before`、`after`、`versions`、`preview`、`history` 和 `check: true`。两端应返回同一摘要。离线检查只核对所传清单。缺少历史时不能证明数据库已升级。若历史顺序分叉，先核实实际表结构和迁移记录。待执行文件见 `remainingMigrations`。重跑前确认没有部分生效的 DDL，禁止直接补写记录或覆盖手改文件。停用后再恢复应保留声明格式。

在专用副本上验证重复执行无变化、旧单据和审批快照不变、新列默认空和新值可写。备份后在另一空副本恢复，对照主表、明细、快照和迁移记录，并用旧版字段读取。代码回退前单独核对兼容性。

### 核对新增列与迁移记录

在导出项目的 server 中构建后执行。第一条命令未传 `--grants`，可能返回 1。继续前核实生成了当前模块的有效审计 JSON，逐项检查 `checks`。

```sh
node dist/scripts/jim.js audit v3.json --approval > audit.json
node dist/scripts/jim.js upgrade v2.json v3.json --history history.json --audit audit.json > report.json
```

在 `history.json` 的 `registered`、`applied` 旁可增加 `observed` 数组。每个新增列写一项，迁移文件名以本次登记为准。例中从 V2 到 V3 只新增明细备注。

```json
{
  "table": "equipment_line",
  "column": "remark",
  "migration": "1866886546296-UpdateEquipmentLine-48378d3b48.ts",
  "actual": { "type": "varchar(120)", "nullable": true }
}
```

仅在专用副本核对 `information_schema.columns` 的 `COLUMN_TYPE` 和 `IS_NULLABLE`。确定表存在而列不存在时传 `actual: null`。未查库时省略整个 `observed`。同时跨两版比较还要列出主表 location。开发 MCP 的 `plan_upgrade` 接收相同的 `history`、`audit` 对象。在向导的预览步骤展开“核对升级报告”，粘贴 CLI 的 JSON 或 MCP 的结构化报告，不含凭据和写入令牌。

- `grants_unknown` 表示缺少套餐授权材料。用授权清单重新审计，另验角色及字段权限。
- `registration`、`diverged` 分别提示登记或顺序异常。先核对真实文件、模块登记及数据库历史。
- `pending` 提示尚未记账。若同时出现 `schema` 或 `blocked`，停止重放。列已存在但没有执行记录时会出现 `schema:unrecorded`。保留现场，在另一空副本恢复上个版本的备份，用版本化迁移续跑，重复执行应无新增。用旧版构建读取原单据、明细和审批快照并比对。
- 新生成的增量迁移在第一条变更前核对所有待新增列。发现任一列已存在就停止，先核对备份和记账情况。旧迁移仍按原有逻辑执行。
- 离线比较仅检查提供的材料。即使 `valid` 为真也不代表可发布。工具不会改库、补写迁移记录或授予权限。

### 升级报告与执行前检查

用同一份目标规格生成预览，再将完整预览、登记历史与审计结果传给 `jim upgrade before.json after.json --preview preview.json --history history.json --audit audit.json`。开发 MCP 的 `plan_upgrade` 对应参数为 `before`、`after`、`preview`、`history`、`audit`。请在本机保管完整预览，其中包含写入确认值。

`diagnostics.version=3` 的 `target` 与 `preview` 分别为目标规格和预览指纹的摘要。向导仅在安全上下文中计算摘要。模块相同也要核对当前规格与最新预览。旧版报告、预览变化或缺少审计、历史和本次必需的观测时，请更新材料。报告不能证明实际库、授权或应用已就绪。

`jim upgrade` 和开发 MCP 的 `plan_upgrade` 共用 v3 报告。分别查看 `evidence.columns` 和 `evidence.indexes`。仅改标题或标签时两项均为 `not_applicable`。新增列使用 `history.observed`。增删唯一索引使用 `history.indexes`，每项填写登记文件名 `migration`、表名 `table`、列名 `column` 和 `actual`。索引不存在填 `null`，存在时提供 `{"unique":true,"columns":["tenant_id","code","active_guard"]}`，将 code 换成实际列名。混合变更同时提供两组材料。`missing` 需补证，`conflict` 停止重放，`verified` 仅说明所交材料一致。改列、增删唯一约束仍需人工审查。

新生成的增量迁移先在同一数据库连接申请表级命名锁，再核对结构和有效记录的重复值。锁仅协调遵守同一约定的执行者。执行前暂停其他写入，单独备份并演练恢复。若 DDL 已生效但未记账，暂停重放，核对审批快照、迁移表和备份。

新生成的增量迁移在第一条 DDL 前读取一次表结构，核对待新增列、待改列原定义、待建索引及待删索引的名称、列顺序和唯一性。发现差异后停止，核实登记与执行顺序，从独立备份恢复并验证旧单据、审批快照后再续跑。不要修改既有迁移或补造执行记录。预检无法回滚 MySQL DDL，也无法排除检查后的并发结构变化。
