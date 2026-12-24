# 用 MCP 完成第一次业务查询

MCP（Model Context Protocol）让外部 Agent 调用后台提供的工具。这里用一个只读任务跑通整个过程：**查看当前用户有权读取的前 5 条系统参数**。你会知道如何找资源、确认可用字段、读取结果，以及去哪里核对这次调用。

::: tip 先选对入口
查询租户的业务数据，连接服务端的 `/mcp`。如果你想让编辑器在本机预览或生成模块代码，使用[本地代码生成工具](../generator/codegen)。两个入口各有自己的工具列表。
:::

## 1. 准备只读连接

在隔离的测试租户中使用无敏感值的测试参数。先在后台 **系统配置 → 系统参数** 查看当前账号能读到的记录，记下一个测试键名，稍后用来比对。

| 在哪里配置 | 需要满足的条件 |
| --- | --- |
| [服务端环境](../deployment/runtime) | 已配置 OAuth 的签发地址和密钥，`OAUTH_ENABLED`、`MCP_ENABLED` 均为 `true`。浏览器客户端还需核对允许的来源 |
| 业务租户 → MCP → MCP 设置 | 启用当前租户访问，未关闭 `system` 或 `system.parameter`。平台身份不能代替业务租户 |
| [角色权限](../permission/access) | 当前组织下有 `mcp:use` 和 `system:parameter:page` |
| [OAuth 应用](../oauth/oauth) | 登记客户端实际的回调地址，允许并授予 `system:read`。这是系统模块的读取范围，具体可读资源还受角色约束 |

在 MCP 客户端中选择 Streamable HTTP，使用后端公布的 `resource` 地址，完成 OAuth 登录和授权。比如签发地址为 `https://api.example.com/oauth` 时，连接地址为 `https://api.example.com/mcp`。用你自己的后端域名替换示例域名。

```bash
curl -sS https://api.example.com/.well-known/oauth-protected-resource/mcp
```

核对响应中的 `resource` 和 `authorization_servers`。这一步只检查服务发现。调用工具需要面向该资源的 OAuth 访问令牌，后台登录令牌不能直接使用。

管理员在 **MCP → MCP 设置 → 访问与确认** 核对开关。图中开关关闭，客户端暂时无法连接。没有变更授权时停在这一步。

[![租户 MCP 开关与权限设置](/images/guides/mcp-zh.png)](/images/guides/mcp-zh.png)

### 启动与连接自检

1. 环境配置变更后重启 Jim 后端，业务 MCP 随后端在 `/mcp` 提供服务，无需启动本地生成器。
2. 选支持 Streamable HTTP 和已登记 OAuth 授权流程的客户端，新增远程服务 `jim-business`。URL 填发现结果的 `resource`，使用分配的客户端 ID，请求 `system:read`，核对完整回调地址。若客户端强制动态注册，先核实签发端支持情况。
3. 使用测试用户完成授权。调用 `tools/list`，应能看到 `list_resources`。再按下面步骤核对实际资源、可用动作和审计记录。撤销授权后，旧授权应被拒。

## 2. 看看当前身份能做什么

可以先对 Agent 说「仅查询系统参数第一页，最多五条，只告诉我可见的键名，不要输出值或修改数据」。

调试时，下面三段 JSON 对应已初始化连接里的 `tools/call` 的 **params**。如果工具面板已选好工具名，只填 `arguments` 的内容。

**发现资源**。返回的 `resources` 应包含 `system.parameter`。这是名为 `list_resources` 的工具。协议的 `resources/list` 可以为空。

```json
{
  "name": "list_resources",
  "arguments": {}
}
```

**检查结构**。在 `actions` 里找到 `page`，核对 `permission` 和 `inputSchema`。`fields` 来自可访问的页面结构，隐藏字段会被过滤。客户端也能通过 `resources/read` 读取 `jim-admin://schema/system.parameter`。

```json
{
  "name": "describe_resource",
  "arguments": {
    "resource": "system.parameter"
  }
}
```

## 3. 读取第一页

```json
{
  "name": "query",
  "arguments": {
    "resource": "system.parameter",
    "input": {
      "page": 1,
      "size": 5
    }
  }
}
```

工具成功时，`result.content[0].text` 是 JSON 字符串。将 JSON-RPC 响应中的 `result` 传给下面的函数。如果使用 SDK 已拿到工具结果，直接传入即可。

```ts
type ToolResult = {
  isError?: boolean
  content: { type: string, text?: string }[]
}

function readPage(result: ToolResult): unknown[] {
  const text = result.content[0]?.text
  if (result.isError || !text) throw new Error(text || 'MCP query failed')
  const page = JSON.parse(text)
  if (!Array.isArray(page?.list)) throw new Error('Expected a CRUD page')
  return page.list
}
```

`list` 为空表示本次查询没有匹配记录。对照同一租户、组织和账号的后台列表，检查可见键名，最后在 **MCP → MCP 调用审计** 按时间查找 `system.parameter` 的 `page` 调用。

## 遇到问题

| 现象 | 先检查 |
| --- | --- |
| 发现地址返回 404 | 后端地址、代理路径与 `MCP_ENABLED` |
| 连接返回 401 | OAuth 令牌是否面向当前 `/mcp` 地址，授权是否已撤销 |
| 看得到 `query` 却找不到系统参数 | 核对业务租户、禁用清单、角色权限和实际授予的 scope。工具列表只说明服务提供哪些工具 |
| `isError` 为真 | 先查看返回文本和审计记录，再对照 `inputSchema` 检查参数。不要当作空列表处理 |

## 写入需要人工确认时

真人发起的高风险动作会进入 **MCP → 待确认操作**。核对应用、身份、目标和参数后再决定是否执行。客户端的确认链接只引导用户进入后台。拿到 `operationId` 后可用 `operation_status` 查进度。服务账号的免确认授权只影响指定应用、组织和权限码的确认步骤，不能扩大业务权限。

下一步：[把自己的 CRUD 接入 MCP](../mcp/mcp-development) · [查看 MCP 管理接口](../reference/api#mcp)

## 开发示例

管理员可以分开核对服务端是否部署和当前租户是否启用。两个值都为真才继续检查角色和应用授权。

在已登录的管理端项目里使用。导入放在文件顶部，调用放在异步函数或 Vue 的 `<script setup>` 中。

```ts
import { api } from '@/api/client'

const { data } = await api.mcpConfiguration({})
console.log(data.deployed, data.enabled)
```
