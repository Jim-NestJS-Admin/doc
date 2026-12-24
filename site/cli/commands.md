# 命令速查与执行顺序

## 从后端目录开始

先安装依赖，检查当前工作区。下列命令只构建本地工具和读取项目状态。

```bash
pnpm build
pnpm jim doctor
pnpm jim modules "member,supplier"
pnpm jim discover
pnpm jim sync
pnpm jim deployment
```

|命令|要看的结果|下一步|
|---|---|---|
|`doctor`|环境和引导项|修复缺项，真实连接另行确认|
|`doctor --live`|本机 MySQL、Redis 和已登记迁移|仅在确认开发环境和回环地址后执行|
|`plugin --help`|创建、检查、构建、生成密钥和签发|[开发签名插件](../modules/plugin-development)|
|`module --help`|让 CRUD 模块独立运行|[部署订单进程](../modules/order-service)|
|`service --help`|让纯计算独立运行|[包裹称重示例](../modules/service)|
|`modules`|依赖顺序和自动补充项|[创建副本](./create)|
|`discover`、`sync`|识别的模块和文件差异|核对摘要后才考虑 `--apply`|
|`deployment`|`issues`、`panel`、`runtimeVerified`|到部署主机执行[实时检查](../deployment/panel)|

## 判断迁移检查结果

`pnpm jim doctor --live` 只读检查本机开发库。若找不到 `migrations` 表，先确认库名和实际连接。只有确认是新建的本机空库时才运行 `pnpm bootstrap:local`。库中已有数据时请停下核对迁移历史和备份。

登记变更后重新构建。若报告缺少建表或升级迁移，先对照 `src/installed.ts`、迁移文件和对应数据库的执行记录。确认目标和备份后，在本机执行 `pnpm bootstrap:local --migrate-only`，再运行检查。不要手工补记或删除迁移记录。

## 读懂部署结果

即使 `valid` 为 true，`imageIdentityVerified` 和 `recoveryReconciled` 仍为 false。前者要到主机[核对镜像 ID](../deployment/panel)，后者要在恢复副本[核对增量](../deployment/rollback)。开发 MCP 的结果相同。

没有配置面板时 `panel` 可以为空。预检不会连接 Docker、验证卷归属或证明迁移成功。开发 MCP 的 `inspect_deployment` 使用同一检查逻辑。生产服务器禁止使用开发生成、引导和连接探测入口。

## 全部命令速查

在 `server` 中统一使用 `pnpm jim` 前缀。版本差异以 `pnpm jim --help` 为准。表中使用文件名的示例需要先准备对应输入。没有准备好时先查看帮助。

|阶段|命令和输入|用法|
|---|---|---|
|查询资料|`docs 审批`、`read approval --lang zh`|先找主题，再读正文，长文按返回的偏移继续|
|创建项目|`modules member`、`init ../lab --modules member --setup`|看自动补充的 CMS 和导出计划|
|调整项目|`profile "member,supplier"`、`discover`|分别核对内置和自建模块|
|设计|`plan device.json`、`audit device.json`、`import-plan device.json`|看字段、权限缺口和导入边界|
|安装|`install device.json`、`sync`|分别预览安装和登记，核对依赖、迁移、前后端变更|
|升级|`upgrade before.json after.json`、`upgrade-check <server-ref> <admin-ref>`|区分模块规格差异和跨版本代码检查|
|流程|`workflow`、`workflow-check flow.json`|检查接入与单个流程|
|业务编排|`compose plan.json`、`pipeline plan.json`|核对动作、策略、步骤和所需权限|
|代码变更|`impact server/src/scripts/jim.ts`、`review`|核对影响范围和建议|
|交付|`delivery`、`rollback <HEAD-sha>`|查看源码交付与回退影响，数据库恢复需另行处理|
|环境|`doctor`、`readiness`、`runtime`|分别查项目、交付准备和运行配置|
|验证|`verify`、`benchmark 3000`、`compare-business current.json baseline.json`|限定本机开发环境，保留基线、样本量和失败数|
|部署|`deployment`、`release-check .env.production`|检查部署目录与候选配置，不能替代真实恢复|
|恢复对账|`reconcile manifest.json`|比较[脱敏清单](../deployment/rollback)，仅 `match` 返回成功。差异或缺证返回非零|

`--check` 适合在支持该选项的命令中用退出码阻断流水线。`--live` 会访问实际依赖。`--apply` 会改变目标，执行前先阅读同一条命令的预览。

## 规划金额审批

在 server 运行 `pnpm jim plan .agents/skills/jim-approval/references/receiving.json`。查看 `document.pricing` 的金额上限、单价来源与复核清单。单价列另受所选数据库精度限制。核价只计算金额，入库逻辑见可选案例。继续[采购实战](../examples/orders#receiving)。
