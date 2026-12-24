// 原页面键、标题与 OpenAPI 前缀。公开导航按 data/manual.mjs 的分区维护。
export const groups = [
  ['认识项目', 'Introduction', [
    ['connect', '连接 MCP 开发', 'Connect your MCP client'],
    ['overview', '项目介绍与能力', 'Project overview'],
    ['stack', '技术栈与运行依赖', 'Tech stack and prerequisites'],
    ['why', '选型与五个应用场景', 'When to choose Jim'],
    ['start', '本地启动', 'Local setup'],
    ['first-change', '第一次改代码', 'Your first code change']
  ]],
  ['系统配置操作指南', 'System settings', [
    ['settings', '字典管理与系统参数', 'Dictionaries and parameters', 'admin/system/dict-type admin/system/dict-item admin/system/parameter'],
    ['numbering', '预览与绑定自动编号', 'Preview and bind numbers', 'admin/system/code-rule admin/system/code-sequence'],
    ['page-settings', '调整列表和表单', 'List and form layouts', 'admin/system/page-config']
  ]],
  ['上手与开发', 'Development', [
    ['architecture', '请求与权限', 'Request lifecycle'],
    ['frontend', '布局、路由与多语言', 'Layout, routes and locales'],
    ['views', '业务页面与源码', 'Page source index'],
    ['crud', 'CRUD 与订单示例', 'CRUD and sample orders', 'admin/order'],
    ['starter', '初始化与供应商准入', 'Project setup and supplier onboarding', 'admin/purchasing'],
    ['codegen', '代码生成', 'Code generation', 'admin/dev'],
    ['contracts', '同步接口', 'Sync the API']
  ]],
  ['账号与组织', 'Identity and access', [
    ['login', '登录与个人中心', 'Sign-in and profile', 'admin/auth admin/session'],
    ['tenant', '租户、套餐与配额', 'Tenants and plans', 'admin/platform/tenant admin/platform/package'],
    ['access', '组织、角色与字段权限', 'Organizations and roles', 'admin/system/user admin/system/user-role admin/system/user-supervisor admin/system/role admin/system/menu admin/system/field admin/system/field-perm admin/system/role-field admin/system/permission admin/system/org'],
    ['members', '会员、登录入口与设备', 'Members and devices', 'admin/member web/member app/member']
  ]],
  ['业务与协作', 'Business workflows', [
    ['forms', '表单设计与提交记录', 'Forms and submissions', 'admin/form'],
    ['workflow', '流程设计与审批工作台', 'Workflows and approvals', 'admin/workflow'],
    ['node-forms', '实战：采购多表单审批', 'Tutorial: multi-form approvals'],
    ['inbox', '站内信与审批待办', 'Inbox and pending tasks', 'admin/notify'],
    ['files', '文件、预览与存储', 'Files and storage', 'admin/file'],
    ['sites', '多站点、语言与菜单', 'Sites, languages and menus', 'admin/cms'],
    ['cms', 'Nuxt 内容分发', 'Nuxt delivery'],
    ['approval', 'CMS 单据审批', 'CMS document review']
  ]],
  ['应用与集成', 'Integrations', [
    ['integrations', '企微、钉钉与飞书', 'WeCom, DingTalk and Feishu', 'admin/social admin/integration'],
    ['oauth', 'OAuth、SSO 与授权', 'OAuth, SSO and grants', 'admin/oauth'],
    ['mcp', 'MCP 工具与确认', 'MCP tools and approvals', 'admin/mcp'],
    ['mcp-development', '接入业务资源', 'Expose a resource to MCP']
  ]],
  ['运维与排错', 'Operations', [
    ['tasks', '定时任务与队列', 'Schedules and queues', 'admin/task'],
    ['realtime', 'WebSocket 实时通信', 'WebSocket updates', 'admin/realtime admin/platform/realtime'],
    ['audit', '日志与故障定位', 'Logs and diagnostics', 'admin/system/login-log admin/system/operation-log'],
    ['plugins', '插件管理', 'Plugin management', 'admin/platform/plugins admin/plugin'],
    ['runtime', '环境配置与健康检查', 'Runtime and health checks', 'admin/platform/monitor'],
    ['testing', '测试与排错', 'Testing and debugging'],
    ['api', '接口速查', 'API reference']
  ]]
]
