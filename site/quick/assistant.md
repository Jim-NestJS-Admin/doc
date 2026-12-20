# 5.4 使用 AI 开发设备管理

## 只装这次要用的指南

完成[环境准备](./prepare)。下面以 Codex 为例，在新工作区核对清单。若后端已有同名技能，先核对版本，选择一处加载，避免覆盖已有修改。

```bash
npx skills@1.11.0 add Jim-NestJS-Admin/skills --list
npx skills@1.11.0 add Jim-NestJS-Admin/skills --skill jim-project jim-crud jim-permission --agent codex --copy
```

按[开发 MCP](../dev-mcp/connect)配置本机 stdio。先用离线模式读取指南。准备预览时才启用[本机生成器](./generate)，去掉 `--offline` 并重连。业务 MCP 仅用于获授权的业务操作。

## 给助手的第一条需求

> 用 jim-project、jim-crud、jim-permission 检查当前项目。按设备台账示例设计 asset/device 单表，租户内有效编号唯一，名称必填，启用默认开启，带数据范围、回收站和恢复。只返回规格、目标文件、菜单、迁移和冲突，不写入、不授权。

对照[规格原文](./generate)。检查 `validate_spec`、`inspect_module` 的结果，再读 `preview_spec`，逐文件确认表名、已有改动和迁移。若助手尝试读取密钥或连接业务库，立即停止。

## 确认和验收

把授权限定为本次预览的规格和指纹，调用 `write_spec`。规格改变后重新预览。接着执行[登记与授权](./manual#install)，明确哪些操作需负责人确认。让助手提交两条设备的新增、编辑、删除和恢复记录，另列只读账号遭拒的证据。记录[实际消耗](../ai-development/usage)。
