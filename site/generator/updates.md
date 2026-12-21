# 增量更新与代码冲突

## 已交付的页面要加字段

保存旧规格和两个仓库当前提交。按[位置字段示例](../quick/extend)编辑新规格。在 `server` 运行以下预览。

```bash
pnpm jim discover
pnpm jim plan device.json
pnpm codegen device.json --preview --json
```

## 根据差异处理

- **旧文件有人改过**　比较旧版、当前文件与新预览。保留手写钩子和插槽，在本地逐处合并。
- **表已经存在**　核对历史记录和实际字段。旧迁移不改写，只为新增字段准备新迁移。若预览仍要建表，停止执行。
- **列存在但未记账**　先在副本查明先前迁移结果和数据质量。禁止直接重复执行。

在有旧数据的副本中执行[升级与回退演练](../deployment/rollback)，对比旧设备和新设备。换过文件、选项或基线后重新获取预览指纹。

## 保留手改页面并验证旧流程

在设备台账有旧行且有一笔领用待办时，保存旧规格为 `device.json`，含可空位置的新规格为 `v2.json`。在页面加一处可辨认的手写修改，记录文件摘要。

```bash
pnpm jim upgrade device.json v2.json
pnpm jim plan v2.json
pnpm codegen v2.json --preview --json
```

预期只添加可空列，旧建表迁移不变。若页面显示 `skip-modified`，在确认[写入](../quick/generate)后分别查看 `written`、`skipped` 和 `failed`。跳过手改文件时命令可能返回非零，其他文件可能已落盘。先核对差异和手改摘要，避免盲目覆盖。

按[登记流程](../quick/manual#install)同步迁移和客户端。旧行的位置应为空，原待办应可继续办理。按位置搜索确认新值可查。再做一次预览和同步，确认没有新迁移，手改页面仍被保留。
