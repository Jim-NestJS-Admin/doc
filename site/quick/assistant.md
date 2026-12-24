# 5.4 使用 AI 开发设备管理

完成[本地登录](../guide/start)后，在没有 `asset/device` 的独立练习项目中操作。已完成 AI 入门的设备规划？[从生成预览开始](#preview)。

:::: details 第一次用 Agent？展开安装、连接和自测步骤

<!-- @include: ../ai-development/intro.md#setup -->

::::

## 给 Agent 的第一条需求

<!-- @include: ../ai-development/intro.md#prompt -->

## 预览文件 {#preview}

1. 只复制上方代码块中从 `{` 到最后一个 `}` 的 JSON，保存为 `server/device.json`。在 `server` 运行 `node dist/scripts/jim.js plan device.json`，与刚才的工具结果核对。
2. 确认本机练习库已有 `sys_codegen` 且 MySQL、Redis 在运行。修改 `server/.env` 中对应配置，不重复追加。把示例路径和租户 ID 换成自己的值，保留其他配置和密钥。

```ini
NODE_ENV=development
CODEGEN_ENABLED=true
CODEGEN_TENANT_ID=1
CODEGEN_SERVER_ROOT=D:/work/jim/server
CODEGEN_ADMIN_ROOT=D:/work/jim/admin
```

3. 在 `server` 切换到本机生成工具。以下 Claude Code 命令只适用于刚按本页创建的本地条目。已有自定义配置时保留原参数，只移除 `--offline`。

::: code-group
```toml [Codex · 只替换原 args 行]
args = ["dist/scripts/codegen-mcp.js"]
```

```bash [Claude Code]
claude mcp remove jim-dev --scope local
claude mcp add --transport stdio --scope local jim-dev -- node dist/scripts/codegen-mcp.js
```
:::

4. 重开客户端，确认 `jim-dev` 出现 `preview_spec`。发送以下指令。

```text
读取当前目录的 device.json 作为 spec，先调用 validate_spec。
仅在校验通过时用同一 spec 调用 preview_spec，lang 设为 zh。
列出指纹、目标文件、冲突、索引和迁移。停在预览，不写入。
```

## 确认和验收

核对 `asset_device` 的编号唯一约束、软删除、启用默认值和两端文件路径。无冲突且同意写入时再发下一条。

```text
仅批准用刚才预览的 spec、lang 和 fingerprint 调用 write_spec。
不覆盖已有文件。列出 written、skipped、failed。有跳过或失败就停止。
全部成功后只调用 preview_module_sync 预览登记，不执行迁移或授权。
```

规格变化或指纹过期就重新预览。生成结束后将 `CODEGEN_ENABLED` 改回 `false`，为 `jim-dev` 恢复上方首次连接时的 `--offline`，重启客户端。Claude Code 先移除本次本地条目，再按首次命令添加。

单独确认[登记、迁移与授权](./manual#install)，执行[共同验收](./prepare#verify)。确认能新增 `DEV-002`、拒绝重复编号、恢复已删除设备且只读角色不能修改。保留通过和拒绝记录及[实际用量](../ai-development/usage)。
