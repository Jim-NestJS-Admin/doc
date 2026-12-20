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

让助手一次只规划一行，列出本次新增权限和回退步骤。
