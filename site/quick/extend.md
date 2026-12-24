# 5.5 继续完善设备管理

## 给设备加一个位置字段

先在开发库留一台旧设备。新规格在 `fields` 中增加下列一项，按[增量更新](../generator/updates)预览，已有记录应允许为空。

```json
{ "property": "location", "column": "location", "type": "string", "label": "位置", "length": 80, "nullable": true }
```

把 `location` 加进控制器的 `pageQuery.keyWords`，为两台设备分别填写「东库」「西库」，核对[搜索和分页](../backend/pagination)。已有记录在迁移后仍应可编辑。

## 下一次迭代逐项验证

|需求|动手位置|如何验收|
|---|---|---|
|维修状态|在[字典](../system/settings)中建立待修、维修中、已修复，另加状态字段|切换语言和状态筛选，原启用开关不变|
|报修按钮|为业务接口单设权限和 DTO，再接[行操作](../components/columns)|双击不重复报修，旧版本被拒|
|组织隔离|保持 `dataScope: true`，配置[角色范围](../permission/access)|另一个组织不能查询、下载或恢复|
|批量登记|按[导入导出](../data-tools/excel)选择编号和名称|重复编号停在预览，导出受字段权限限制|
|报废审批|登记[单据来源](../workflow/business)与快照字段|驳回保留原设备，重试不重复变更|
|只读查询|在[业务 MCP](../mcp/mcp-development)明确登记资源|撤权后原客户端无法继续查询|

让 Agent 一次只规划一行，列出本次新增权限和回退步骤。

## 换一个模块练习权限

在另一个[干净工作区](./prepare)打开 `server/.agents/skills/jim-crud/references/customer.json`。它用 `code`、`name`、`phone`、`enabled` 定义客户档案。电话的字段权限默认为 `masked`，规则为 `phone`。编号在租户内唯一。先在新后端检查计划。

```bash
pnpm jim plan .agents/skills/jim-crud/references/customer.json
pnpm codegen .agents/skills/jim-crud/references/customer.json --preview --json
```

按[生成与登记](./generate)将规格路径换成上面的文件，核对指纹，分别给两个测试租户的套餐启用模块。管理员在两个租户使用相同编号，客户名称和电话各不相同。再建只拥有 `crm:customer:page`、`crm:customer:info` 的角色。

|操作|应看到的结果|
|---|---|
|管理员在本租户再次新增同一编号|重复被拒，另一租户原记录不变|
|普通角色搜索名称、查看详情|列表、详情和网络响应中电话均脱敏，原电话不能用来搜索|
|普通角色直接请求导出|返回 403。管理员导出的 CSV 只含当前租户记录|
|编辑、删除、从回收站恢复|使用回收站返回的当前版本恢复，已编辑的字段保留|
|保留搜索条件切换中英文|表头和表单使用登记的译文，已输入的条件保留|
|管理员停用该角色后在旧页面搜索|旧会话拒绝访问，页面不再显示原列表|

同样的检查也可交给开发 Agent 先做规格审查。提供脱敏样例，禁止传入真实客户资料。源码见 `admin/src/components/Crud/useCrud.ts` 与 `server/src/modules/codegen/module-spec.ts`。
