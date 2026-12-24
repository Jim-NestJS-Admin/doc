# 开发自己的微服务

要让增删改查也在独立进程运行，请看[订单模块](./order-service)。

把包裹称重算法移到独立进程，主站继续处理授权和数据。想用生成器从零开始，请在已完成[本地登录](../guide/start)的独立练习项目操作。保留本机 MySQL、Redis，停止前后端开发进程。以下命令默认在 `server` 执行。

## 1. 生成包裹台账

在 **开发工具 → 代码生成** 勾选 **生成可独立部署的计算服务**，或者直接运行下面的命令。两种方法选一种。示例规格已经放在 `server/.agents/skills/jim-crud/references/service.json`，核心选项是 `options.serviceEnabled: true`。

::: details 查看完整规格，或在没有示例的项目中复制

```json
{
  "version": 1,
  "moduleName": "warehouse",
  "businessName": "parcel",
  "title": "包裹台账",
  "permissionPrefix": "warehouse:parcel",
  "tableName": "warehouse_parcel",
  "template": "single",
  "options": {
    "scopeEnabled": true,
    "deleteMode": "soft",
    "exportEnabled": false,
    "serviceEnabled": true
  },
  "fields": [
    {
      "property": "parcelNo",
      "column": "parcel_no",
      "label": "包裹编号",
      "type": "string",
      "length": 40,
      "unique": true
    },
    {
      "property": "quantity",
      "column": "quantity",
      "label": "件数",
      "type": "int"
    },
    {
      "property": "unitValue",
      "column": "unit_value",
      "label": "单件重量（克）",
      "type": "int"
    },
    {
      "property": "enabled",
      "column": "enabled",
      "label": "启用",
      "type": "boolean",
      "defaultValue": true
    }
  ]
}
```
:::

修改 `server/.env` 中对应项。用自己的本机绝对路径和测试租户编号，保留原来的数据库和密钥设置。确保是自己的练习库，已经初始化过 `sys_codegen`。

```dotenv
NODE_ENV=development
CODEGEN_ENABLED=true
CODEGEN_TENANT_ID=1
CODEGEN_SERVER_ROOT=D:/work/jim/server
CODEGEN_ADMIN_ROOT=D:/work/jim/admin
```

```bash
pnpm build
pnpm jim plan .agents/skills/jim-crud/references/service.json
pnpm codegen .agents/skills/jim-crud/references/service.json --check --json
pnpm codegen .agents/skills/jim-crud/references/service.json --preview --json
```

核对文件清单和 `warehouse_parcel` 表。用这次预览的 `fingerprint` 替换下面的 `FINGERPRINT`，再执行。

```bash
pnpm codegen .agents/skills/jim-crud/references/service.json --write --confirm FINGERPRINT --json
pnpm jim sync
```

确认 `skipped` 和 `failed` 为空，登记预览只涉及预期模块。下面每个 `DIGEST` 都要替换为**紧邻该操作的预览结果**，不要跨命令复用。首次登记增加控制器、菜单和表，需要构建及迁移。

```bash
pnpm jim sync --apply DIGEST
pnpm build
node dist/scripts/bootstrap-local.js --migrate-only
node dist/scripts/bootstrap-local.js --menus-only
node dist/scripts/export-openapi.js
```

核对导出的契约，在 `admin` 执行 `pnpm gen:api` 和 `pnpm typecheck`。将 `server/.env` 中的 `CODEGEN_ENABLED` 改回 `false`。

## 2. 先验证单机 {#create}

在 `server` 初始化私有清单，默认端口 17801。端口被占用时，两行都加同一组 `--port 端口号` 参数。清单包含密钥，不要提交或分享。

```bash
pnpm jim service init warehouse-parcel warehouse/warehouse-parcel
pnpm jim service init warehouse-parcel warehouse/warehouse-parcel --apply DIGEST
```

在 `server/.env` 设置 `JIM_SERVICES_CONFIG=.env.services.json`。在 `server` 执行 `node dist/main.js`，在 `admin` 执行 `pnpm dev`。把新增菜单和按钮加入测试租户的套餐，为业务角色授权，重新登录。

确认已授予 `warehouse:parcel:calculate`。用练习账号登录[本机接口文档](http://127.0.0.1:3000/docs)，给 `POST /admin/warehouse/parcel/calculate` 传 `{"quantity":3,"unitValue":125}`，应返回 `data.total = 375`。

## 3. 启动独立进程并重启主站 {#remote}

在新终端执行下列命令，保持进程运行。

```bash
pnpm jim service start warehouse-parcel blue
```

在另一终端核对目标，用刚返回的摘要替换 `DIGEST`。探测不通过会保留原配置。

```bash
pnpm jim service switch warehouse-parcel remote
pnpm jim service switch warehouse-parcel remote --apply DIGEST
```

**重启主站**，重新执行 `node dist/main.js`。应用在启动时读取部署配置。 再次试算，应仍返回 375，在平台管理 → 运行监控核对计算服务。

```bash
pnpm jim service status warehouse-parcel
```

对照操作前后独立进程的 PID、就绪状态和调用次数。local 状态只检查磁盘构建。要恢复单机，执行以下命令，重启主站并验证成功，再停独立进程。

```bash
pnpm jim service switch warehouse-parcel local
pnpm jim service switch warehouse-parcel local --apply DIGEST
```

## 已有计算逻辑怎么接入？ {#custom}

参考 `server/src/modules/code-rule/service/code-preview.service.ts`。在 Nest provider 上声明 `@JimService`，只给能安全重算的方法加 `@JimMethod`，定义输入、输出和探测样本。可直接用内置编码预览练习，执行 `pnpm jim service init code-preview code-rule/code-preview`，后续命令中的服务名换成 `code-preview`。验证预览不占用流水号。登记、鉴权、事务和有副作用的操作留在主站。

## 用开发 MCP 只读核对 {#agent}

> 用 read_guide 阅读 service，调用 inspect_services 检查 warehouse-parcel。若当前配置为本机，用 preview_service_change 和 action remote 预览。列出缺少的步骤，不执行、不显示密钥、不连线上服务。
