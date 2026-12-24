# 插件开发 · 从创建到签发

做一个能录入订单、按单号或备注搜索的插件。准备配套的 `server` 开发副本并装好依赖，在该目录运行下面的命令。只有签发人需要生成密钥。已有 `.jim` 包可以直接[去后台安装](./plugins)。

## 1. 创建履约订单 {#create}

```bash
pnpm build
pnpm jim plugin create fulfillment ./my-plugin
```

打开新建的 `my-plugin/plugin.json`。`fulfillment` 是插件 ID，`order` 是资源名，对应页面 `/plugin/fulfillment/order`。主站根据下面的声明创建业务表、菜单和基础增删改查页面。

```json
{
  "id": "fulfillment",
  "version": "1.0.0",
  "title": "履约订单",
  "resources": [{
    "key": "order",
    "title": "履约订单",
    "fields": [
      { "key": "orderNo", "title": "订单号", "type": "string", "required": true },
      { "key": "quantity", "title": "数量", "type": "integer", "required": true },
      { "key": "remark", "title": "备注", "type": "string", "required": false }
    ],
    "dashboard": { "title": "订单件数", "sum": "quantity" },
    "search": ["orderNo", "remark"]
  }]
}
```

- 插件 ID 和资源名用 2–20 位小写字母或数字，字母开头。版本写成 `1.0.0` 这样的三段数字，每段最多 8 位，不带前导零。
- 每个插件 1–12 个资源，每个资源 1–24 个字段。字段名用小写字母开头，后接字母或数字，最多 31 位。避开 `id`、`tenantId`、`version` 等系统字段。标题 1–40 个字符。
- 字段类型支持 `string`、`integer`、`boolean`。`required` 控制是否必填。`search` 最多选 6 个文本字段，允许空数组。

### 已在用代码生成器？ {#generator}

在 **开发工具 → 代码生成** 完成普通单表规格，最后一步点 **导出插件声明**，核对后点 **下载 plugin.json**。把下载的 `plugin.json` 放到新建的 `my-plugin` 目录，直接进入下一步。已用脚手架的读者可以跳过本节。

导出要求 `dev:codegen:save`。模块名和业务名对应插件 ID 和资源名，默认搜索前两个文本字段。仅转换普通文本、整数、布尔字段。表中数据、默认值、索引和原有授权不会迁移。审批、导入、计算服务、字段权限、字典、自动编码等需求请走[源码生成](../generator/codegen)。

## 2. 检查、构建和签名 {#sign}

签发人在受控的离线开发环境执行。首次签发时创建新目录，后续版本保留同一密钥。PowerShell 和 Bash 中的 `$HOME` 指当前用户主目录。

```bash
pnpm jim plugin keygen "$HOME/jim-keys"
```

`signing.pem` 是私钥，只留在离线签发环境。`verify.pem` 是给主站的公钥。核对插件声明和所有脚本后依次执行，任何一步报错就停止。目录及输出文件必须是新路径，不要用链接或尝试覆盖。

```bash
pnpm jim plugin check ./my-plugin/plugin.json
pnpm jim plugin build ./my-plugin/plugin.json ./orders-1.0.0.json
pnpm jim plugin sign ./orders-1.0.0.json "$HOME/jim-keys/signing.pem" ./orders-1.0.0.jim
```

`check` 校验结构和文件引用，`build` 合并脚本，均不执行脚本。`sign` 用私钥绝对路径签发 Ed25519 包。成功时输出 `signed: true`。仅交付 `orders-1.0.0.jim` 和已核对的 `verify.pem`。请按[主站信任配置](./plugins#trust)安装，录入测试订单 `QA-001`。

## 3. 改进搜索，发布第二版 {#upgrade}

在 `plugin.json` 把顶层 `version` 改成 `"1.1.0"`，把 `order` 资源下的 `search` 改成 `["orderNo"]`。保持插件 ID、资源名、字段不变。

```bash
pnpm jim plugin check ./my-plugin/plugin.json
pnpm jim plugin build ./my-plugin/plugin.json ./orders-1.1.0.json
pnpm jim plugin sign ./orders-1.1.0.json "$HOME/jim-keys/signing.pem" ./orders-1.1.0.jim
```

按[升级与回滚步骤](./plugins#upgrade)确认现在只能按单号搜索，回滚后备注搜索恢复，数量保留。这里的版本只属于练习插件。

## 可选 · 增加校验和自定义视图 {#scripts}

在单独练习版本中，将下面两项加到 `resources[0]` 内。脚本与 `plugin.json` 放同一目录，文件名以资源名开头。不要同时填写对应的 `validate` 或 `page` 内联脚本。

```json
{
  "validateFile": "order.validate.js",
  "pageFile": "order.page.js"
}
```

**`order.validate.js`** 只写一个表达式。新增和修改时，`data` 只含本次提交的业务字段。允许仅修改备注，拒绝非正数量。

```js
data.quantity === undefined || data.quantity > 0
```

规则在独立进程的 QuickJS WebAssembly 环境内求值，必须返回 `true`。不提供数据库、文件或网络接口。安装后用数量 0 和 1 分别验证拒绝和允许。

**`order.page.js`** 定义标准列表的展示方式。

```js
self.onmessage = ({ data }) => {
  self.postMessage({
    title: data.title,
    description: 'QA-001',
    columns: ['orderNo', 'quantity', 'remark']
  })
}
```

重新构建、签发、安装或升级，打开履约订单，点 **使用插件视图**。确认列表出现 `QA-001` 提示。受限 Worker 收到标题、字段和搜索元数据，只能返回标题、说明或列表列配置。它拿不到登录凭据、业务记录和宿主 DOM。脚本失败时保留标准页面。

下图是另一轮练习中设置了自定义标题和说明的插件视图。默认脚手架使用标准页面，不含图中的自定义标题。

![履约订单的自定义插件视图](/images/guides/plugin-order.png)

## 用 AI 先核对声明 {#agent}

[连接开发 MCP](../dev-mcp/connect)后，把第一步的公开 JSON 贴给 Agent。先去掉所有脚本和文件引用。

> 用 read_guide 读取 plugin 主题，再用 inspect_plugin 检查我给的 manifest。列出页面路径和五项权限。不要读本机文件，不签发、不上传、不安装。

应返回 `/plugin/fulfillment/order` 和 `plugin-fulfillment:order:page` 等权限。`signatureVerified` 和 `runtimeVerified` 均为 `false`，验签、授权和业务验证在后台完成。

## 给插件增加统计卡片 {#dashboard}

在第一步的 `my-plugin/plugin.json` 中，找到订单资源的 `fields`，在同一级加入 `"dashboard": { "title": "订单件数", "sum": "quantity" }`。只统计订单条数就去掉 `sum`，把标题改成「订单数」。每个资源可声明一张卡片，求和仅限已声明的整数列。主站负责绘制，首页不执行插件脚本。

按前文打包、签发、安装并启用。已安装的插件需提高版本号后升级。给业务租户授权订单页面，登录该租户。在空资源中新增一张数量为 3 的测试订单，回首页刷新，应显示 3。点击卡片进入订单页，把数量改成 5，刷新首页应显示 5。小图按最近 7 天的创建日期分组，使用记录当前值，不记录历史变动。

主站复用资源的 `page` 动作，东八区请求体为 `{ "dashboard": true, "offset": 480 }`。查询沿用租户、页面权限和行数据范围。求和字段被隐藏或脱敏时不返回卡片。停用或撤权后刷新首页验证。卡片声明不接受自定义 SQL、HTML 或脚本。
