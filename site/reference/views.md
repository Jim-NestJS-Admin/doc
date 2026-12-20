# 业务页面与源码

按功能查找 `admin/src/platform/navigation.ts` 注册的动态业务页。路径相对 `admin/src/views/`。实际入口由服务端菜单和角色决定。固定页面见[布局与路由](../frontend/frontend)，请求与权限见[接口速查](../reference/api)。

| 功能 | Vue 文件 | 操作指南 |
| --- | --- | --- |
| 供应商 | `purchasing/supplier/index.vue` | [初始化与供应商准入](../examples/starter) |
| 订单测试 | `order/test/index.vue` | [CRUD 与订单示例](../crud/crud) |
| 代码生成 | `dev/codegen.vue` | [代码生成](../generator/codegen) |
| 模块配置 | `system/page-config.vue` | [调整列表和表单](../components/page-settings) |
| 租户管理 | `platform/tenant.vue` | [租户、套餐与配额](../permission/tenant) |
| 套餐管理 | `platform/package.vue` | [租户、套餐与配额](../permission/tenant) |
| 组织管理 | `system/org.vue` | [组织、角色与字段权限](../permission/access) |
| 用户管理 | `system/user.vue` | [组织、角色与字段权限](../permission/access) |
| 角色管理 | `system/role.vue` | [组织、角色与字段权限](../permission/access) |
| 菜单管理 | `system/menu.vue` | [组织、角色与字段权限](../permission/access) |
| 字段管理 | `system/field.vue` | [组织、角色与字段权限](../permission/access) |
| 用户角色 | `system/user-role.vue` | [组织、角色与字段权限](../permission/access) |
| 直属上级 | `system/user-supervisor.vue` | [组织、角色与字段权限](../permission/access) |
| 会员列表 | `member/account.vue` | [会员、登录入口与设备](../member/members) |
| 登录设置 | `member/client.vue` | [会员、登录入口与设备](../member/members) |
| 表单定义 | `form/definition.vue` | [表单设计与提交记录](../form/forms) |
| 提交记录 | `form/submission.vue` | [表单设计与提交记录](../form/forms) |
| 流程管理 | `workflow/definition.vue` | [流程设计与审批工作台](../workflow/workflow) |
| 审批工作台 | `workflow/workbench.vue` | [流程设计与审批工作台](../workflow/workflow) |
| 我的消息 | `notify/message.vue` | [站内信与审批待办](../system/inbox) |
| 文件管理 | `file/asset.vue` | [文件、预览与存储](../system/files) |
| 存储设置 | `file/storage.vue` | [文件、预览与存储](../system/files) |
| 语言管理 | `cms/locale.vue` | [多站点、语言与菜单](../cms/sites) |
| 站点管理 | `cms/site.vue` | [多站点、语言与菜单](../cms/sites) |
| 栏目管理 | `cms/channel.vue` | [多站点、语言与菜单](../cms/sites) |
| 内容工作台 | `cms/content.vue` | [多站点、语言与菜单](../cms/sites) |
| 企业微信与第三方登录 | `integration/app.vue` | [企微、钉钉与飞书](../integration/integrations) |
| OAuth 应用 | `oauth/client.vue` | [OAuth、SSO 与授权](../oauth/oauth) |
| 授权记录 | `oauth/grant.vue` | [OAuth、SSO 与授权](../oauth/oauth) |
| 授权审计 | `oauth/event.vue` | [OAuth、SSO 与授权](../oauth/oauth) |
| MCP 设置 | `mcp/config.vue` | [MCP 工具与确认](../mcp/mcp) |
| 待确认操作 | `mcp/operation.vue` | [MCP 工具与确认](../mcp/mcp) |
| MCP 调用审计 | `mcp/event.vue` | [MCP 工具与确认](../mcp/mcp) |
| AI 配置 | `ai/config.vue` | [AI 草稿、模板与用量](../integration/ai) |
| 提示词模板 | `ai/template.vue` | [AI 草稿、模板与用量](../integration/ai) |
| AI 草稿与用量 | `ai/task.vue` | [AI 草稿、模板与用量](../integration/ai) |
| 异常账单核对 | `ai/reconciliation.vue` | [AI 草稿、模板与用量](../integration/ai) |
| 字典类型 | `system/dict-type.vue` | [字典管理与系统参数](../system/settings) |
| 字典项 | `system/dict-item.vue` | [字典管理与系统参数](../system/settings) |
| 系统参数 | `system/parameter.vue` | [字典管理与系统参数](../system/settings) |
| 编码规则 | `system/code-rule.vue` | [预览与绑定自动编号](../system/numbering) |
| 定时任务 | `task/plan.vue` | [定时任务与队列](../system/tasks) |
| 执行记录 | `task/run.vue` | [定时任务与队列](../system/tasks) |
| 编排监控 | `task/composition.vue` | [定时任务与队列](../system/tasks) |
| 队列监控 | `task/queue.vue` | [定时任务与队列](../system/tasks) |
| 运行监控 | `platform/monitor.vue` | [环境配置与健康检查](../deployment/runtime) |
| 实时通信 | `platform/realtime.vue` | [WebSocket 实时通信](../integration/realtime) |
| 登录日志 | `system/login-log.vue` | [日志与故障定位](../system/audit) |
| 操作日志 | `system/operation-log.vue` | [日志与故障定位](../system/audit) |
