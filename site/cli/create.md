# 按需创建项目

用 `pnpm jim plugin --help` 查看[插件开发](../modules/plugin-development)命令，用 `pnpm jim module --help` 查看[独立进程](../modules/order-service)命令。

用一个资料条目验证独立后台的交付流程。先按[本地启动](../guide/start)准备并排的 server 和 admin，确认两个仓库干净，源项目是开发环境。新目录必须在两个源码仓之外。

拆分已有项目的计算逻辑？先运行 `pnpm jim service --help`，再看[如何初始化和启动独立进程](../modules/service)。

## 先看计划，再创建

在 server 先执行前两行。检查目标目录尚不存在，`selected` 仅含 `file`，`withExamples` 和 `created` 都为 false。确认后再执行最后一行。

```bash
pnpm build
pnpm jim init ../base --setup
pnpm jim init ../base --setup --apply
```

要换模块组合，预览和创建都要带上相同参数。例如 `--modules member` 会自动带上 CMS。两者都未选择时，空库不创建会员和内容表。已有库保留历史和数据。完整源码和 OpenAPI 类型仍保留，便于后续装配。

需要演示脚本时才加 `--with-examples`，它只复制可独立移除的 `server/examples/`，不会启用模块。Skills 里的规格文件仍可用于离线规划。

## 初始化新项目

留在原来的 `server` 目录，进入新项目安装依赖。

```bash
cd ../base
git -C server init
git -C admin init
pnpm --dir admin install --frozen-lockfile
cd server
pnpm install --frozen-lockfile
pnpm build
```

在新项目的 `server/.env` 填入独立 MySQL 的 `DB_PORT`、`DB_USER`、`DB_PASSWORD` 和独立 Redis 的 `REDIS_PORT`、`REDIS_PASSWORD`。保留自动生成的密钥。

在新项目的 `server` 和 `admin` 分别用 Git 保存首次提交。提交前检查文件清单，排除本地配置、日志和依赖。

确认新实例里的 `jim_admin_local` 是空库，运行 `pnpm jim doctor --live`。只有 `mysql`、`redis`、`bootstrap.credentials` 都通过，才执行一次 `pnpm bootstrap:local`。

## 生成一张资料表

按[生成器配置](../quick/generate)填写**新项目**的前后端路径。在新 server 运行以下命令。

```bash
pnpm jim plan .agents/skills/jim-crud/references/resource.json
node dist/scripts/codegen.js .agents/skills/jim-crud/references/resource.json --preview --json
```

检查表名 `catalog_entry`、权限前缀 `catalog:entry`、组织范围和电话脱敏。用离线 MCP 时，读取 `jim://codegen/examples/resource` 后调用 `inspect_module`，去掉 `--offline` 并重连才能校验和预览。选择一个写入入口。获准后，将 CLI 的 `--preview` 换成 `--write --confirm FINGERPRINT`，或用同一规格和指纹调用 `write_spec`。

## 登记与验收

`failed` 或 `skipped` 非空时，先核对 Git 差异，保留手工修改，重新预览后再处理。已写入的文件会保留。

1. 运行 `pnpm jim sync`，核对文件、权限后运行 `pnpm jim sync --apply DIGEST`。再预览一次应无变化。
2. 重新构建后端。确认目标和备份后依次执行 `pnpm bootstrap:local --migrate-only`、`pnpm bootstrap:local --menus-only`。运行 `pnpm openapi:export`，核对并在后端本地提交契约，再到 admin 运行 `pnpm gen:api` 和 `pnpm typecheck`。
3. 重启两端，检查测试租户的套餐、角色与组织范围。新增一条记录，在 390 像素英文界面打开详情。换租户应看不到记录。撤权后用旧会话重试列表和导出。
4. [停用和恢复](../modules/lifecycle)时，用 `jim sync --module catalog/entry --state disabled` 或 `enabled` 先预览并应用声明，再重新预览整批登记并用新摘要应用。重建后核对数据。遇到未知迁移应停下核查对应版本和备份。

升级时若新增可空字符串 `note`，请核对 `openapi/admin.json` 和 `admin/src/api/schema.d.ts`。新增、修改、列表和回收站中的该字段都应保留字符串类型，客户端应为 `note?: string | null`。若旧模板生成了对象类型，先预览实体差异，保留手工修改，合并字段类型标注后重新导出契约并生成客户端。不要直接编辑生成的类型文件。

若还要接入业务 MCP，用测试账号单独授予 `mcp:use`、条目列表和详情权限，客户端只申请 `catalog:read`。用两家测试租户和不同组织的合成记录，对比页面、API 与 MCP 的可见行和电话掩码。先确认导出被拒绝，再单独授予后台导出权限，核对 CSV。撤销条目权限后，用原令牌重试，条目应从发现结果消失且无法继续读取。
