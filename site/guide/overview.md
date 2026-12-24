# Jim NestJS Admin 是什么？

打开[平台管理 → 插件管理](../modules/plugins)，上传签名的 `.jim` 包安装履约订单。配置套餐和角色后即可使用。也可以[开发自己的插件](../modules/plugin-development)，或在同一项目中使用单体和微服务。

[按需创建](../cli/create) · [业务模块](../modules/lifecycle) · [独立部署微服务](../modules/order-service) · [AI 开发](../ai-development/intro) · [授权业务操作](../mcp/mcp) · [部署](../deployment/docker)

Jim NestJS Admin 是一套给开发团队用的多租户后台框架。后端用 NestJS、TypeORM 和 MySQL，管理端用 Vue 3、Element Plus 和 Pure Admin。你可以用它做面向多家企业的 SaaS、内部业务系统，或给网站和 App 提供后台服务。

准备开发，先看[集成组件、运行依赖和配置文件](../guide/stack)。第一次来可以先[试着配置一个下拉框](../system/settings)。准备选型，可以[对照五个真实需求](../guide/why)。已经启动项目，可以[跟着改一处代码](../guide/first-change)。

假设你在做一个采购系统。你负责定义采购什么、谁能批、哪些情况不能提交。框架提供账号与组织、列表和表单、审批待办、访问控制和操作记录。下面是用现有组件搭出的采购会审流程。

[![采购部发起，财务与仓库并行填表，最后复核](/images/workflow/flow-zh.png)](../examples/node-forms)

## 从一个业务需求看分工

| 需求 | 框架已经有 | 你来决定 |
| --- | --- | --- |
| 供应商各自管理数据 | [租户与套餐](../permission/tenant)、[组织、数据范围和字段权限](../permission/access) | 哪些企业是独立租户，谁能看单价 |
| 采购员录入和查询 | [CRUD](../crud/crud)、[代码生成](../generator/codegen)、[类型化接口](../backend/contracts) | 业务字段、唯一约束和校验规则 |
| 财务与仓库同时办理 | [多表单审批](../examples/node-forms)、[消息中心](../system/inbox) | 每个节点由谁填、填什么、谁能看答案 |
| 让 Agent 查数据 | [MCP 工具](../mcp/mcp)、[OAuth 授权](../oauth/oauth)、操作确认与审计 | 允许哪个应用、以谁的身份、查哪些数据 |

只想收集采购申请，可以先用[动态表单](../form/forms)。已有独立业务记录，需要审核特定版本时，看 [CMS 单据审批](../cms/approval) 如何绑定现有单据。采购示例演示信息流，付款和库存过账仍由你的业务代码处理。

## 为什么把 MCP 放进后台？

例如用户问 Agent「我能查看哪些系统参数？」客户端可以先发现资源，再用 `query` 调用已有的分页逻辑。租户关闭的资源、角色没有的权限、应用未获得的范围都会影响结果。开发者可以从一次查询跟到原控制器，核对返回字段和后台页面。

- **外部 Agent 要使用系统功能** → [用 MCP 查询系统参数](../mcp/mcp)，再[接入自己的资源](../mcp/mcp-development)。
- **让 Agent 开发业务模块** → [安装 Skills 并连接开发 MCP](../ai-development/intro)。模型由 Agent 调用，Jim 无需配置模型密钥。

## 网站、App 和外部系统怎么接？ {#channels}

| 面向谁 | 使用什么 | 示例 |
| --- | --- | --- |
| 网站编辑与访客 | [多站点 CMS](../cms/sites) 和 [Nuxt 内容分发](../cms/cms) | 后台维护两种语言的 FAQ，Nuxt 自己决定如何展示 |
| 会员 | [独立会员体系](../member/members) | 管理网站与 App 的会话，单独下线一台设备 |
| 企业员工 | [企业微信、钉钉、飞书](../integration/integrations) 和 [SSO](../oauth/oauth) | 绑定企业身份，让另一个系统复用登录 |
| 运营与运维 | [文件存储](../system/files)、[定时任务](../system/tasks)、[WebSocket](../integration/realtime)、[日志](../system/audit) | 设置文件存储，查看任务执行记录，排查实时通知 |

## 第一次读代码

1. [本地启动](../guide/start) 后打开订单测试页。从 `admin/src/views/order/test/index.vue` 找到页面调用，在[接口速查](../reference/api#crud)查对应路径和权限码。
2. 打开 `server/src/modules/order`，对照[订单示例](../crud/crud)看实体、查询条件和控制器。需要了解一条请求如何得到当前组织和权限，读[请求与权限](../architecture/architecture)。
3. 选一条路线继续。[开发一个模块](../generator/codegen) · [配置采购会审](../examples/node-forms) · [接入 MCP](../mcp/mcp) · [浏览全部功能](../reference/modules)
