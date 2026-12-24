# 模块生命周期

**安装或更新业务插件**　打开[平台管理 → 插件管理](./plugins)。本页处理源码登记，工程内的 `*.jim.json` 声明不能当成插件上传。

需要独立进程时，参阅[计算服务](./service)或[订单模块部署](./order-service)。

业务模块通过声明和静态装配加入工程。调整后重新构建并重启。运行中不会加载任意插件代码。

## 比较两个入口

```bash
pnpm jim modules member
pnpm jim profile "cms,member,file"
pnpm jim discover
pnpm jim sync
```

`profile` 预览内置组合，检查 `server/src/examples.ts` 的变化。自建模块先用 `discover` 扫描 `src/modules/` 下各业务目录的 `*.menu.json`，核对同名的 `*.module.ts`、可选依赖声明 `*.plugin.json` 与登记声明 `*.jim.json`。再用 `sync` 预览登记、菜单、字典、权限与迁移清单。迁移执行和角色授权各自审核。

## 试一次停用

假设巡检模块的声明键是 `facility/inspection`。以实际发现的键为准。

```bash
pnpm jim sync --module facility/inspection --state disabled
```

1. 查看影响范围。必选依赖缺失或循环时停止。可选依赖由调用方显式提供降级行为。
2. 经审核后使用同一次预览的指纹应用变更。重新构建，核对旧单据可读、依赖该模块的新动作已关闭。
3. 用 `enabled` 预览恢复，重新确认授权。归档前备份数据，归档不会代替数据清除。

## 可选练习：切换模拟库存服务 {#hybrid}

想让补货功能留在主进程，只把库存查询移出去？在包含 `examples/hybrid/` 的 **server** 源码目录用 Node 22 运行这两行。无需安装依赖、配置数据库或启动 Jim。通过 CLI 导出项目时，只有显式添加 `--with-examples` 才会复制示例。

```bash
node examples/hybrid/demo.mjs
node --test examples/hybrid/host.test.mjs
```

这是一个可移除的本机原型。它只读取两组虚构库存，在 `127.0.0.1` 的随机端口上启动子进程，演示结束后自动关闭。**正式后台仍按上文的静态装配方式启停模块。**

| 观察终端 | 发生了什么 |
| --- | --- |
| 单体启动，甲租户库存为 12 | 宿主直接调用 `inventory.mjs` 中的函数 |
| 乙租户需要补货，库存为 2 | 乙最初没有库存权限。示例先为它开启库存，再开启依赖库存的补货功能 |
| 甲停用库存，乙仍可读 | 直接停用甲的库存会被拦截。先关闭甲的补货，再停库存 |
| 两次独立库存服务的 PID 不同 | 宿主改用回环 HTTP 访问相同逻辑。版本 2 增加 `lowStock` 字段，乙的值为 `true` |
| 候选检查失败后仍使用版本 2 | 有问题的候选未接收流量。最后显式切回本地版本 1，宿主 PID 与开头相同 |

### 自己试一次切换

用 `node` 打开交互终端，依次粘贴下列语句。切换前后用同一行代码判断是否需要补货。

```js
const { inventoryHost } = await import('./examples/hybrid/host.mjs')
const { remoteInventory } = await import('./examples/hybrid/remote.mjs')
const host = inventoryHost()
try {
  console.log(await host.needsRestock('alpha')) // false
  await host.switchTo(() => remoteInventory(2))
  console.log(await host.needsRestock('alpha')) // false
  host.toggle('alpha', 'replenishment', false)
  host.toggle('alpha', 'inventory', false)
  await host.read('alpha') // 预期拒绝
} finally {
  await host.close()
}
```

示例的 `replenishment.plugin.json` 用 `requires` 声明补货必须依赖 `stock/inventory`，格式与正式插件的依赖声明一致。该文件位于 `examples/`，不会被后台发现或登记。这里演示必选依赖，首页的采购模拟则演示[可选依赖](./dependencies)。

在 `host.mjs` 中，候选服务先通过两个固定样本的租户与响应结构检查，再切换新请求。旧请求完成后才关闭原服务。测试会刻意阻塞一条旧请求，验证新请求已用新版，同时拒绝第二次切换。租户开关变化时，该租户尚未返回的旧结果会被丢弃。若切换后才发生故障，示例不会自动回退，需要显式切到已知可用的版本。

### 部署边界

- **默认单机**。保留一个 `all` 进程。若只是请求量增加，先看[同机多实例](../deployment/scale)和[逐个摘流](../deployment/proxy)，同一程序多开与拆分业务服务是两种操作。
- **本机原型**。开关仅在宿主内存中生效。示例没有接入真实身份、菜单、权限缓存、任务队列或数据库迁移，也没有在运行中加载外部代码包。不要将示例端口暴露到公网。
- **上线前**。独立服务需要可信身份和租户上下文、服务鉴权、超时与监控。应先兼容新旧数据结构，阻止新的关联业务，处理在途审批、任务、重试与[补偿](../composition/recovery)，再同步路由、菜单、权限缓存和 MCP 目录。旧版本不兼容新结构时，按[恢复方案](../deployment/rollback)处理。
- **跨机器故障**。本机子进程共用物理主机。需要独立故障域时，另行演练[共享卷和数据主备切换](../deployment/failover)。

[代码生成与升级](../generator/codegen) · [编排恢复](../composition/recovery)
