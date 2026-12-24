# 独立部署订单模块

让订单增删改查在独立进程中运行，继续共用主站的数据和授权。想在后台直接安装插件，请看[插件管理](./plugins)。

## 1. 本地复现 · 生成履约订单 {#generate}

在包含 `src/core/module-runtime` 的练习项目完成[本地登录](../guide/start)。停掉开发进程，保留 MySQL 和 Redis。使用独立练习库，在 `server/.env` 设置以下项目，路径和测试租户 ID 按本机修改。

```dotenv
NODE_ENV=development
CODEGEN_ENABLED=true
CODEGEN_TENANT_ID=1
CODEGEN_SERVER_ROOT=D:/work/jim/server
CODEGEN_ADMIN_ROOT=D:/work/jim/admin
```

在 **开发工具 → 代码生成** 勾选 **允许整个业务模块独立部署**，对应 `options.moduleEnabled: true`。以下直接用随项目提供的订单规格演练，在 `server` 运行，无需再用向导生成。

```bash
pnpm build
pnpm jim plan .agents/skills/jim-crud/references/module.json
pnpm codegen .agents/skills/jim-crud/references/module.json --check --json
pnpm codegen .agents/skills/jim-crud/references/module.json --preview --json
```

核对表 `fulfillment_order` 和文件列表。把这次预览返回的 `fingerprint` 复制到下一条命令的 `FINGERPRINT` 位置。

```bash
pnpm codegen .agents/skills/jim-crud/references/module.json --write --confirm FINGERPRINT --json
pnpm jim sync
```

确认 `skipped`、`failed` 都为空，再核对登记计划。下文每个 `DIGEST` 都用对应预览刚刚返回的摘要替换。

```bash
pnpm jim sync --apply DIGEST
pnpm build
node dist/scripts/bootstrap-local.js --migrate-only
node dist/scripts/bootstrap-local.js --menus-only
node dist/scripts/export-openapi.js
```

在 `admin` 运行 `pnpm gen:api` 和 `pnpm typecheck`。回到 `server`，关闭 `CODEGEN_ENABLED`。

## 2. 先验证单机 {#create}

在 `server` 初始化私有清单，默认端口 17901。端口被占用时，两行都加同一组 `--port 端口号` 参数。清单包含密钥，不要提交或分享。

```bash
pnpm jim module init fulfillment-order fulfillment/order
pnpm jim module init fulfillment-order fulfillment/order --apply DIGEST
```

在 `server/.env` 设置 `JIM_MODULES_CONFIG=.env.modules.json`。在 `server` 执行 `node dist/main.js`，在 `admin` 执行 `pnpm dev`。把新增菜单和按钮加入测试租户的套餐，为业务角色授权，重新登录。

进入履约订单，新增订单号 `QA-001`、数量 3、备注 `fragile` 的订单，保存后按单号查找。

## 3. 启动独立进程并重启主站 {#remote}

在新终端执行下列命令，保持进程运行。

```bash
pnpm jim module start fulfillment-order blue
```

在另一终端核对目标，用刚返回的摘要替换 `DIGEST`。探测不通过会保留原配置。

```bash
pnpm jim module switch fulfillment-order remote
pnpm jim module switch fulfillment-order remote --apply DIGEST
```

**重启主站**，重新执行 `node dist/main.js`。应用在启动时读取部署配置。 打开 `QA-001`，把数量改为 5，查看详情核对。再检查只读角色不能修改，其他租户无法读取。

```bash
pnpm jim module status fulfillment-order
```

对照操作前后独立进程的 PID、就绪状态和调用次数。local 状态只检查磁盘构建。要恢复单机，执行以下命令，重启主站并验证成功，再停独立进程。

```bash
pnpm jim module switch fulfillment-order local
pnpm jim module switch fulfillment-order local --apply DIGEST
```

## 部署边界 {#release}

仅部署可信的 `@JimModule` 和声明的路由，主站与独立进程共享兼容表结构、MySQL、Redis、授权配置和文件卷。写入结果不明时先查订单，确需重试时保留原幂等键和请求体，关闭网关自动重试写请求。

生产构建用 `NODE_ENV=production`。在进程环境里给 `JIM_MODULES_CONFIG` 设置私有清单的绝对路径，配置共享卷，目标版本与构建一致。跨机使用受保护的内网 HTTPS 地址，在进程所在机器用反向代理转发到 `JIM_MODULE_PORT` 指定的回环端口，限制入站来源。分终端启动和探测。

```bash
node dist/module-main.js start fulfillment-order blue
node dist/module-main.js probe fulfillment-order blue
```

更新配置后逐台重启主站。参阅[多实例部署](../deployment/scale)。

## 用开发 MCP 只读核对 {#agent}

> 用 read_guide 阅读 module，调用 inspect_modules 检查 fulfillment-order。若当前配置为本机，用 preview_module_change 和 action remote 预览。列出缺少的步骤，不执行、不显示密钥、不连线上服务。
