# AI 开发实战

以设备巡检为例，让 Agent 先规划主表和明细。记录设备、巡检人和检查时间，明细逐行记录项目与结果。

## 可复用的提示词

> 阅读 jim-crud、jim-approval。用仓库的 inspection.json 生成规划，指出主子表如何关联、谁能提交、谁能审批。先列文件冲突和数据库变更，停在预览。

```bash
pnpm jim plan .agents/skills/jim-crud/references/inspection.json
pnpm jim import-plan .agents/skills/jim-crud/references/inspection.json
```

核对业务键、明细分组、字段类型、审批和导入权限。计划错误时先修改规格，重新预览。代码写入、登记、迁移和授权分别确认。完整流程见[设备巡检实战](../examples/equipment)。
