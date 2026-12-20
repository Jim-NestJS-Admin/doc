# 业务模块可插拔

业务模块通过声明和静态装配加入工程。调整后重新构建并重启。运行中不会加载任意插件代码。

## 比较两个入口

```bash
pnpm jim modules member
pnpm jim profile "cms,member,file"
pnpm jim discover
pnpm jim sync
```

`profile` 预览内置组合，检查 `server/src/examples.ts` 的变化。自建模块先用 `discover` 找到 `*.jim.json`，再用 `sync` 预览登记、菜单、字典、权限与迁移清单。迁移执行和角色授权各自审核。

## 试一次停用

假设巡检模块的声明键是 `facility/inspection`。以实际发现的键为准。

```bash
pnpm jim sync --module facility/inspection --state disabled
```

1. 查看影响范围。必选依赖缺失或循环时停止。可选依赖由调用方显式提供降级行为。
2. 经审核后使用同一次预览的指纹应用变更。重新构建，核对旧单据可读、依赖该模块的新动作已关闭。
3. 用 `enabled` 预览恢复，重新确认授权。归档前备份数据，归档不会代替数据清除。

[代码生成与升级](../generator/codegen) · [编排恢复](../composition/recovery)
