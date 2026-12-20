# 技术栈与运行依赖

**在本机跑通一次后台登录，需要两个项目、两个基础服务。** 启动 `admin` 和 `server`，让后端连上 MySQL 和 Redis。用仓库提供的 Docker Compose 就能启动这两个服务。文档站、云存储、短信、企业应用和大模型都可以先跳过。

[直接跟着启动](../guide/start) · [已有环境升级](../deployment/runtime) · [按任务查教程](../reference/modules)

两个仓库分别维护锁文件。当前前端使用 Vite 7.3.8，后端测试工具使用 Vite 8.3.7，已包含 [Vite 开发服务器安全公告](https://github.com/advisories/GHSA-p4f5-76q4-ffq7) 对应的修复。在两个目录分别运行 `pnpm install --frozen-lockfile` 和 `pnpm audit`，同时检查开发与生产依赖。

## 先看一次登录经过哪里

1. 打开 `http://127.0.0.1:8851`，浏览器从 `admin` 加载登录页。Vite 把 `/admin` 下的验证码、登录等请求转发到 `server` 的 `3000` 端口。
2. NestJS 通过 TypeORM 读取 MySQL 中的租户、账号和权限。Redis 保存登录会话等临时状态，任务队列也使用它。即使不跑定时任务，也要启动 Redis。
3. 登录后点右上角头像，打开 **个人中心**，核对账号并刷新。仍能看到自己的资料，说明前端已经能带着登录状态访问后端。

[![在个人中心核对当前登录账号](/images/guides/login-zh.png)](/images/guides/login-zh.png)

## 需要准备什么

| 项目 | 推荐的本机环境 | 怎么确认 |
| --- | --- | --- |
| 下载与安装 | Git、Node.js 22.13+（22 系列）、pnpm 10.28.0 | `git --version`、`node -v`、`pnpm -v`。两个应用仓库各自安装依赖 |
| 数据库 | MySQL 8.4，端口 `3306` | 先建本机开发库，再用迁移建表。业务记录、权限和流程保存在这里 |
| 会话与队列 | Redis 7.4，端口 `6379` | 本机 Compose 要求设置密码。后端健康检查应显示 `redis` 正常 |
| 接口服务 | `server`，端口 `3000` | `GET /health` 检查依赖。开发环境默认在 `/docs` 查看 Swagger |
| 管理端 | `admin`，端口 `8851` | 打开登录页，确认能加载验证码 |

MySQL 和 Redis 的版本取自 [本机 Compose 文件](https://github.com/Jim-NestJS-Admin/server/blob/main/deploy/docker-compose.yml)。使用 Compose 时只需安装带 Compose 的 Docker，它会创建数据库和 Redis 容器。已有独立的本机服务也能复用，先准备空库、可迁移的数据库用户和独立的 Redis 环境，跳过启动容器的命令。不要把初始化脚本指向共享库。

## 配置分别放在哪里

| 位置 | 第一次运行时要核对 |
| --- | --- |
| `server/.env` | 复制 [后端模板](https://github.com/Jim-NestJS-Admin/server/blob/main/.env.example)。改库名、连接凭据、JWT 签名密钥、后台来源和初始化账号。Compose 也读这份文件 |
| `admin/.env.local` | 参考 [前端模板](https://github.com/Jim-NestJS-Admin/admin/blob/main/.env.example)。填写后端代理目标，按需调整前端端口。`VITE_` 开头的值可能进入浏览器，只放公开配置 |
| 登录后的后台 | 系统参数、字典、角色、租户套餐和模块开关由管理员维护。新菜单看不到时先查[授权范围](../permission/access) |

**最容易填反的两个地址**　后端 `AUTH_ADMIN_ORIGINS` 填浏览器访问的前端地址。前端 `VITE_ADMIN_PROXY_TARGET` 填接口服务地址。比如将前端改到 `8852`，后端允许来源也改为 `http://127.0.0.1:8852`，代理目标仍是 `http://127.0.0.1:3000`。改完重启相应进程。具体键值和首次启动命令见[本地启动](../guide/start)。

在终端直接检查后端，绕开前端代理。

```bash
curl -i http://127.0.0.1:3000/health
```

应返回 HTTP 200、`status` 为 `ok`，`checks` 里的 `database` 和 `redis` 均为 `ok`。若返回 503，先看失败项的主机、端口和密码。若检查正常但登录页没有验证码，先查前端代理和浏览器实际访问的地址。

## 已经集成哪些开发工具

| 要做的事 | 已集成 | 从哪里开始 |
| --- | --- | --- |
| 新增业务接口 | NestJS 12、TypeScript、TypeORM、Swagger / OpenAPI | 在 `server/src/modules` 找相近模块，跟着[请求与权限](../architecture/architecture)和[接口契约](../backend/contracts)接入 |
| 新增管理页面 | Vue 3、Vite 7、Pure Admin、Element Plus、Pinia、Axios | 从 `admin/src/views` 的示例和[第一次改代码](../guide/first-change)开始，复用[CRUD](../crud/crud) |
| 做表单和审批 | PlusProComponents、FormCreate、内置审批流程 | [普通编辑表单](../crud/crud)用字段配置，[动态表单](../form/forms)用设计器，跨部门填报看[多表单审批](../examples/node-forms) |
| 控制访问与排错 | JWT、nestjs-cls 请求上下文、Pino 日志、租户与字段权限 | 先查[数据权限](../permission/access)，再对照[审计记录](../system/audit) |
| 处理后台任务 | NestJS Schedule、BullMQ、Redis、WebSocket | 在[任务中心](../system/tasks)查看执行记录，[实时通信](../integration/realtime)单独开启 |
| 提供网站和 App 服务 | 多站点多语言 CMS、独立会员与设备会话 | 用[站点和内容模型](../cms/sites)管理数据，网站 UI 自行开发，登录接[会员](../member/members) |
| 开放给外部应用或 AI 助手 | oidc-provider、MCP TypeScript SDK | 先配置[应用授权](../oauth/oauth)，再按[MCP 开发指南](../mcp/mcp-development)开放资源 |

## 哪些功能用到时再配

| 功能 | 还需要什么 |
| --- | --- |
| [文件存储](../system/files) | 本地存储要有可写目录。切换 COS、OSS 或 S3 时准备私有桶、访问凭据与 `INTEGRATION_MASTER_KEY` |
| [企业微信、钉钉、飞书](../integration/integrations) | 开通对应的企业应用，准备回调地址和 `INTEGRATION_MASTER_KEY`，再进后台配置租户的登录方式 |
| [站内 AI](../integration/ai) | 准备 `AI_MASTER_KEY`。接入 Anthropic 时核对 `AI_ANTHROPIC_API_KEY` 和 `AI_DEFAULT_MODEL`。首次登录无需调用模型 |
| [OAuth](../oauth/oauth) 与 [MCP](../mcp/mcp) | 默认关闭。启用 OAuth 需要 `OAUTH_ENABLED`、`OAUTH_ISSUER`、`OAUTH_JWKS`、`OAUTH_COOKIE_KEYS`、`OAUTH_MASTER_KEY` 和后台来源。MCP 依赖 OAuth，另查 `MCP_ENABLED`、`MCP_ALLOWED_ORIGINS`、租户开关和角色准入。外部助手访问 MCP 无需启用站内 AI |

`AI_MASTER_KEY`、`INTEGRATION_MASTER_KEY` 和 `OAUTH_MASTER_KEY` 各自使用独立的 64 位十六进制随机串。只在接入对应功能时准备。

要确认当前分支对配置的具体要求，可查[启动校验](https://github.com/Jim-NestJS-Admin/server/blob/main/src/core/config/env.validation.ts)和[Vite 代理](https://github.com/Jim-NestJS-Admin/admin/blob/main/vite.config.ts)。准备好了就按[本地启动的五个步骤](../guide/start)操作。
