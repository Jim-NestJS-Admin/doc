# Skills 开发手册

用 `jim-crud` 和 `pnpm jim read plugin --lang zh` 查看[插件开发步骤](../modules/plugin-development#agent)。`inspect_plugin` 只接收公开声明，不提供脚本、包或密钥。

用 `jim-crud` 和 `pnpm jim read module --lang zh` [生成可独立部署的订单模块](../modules/order-service)。

从 [Skills 仓库](https://github.com/Jim-NestJS-Admin/skills) 的 `skills/<name>/SKILL.md` 读取当前版本的步骤和参考文件。先按任务选入口，避免把全部规范堆进一次请求。

要把业务计算拆成微服务，在构建后的 `server` 运行 `pnpm jim read service --lang zh`。用 `jim-crud` 的[包裹示例](../modules/service)练习独立部署和恢复单机。

## 安装到自己的 Agent {#install}

打开同时包含 `server` 和 `admin` 的练习目录，准备好 Node 与 Git。先列出技能，再为[设备管理教程](../quick/assistant)安装三项。

```bash
npx skills@1.11.0 add Jim-NestJS-Admin/skills --list
npx skills@1.11.0 add Jim-NestJS-Admin/skills --skill jim-project jim-crud jim-permission --agent codex --copy
```

按实际客户端**只选一种**。Claude Code 将 `codex` 替换为 `claude-code`，使用 [Skills CLI](https://github.com/vercel-labs/skills) 支持的 Cursor 版本时替换为 `cursor`。要固定版本，可将仓库名替换为与后端同标签的 Skills 本地目录。确认安装前核对目标目录。若客户端已发现后端自带的 `jim-crud`，只保留一个匹配版本，安装命令仅列缺少的技能。

从同一目录重新打开 Agent 会话，输入「请列出 jim-project、jim-crud、jim-permission 的来源路径，读各自 SKILL.md，告诉我新增设备页面有哪些检查项，不修改文件」。将三个路径与安装结果核对。找不到时检查项目根目录、客户端作用域和重复副本。复制安装后，升级需要重新安装。

接下来[连接 jim-dev](../dev-mcp/connect)。安装技能不会自动启动 MCP、创建数据库或授予写入权限。

## 按需求选择技能

| 要做什么 | 先读 |
| --- | --- |
| 新项目与交付 | jim-project · jim-testing |
| 接口与页面 | jim-backend · jim-frontend · jim-crud |
| 授权与审查 | jim-permission · jim-security · jim-code-review |
| 单据和流程 | jim-approval · jim-workflow |
| 建站与多端 | jim-cms · jim-member |
| AI 接入 | jim-mcp |

## 一次交付前检查

让 Agent 读取 jim-project 和 jim-testing，报告当前模块、待执行迁移和验证缺口，再对照下列本地命令。

```bash
pnpm jim doctor
pnpm jim runtime
pnpm jim deployment
```

最后一项仅检查 Docker 文件和证书。没有启动过镜像时，保留 `runtimeVerified: false`。参阅[单机部署](../deployment/docker)。
