# 设备巡检系统

建立一张带检查明细的巡检单。先在空白项目验证，再把对应模块提交给团队审查。

## 规划与生成

按 [AI 实战](../ai-development/inspection)读规格。用开发 MCP 的 `validate_spec` 验证字段，`preview_spec` 检查目标文件。保存同一次预览的指纹和差异。

```bash
pnpm jim discover
pnpm jim sync
pnpm jim doctor
```

经确认后才写文件和登记。检查迁移历史、菜单和角色授权，按[代码生成指南](../generator/codegen)补齐审批资源。

## 交付测试

按[导入指南](../data-tools/excel)导入两组明细。提交人不能自审；审批人检查每条明细。用只读角色测试导出和禁止提交，再撤销角色复查。仅在已生成巡检模块的一次性项目中按[测试手册](../testing/testing)执行 `pnpm test:inspection`。
