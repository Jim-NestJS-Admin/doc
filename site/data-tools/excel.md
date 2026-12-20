# Excel 导入导出

导入主子表时，工作簿行数和业务单据数可能不同。先看预检结果，避免把明细当成多张主单。

## 试导两张单据

```bash
pnpm jim import-plan supplier
pnpm jim import-plan .agents/skills/jim-crud/references/inspection.json
```

1. 用启用了导入的资源下载最新模板，按模板填写。准备两组测试记录，第一组两行，第二组一行。
2. 故意留空一个必填项，预检并核对错误行号。修复后重新上传。核对 `previewCounts` 中的有效行数和主单数。
3. 确认后保存任务编号。连接中断先查任务进度，按恢复条件继续原任务。完成后逐单核对明细。
4. 用受限角色导出，确认隐藏列没有出现在工作簿。下载错误报告也要检查账号和权限。

入口在 `admin/src/components/Crud/CrudImport.vue`。排查积压请看[任务中心](../system/tasks)。
