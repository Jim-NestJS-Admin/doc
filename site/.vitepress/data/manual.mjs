import { groups } from '../groups.mjs'

// 分区导航与 OpenAPI 的资源归属分开维护。原有链接由 legacy 映射到新路径。
export const sections = [
  [
    '介绍',
    'Introduction',
    [
      ['guide/overview', '项目介绍与能力', 'Project overview'],
      ['guide/demo', '界面预览与源码下载', 'Screenshots and downloads'],
    ],
  ],
  [
    '快速了解',
    'Quick tour',
    [
      ['guide/why', '选型与五个应用场景', 'When to choose Jim'],
      ['guide/stack', '技术栈与运行依赖', 'Tech stack and prerequisites'],
      ['guide/features', '内置功能与界面预览', 'Features and screenshots'],
      ['reference/modules', '功能地图', 'Feature map'],
    ],
  ],
  [
    '环境部署',
    'Local setup',
    [
      ['guide/start', '本地启动', 'Local setup'],
      ['guide/troubleshooting', '再次启动与常见错误', 'Restart and fix startup errors'],
    ],
  ],
  [
    '项目介绍',
    'Project structure',
    [
      ['architecture/structure', '目录、模块与数据表', 'Directories, modules and tables'],
      ['architecture/architecture', '请求与权限', 'Request lifecycle'],
      ['backend/contracts', '同步接口', 'Sync the API'],
    ],
  ],
  [
    '快速开发',
    'Quick development',
    [
      ['quick/prepare', '5.1 开发前准备', '5.1 Prepare a project'],
      ['guide/first-change', '第一次改代码', 'Your first code change'],
      ['quick/manual', '5.2 手动开发设备管理', '5.2 Build a feature by hand'],
      ['quick/generate', '5.3 使用生成器开发设备管理', '5.3 Generate the device register'],
      ['quick/assistant', '5.4 使用 AI 开发设备管理', '5.4 Build the same feature with AI'],
      ['quick/extend', '5.5 继续完善设备管理', '5.5 Extend the device register'],
    ],
  ],
  [
    '后端手册',
    'Backend handbook',
    [
      ['backend/request', '后端开发手册', 'Backend handbook'],
      ['backend/pagination', '分页、筛选与排序', 'Pagination, filters and sorting'],
      ['backend/writes', '参数校验、事务与并发修改', 'Validation, transactions and concurrency'],
      ['crud/crud', 'CRUD 与订单示例', 'CRUD and sample orders'],
      ['data-tools/excel', 'Excel 导入导出', 'Excel imports and exports'],
    ],
  ],
  [
    '前端手册',
    'Frontend handbook',
    [
      ['frontend/frontend', '布局、路由与多语言', 'Layout, routes and locales'],
      ['frontend/list', '列表、搜索与编辑', 'Lists, search and editing'],
      ['frontend/session', '组织切换与实时消息', 'Organization changes and live messages'],
    ],
  ],
  [
    '组件文档',
    'Components',
    [
      ['components/library', '组件选择与扩展', 'Component guide'],
      ['components/page-settings', '调整列表和表单', 'List and form layouts'],
      ['components/columns', '自定义列与行操作', 'Custom cells and row actions'],
    ],
  ],
  [
    '代码生成',
    'Code generation',
    [
      ['generator/codegen', '代码生成', 'Code generation'],
      ['generator/fields', '字段、默认值与数据范围', 'Fields, defaults and data scope'],
      ['generator/updates', '增量更新与代码冲突', 'Incremental changes and conflicts'],
    ],
  ],
  [
    'Jim CLI 手册',
    'Jim CLI handbook',
    [
      ['cli/create', '按需创建项目', 'Create a project'],
      ['cli/commands', '命令速查与执行顺序', 'Command reference'],
    ],
  ],
  [
    '插件系统与业务模块',
    'Plugins and business modules',
    [
      ['modules/plugins', '插件管理 · 从上传到升级', 'Install and upgrade plugins'],
      ['modules/plugin-development', '插件开发 · 创建、检查和签发', 'Create, check and sign plugins'],
      ['modules/order-service', '微服务实战 · 独立部署订单', 'Order microservices with the CLI'],
      ['modules/service', '独立部署计算服务', 'Deploy a calculation service'],
      ['modules/lifecycle', '模块生命周期', 'Module lifecycle'],
      ['modules/dependencies', '采购与库存模块拆装', 'Purchasing and inventory dependencies'],
    ],
  ],
  [
    'AI 开发手册',
    'AI development',
    [
      ['ai-development/intro', 'AI 开发入门', 'Develop with AI'],
      ['skills/catalog', 'Skills 开发手册', 'Skills handbook'],
      ['dev-mcp/connect', '连接开发 MCP', 'Connect development MCP'],
      ['ai-development/inspection', 'AI 开发实战', 'AI walkthrough'],
      ['ai-development/usage', 'Token 消耗实测', 'Measured token usage'],
    ],
  ],
  [
    '权限与多租户',
    'Permissions and tenancy',
    [
      ['security/login', '登录与个人中心', 'Sign-in and profile'],
      ['permission/tenant', '租户、套餐与配额', 'Tenants and plans'],
      ['permission/access', '组织、角色与字段权限', 'Organizations and roles'],
      ['permission/checks', '菜单可见但请求被拒', 'Diagnose a denied request'],
    ],
  ],
  [
    '表单设计',
    'Form design',
    [
      ['form/forms', '表单设计与提交记录', 'Forms and submissions'],
      ['form/versions', '表单联动、版本与历史记录', 'Rules, versions and history'],
    ],
  ],
  [
    '审批流程',
    'Approval workflows',
    [
      ['workflow/workflow', '流程设计与审批工作台', 'Workflows and approvals'],
      ['workflow/workbench', '审批工作台', 'Approval inbox'],
      ['workflow/business', '业务单据审批', 'Business document approval'],
    ],
  ],
  [
    '业务编排',
    'Business orchestration',
    [
      ['composition/recovery', '业务编排与补偿', 'Orchestration and recovery'],
      ['composition/transfers', '库存调拨与失败补偿', 'Stock transfers and compensation'],
    ],
  ],
  [
    '内容管理 CMS',
    'Content management',
    [
      ['cms/sites', '多站点、语言与菜单', 'Sites, languages and menus'],
      ['cms/approval', 'CMS 单据审批', 'CMS document review'],
      ['cms/cms', 'Nuxt 内容分发', 'Nuxt delivery'],
    ],
  ],
  [
    '会员与多端开发',
    'Members and clients',
    [
      ['member/members', '会员、登录入口与设备', 'Members and devices'],
      ['member/clients', '多端接口开发', 'Web and app clients'],
    ],
  ],
  [
    '开放平台',
    'Open platform',
    [
      ['oauth/openapi', 'OpenAPI 与接口调试', 'OpenAPI and debugging'],
      ['oauth/oauth', 'OAuth、SSO 与授权', 'OAuth, SSO and grants'],
      ['mcp/mcp', '业务 MCP 查询与确认', 'Business MCP queries and approvals'],
      ['mcp/mcp-development', '接入业务资源', 'Expose a resource to MCP'],
    ],
  ],
  [
    '系统功能与插件集成',
    'System and integrations',
    [
      ['system/settings', '字典管理与系统参数', 'Dictionaries and parameters'],
      ['system/numbering', '预览与绑定自动编号', 'Preview and bind numbers'],
      ['system/files', '文件、预览与存储', 'Files and storage'],
      ['system/inbox', '站内信与审批待办', 'Inbox and pending tasks'],
      ['system/tasks', '定时任务与队列', 'Schedules and queues'],
      ['system/audit', '日志与故障定位', 'Logs and diagnostics'],
      ['integration/integrations', '第三方登录与企微接入', 'Third-party sign-in and WeCom integrations'],
      ['integration/wecom-login', '企业微信扫码登录', 'WeCom QR sign-in'],
      ['integration/dingtalk-login', '钉钉登录', 'DingTalk sign-in'],
      ['integration/feishu-login', '飞书登录', 'Feishu sign-in'],
      ['integration/realtime', 'WebSocket 实时通信', 'WebSocket updates'],
    ],
  ],
  [
    '项目部署',
    'Deployment',
    [
      ['deployment/prepare', '部署架构与打包', 'Deployment options and builds'],
      ['deployment/docker', 'Docker 单机部署', 'Single-host Docker deployment'],
      ['deployment/panel', '1Panel 快速部署', 'Deploy with 1Panel'],
      ['deployment/runtime', '环境配置与健康检查', 'Runtime and health checks'],
      ['deployment/scale', '分布式部署与多实例', 'Distributed deployment'],
      ['deployment/proxy', '双上游、长连接与摘流', 'Two upstreams and connection draining'],
      ['deployment/rollback', '升级、备份与回退', 'Upgrade, backup and rollback'],
      ['deployment/failover', '共享卷故障与数据主备切换', 'Storage failure and data failover'],
      ['deployment/checklist', '上线检查清单', 'Release checklist'],
    ],
  ],
  [
    '完整实战教程',
    'End-to-end tutorials',
    [
      ['examples/device', '从零开发设备管理系统', 'Device register from scratch'],
      ['examples/starter', '初始化与供应商准入', 'Project setup and supplier onboarding'],
      ['examples/node-forms', '实战：采购多表单审批', 'Tutorial: multi-form approvals'],
      ['examples/equipment', '设备巡检系统', 'Equipment inspection'],
      ['examples/multilingual', '多语言企业官网', 'Multilingual company site'],
      ['examples/orders', '从零开发订单管理', 'Build an order module'],
    ],
  ],
  [
    '其他',
    'Resources',
    [
      ['reference/api', '接口速查', 'API reference'],
      ['reference/views', '业务页面与源码', 'Page source index'],
      ['testing/testing', '测试与排错', 'Testing and debugging'],
      ['faq/help', '常见问题', 'Troubleshooting'],
      ['changelog/releases', '发布历史与升级指南', 'Releases and upgrades'],
    ],
  ],
]
export const pages = sections.flatMap(([, , items]) => items)
const original = new Set(['modules', ...groups.flatMap(([, , items]) => items.map(([id]) => id))])
export const legacy = Object.fromEntries(
  pages.map(([route]) => [route.split('/')[1], route]).filter(([id]) => original.has(id)),
)
export function rewriteLinks(source) {
  return source.replace(/\]\(\.\/([\w-]+)(?=[)#])/g, (match, id) =>
    legacy[id] ? '](../' + legacy[id] : match,
  )
}
