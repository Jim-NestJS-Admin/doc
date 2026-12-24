# AI 开发入门

[登录本地后台](../guide/start)后，让 Agent 给你一份**设备台账开发计划**。使用已有的 Codex 或 Claude Code，Jim 无需配置模型密钥。模型用量仍由客户端计费。已连上 `jim-dev`？[直接复制需求](#first-device)。

<!-- #region setup -->
## 1. 把 Skills 装到 Agent

在独立练习项目的 **`server` 目录**打开终端，以下步骤都留在这里。先列出[可用 Skills](https://github.com/Jim-NestJS-Admin/skills)。

```bash
npx skills@1.11.0 add Jim-NestJS-Admin/skills --list
```

选自己的客户端，只执行对应页签。Codex 已有后端自带的 `.agents/skills/jim-crud/SKILL.md`，只补装两项。若副本缺少它，给 `--skill` 列表加上 `jim-crud`。按[安装工具](https://github.com/vercel-labs/skills)提示核对目标目录，已有同名项时跳过，保留本地修改。

::: code-group
```bash [Codex]
npx skills@1.11.0 add Jim-NestJS-Admin/skills --skill jim-project jim-permission --agent codex --copy
```

```bash [Claude Code]
npx skills@1.11.0 add Jim-NestJS-Admin/skills --skill jim-project jim-crud jim-permission --agent claude-code --copy
```
:::

## 2. 配置并启动开发 MCP

先停掉这个练习项目的开发服务，避免构建时文件被占用。执行以下命令，确认 `order` 为 `["cms", "member"]`。最后一行打印后端绝对路径。

```bash
pnpm build
node dist/scripts/jim.js modules member
node -p "process.cwd().split(require('node:path').sep).join('/')"
```

- **[Codex](https://developers.openai.com/codex/mcp/)**　用 Codex 打开可信的 `server` 项目。把下方 TOML 合并到 `server/.codex/config.toml`，没有文件就新建。将 `cwd` 换成刚打印的路径。保存后用 `codex mcp list` 查看配置。
- **[Claude Code](https://code.claude.com/docs/en/mcp)**　在 `server` 执行对应页签的两行命令。以后从同一目录打开 Claude Code。

::: code-group
```toml [Codex]
[mcp_servers.jim-dev]
command = "node"
args = ["dist/scripts/codegen-mcp.js", "--offline"]
cwd = "D:/work/jim/server"
```

```bash [Claude Code]
claude mcp add --transport stdio --scope local jim-dev -- node dist/scripts/codegen-mcp.js --offline
claude mcp list
```
:::

如果已有 `jim-dev`，先核对原配置，避免重复添加。**在同一目录重新打开客户端**，在 `/mcp` 中检查 `jim-dev`。客户端会通过 stdio 启动 Node 进程，无需另开终端运行脚本，也没有网页端口。

## 3. 测试连接

在新会话中发送以下指令。

```text
列出 jim-project、jim-crud、jim-permission 各自的 SKILL.md 来源路径。
只用 jim-dev 调用 module_dependencies，参数为 {"modules":["member"]}。
显示实际调用结果中的 order，工具不可用就停止，不写文件。
```

核对三份路径和工具调用记录。看到 `cms → member` 与终端一致就能继续。只看到工具名称还不能证明调用成功。
<!-- #endregion setup -->

::: details 没找到工具或技能？
核对客户端打开的目录、Node 和 `server/dist/scripts/codegen-mcp.js`。检查客户端是否加载了项目配置，确认同名 Skill 只加载一份。首次练习保留 `--offline`，此时没有 `preview_spec` 和 `write_spec`。
:::

<span id="给-agent-的第一条指令"></span>

## 4. 复制第一个需求 {#first-device}

<!-- #region prompt -->
复制整个代码块发给 Agent。此次只规划，不连接数据库。

```text
用 jim-project、jim-crud、jim-permission 规划设备台账。
设备编号在租户内唯一，名称必填，默认启用，支持回收站和恢复。
请把下方 JSON 对象作为 spec，调用 jim-dev 的 inspect_module。
报告校验结果、组件路径、权限前缀和待生成文件。
不要读取密钥、连接数据库、写文件或授权。无法调用工具就停止。

{
  "version": 1, "template": "single",
  "moduleName": "asset", "businessName": "device",
  "title": "设备台账", "tableName": "asset_device",
  "permissionPrefix": "asset:device",
  "options": {"scopeEnabled": true, "deleteMode": "soft", "exportEnabled": false},
  "fields": [
    {"property": "deviceNo", "column": "device_no", "label": "设备编号", "type": "string", "length": 40, "unique": true},
    {"property": "deviceName", "column": "device_name", "label": "设备名称", "type": "string", "length": 100},
    {"property": "enabled", "column": "enabled", "label": "启用", "type": "boolean", "defaultValue": true}
  ]
}
```

**成功标志**　`inspect_module` 返回 `valid: true`、组件 `asset/device`，权限列表包含 `asset:device:page`，`files` 列出待生成的文件。此时还没有创建页面，文件冲突需要在生成前预览。
<!-- #endregion prompt -->

## 接下来能做什么

| 目标 | 用哪个入口 | 先做什么 |
| --- | --- | --- |
| 查指南、设计模块 | [开发 MCP](../dev-mcp/connect) · 本地 stdio | 保留 `--offline`，调用 `search_guide`、`read_guide`、`inspect_module` |
| 生成设备页面 | [AI 实战](../quick/assistant#preview) · 本地 stdio | 启用练习库生成器，去掉 `--offline` 后重连，先预览再确认写入 |
| 查询已授权数据 | [业务 MCP](../mcp/mcp) · Streamable HTTP | 连接后端 `/mcp`，完成 OAuth 授权，先用 `list_resources` 查看可用资源 |

业务 MCP 随后端启动，可用工具受租户、角色和应用授权限制。写代码无需开通它。也可以[手动开发](../quick/manual)、[用生成器](../quick/generate)或[在终端用 CLI 复核](../cli/commands)。

<span id="compare"></span>

## 开发一个客户管理页面要用多少 Token？

目前还没有同条件下完成整个功能的对照数据。你可以用下面这条需求比较自己的常规 AI 开发流程和 Jim。

> 新增客户档案，包含编号、名称、电话和状态。支持增删改查、分页和名称搜索。编号在租户内唯一。普通用户只能看到脱敏电话，管理员可以导出。提供中英文界面、数据库迁移和权限测试。

从登录、租户和角色都已可用的空业务项目开始，用同一个模型和相同预算，每次开新会话。比较四种做法。

| 方式 | 可用工具 | 能回答的问题 |
| --- | --- | --- |
| 常规 AI 开发 | NestJS、Vue 3、通用 AI 编程工具和常用组件 | 在现有技术栈上完成这项需求要多少 Token？ |
| Jim 基础 | Jim 框架、文档、生成器和 CLI | 复用底座后用量有何变化？ |
| Jim + Skills | 基础工程加项目 Skills | 项目规范本身如何影响用量？ |
| Jim 完整 | 再启用开发 MCP | 工具调用如何影响用量？ |

查看[四组实验与分析工具](./usage#experiment)。

在隔离环境中用两种角色实际操作，验证跨租户隔离、电话脱敏和导出权限。用客户端用量记录统计从首次提问到验收交付的输入和输出，包含工具上下文、失败重试及修复。缓存和推理用量若已计入总数，勿重复相加。

比较时同时看**成功任务的 Token 中位数、通过率和每次成功交付消耗**。最后一项用全部尝试的总 Token 除以独立成功次数，能看出返工的影响。以下示例只测一次资料查询，不能据此推算整个功能的用量或费用。

## 按需读取指南，减少输入 token

如果只想知道设备巡检单是否必须填单价，可以直接问 Agent：

> 只读本地指南的 approval 章节，判断不计金额的巡检明细需要哪些字段。用两句话回答并标明依据。资料不足时说明还缺什么，不要写文件或连接数据库。

在已构建的本地开发项目中，进入 `server/` 运行以下命令。已连接开发 MCP 时，直接调用 `read_guide` 并传入 `{"topic":"approval","language":"zh"}` 即可，两种方式选一种。

```bash
node dist/scripts/jim.js read approval --lang zh
```

本例的 `text` 已说明非金额明细选取 1–20 个公开、必填且不重复的字段，省略 `quantity` 和 `unitPrice`。如果不知道主题，先用 `pnpm jim docs 审批` 或 `search_guide` 查摘要。长章节按需把返回的 `next` 传给 `--offset` 或 MCP 的 `offset`，直到证据充分或 `next` 为 `null`。

### 这一步能省多少

2026-12-21 用 [tiktoken](https://developers.openai.com/cookbook/examples/how_to_count_tokens_with_tiktoken) 0.14.0 和 `o200k_base` 计数，换行统一为 LF。比较 server 中的完整指南和上面命令返回的完整 JSON，保留审批章节全部正文。版本为返回的 `version` 前八位。

| 资料 | 完整指南 | 按需读取 | 减少的输入 Token |
| --- | ---: | ---: | ---: |
| 中文 `dd06365e` | 3,529 | 456 | 3,073（87.1%） |
| 英文 `d9b3cb5b` | 2,874 | 374 | 2,500（87.0%） |

### 怎么估算本次任务的资料用量

假设三个独立会话各需要一次相同的中文审批资料，完整读取需 10,587 个输入 Token，按需读取约 1,368 个，相差 9,219 个。若上下文已保留该章节，就无需重复调用。这个例子只估算查询输入，不含代码、工具定义、修复和测试。

客户档案的规划阶段也可只加载 `jim-project`、`jim-crud` 和 `jim-permission`。本次逐文件计数，三份 SKILL.md 共 6,505 个 Token，全部 13 份共 25,253 个。客户端可能只加载元数据，后续验收还需其他资料。请按请求记录实际用量，已含在输入中的[缓存 Token](https://developers.openai.com/api/docs/guides/prompt-caching) 不能重复相加。

这里只比较交给模型的两段材料。整次会话还包括提示词、工具调用、历史消息和回答。用客户端的用量记录核对实际消耗。排查权限或准备写入时，仍要核对相关源码、授权和测试结果。

## 验证结果

以只读和管理员角色分别复测列表、详情、导出与 MCP。被隐藏的字段不能被排序或统计间接读出。开发 MCP 处理源码，运行期授权查询走[业务 MCP](../mcp/mcp)。
