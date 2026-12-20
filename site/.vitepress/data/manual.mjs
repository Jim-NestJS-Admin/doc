import { groups } from '../groups.mjs'

// 分区导航与 OpenAPI 的资源归属分开维护。原有链接由 legacy 映射到新路径。
export const sections = [
  [
    '基础文档',
    'Getting started',
    [
      ['guide/overview', '项目介绍与能力', 'Project overview'],
      ['guide/why', '选型与五个应用场景', 'When to choose Jim'],
      ['guide/stack', '技术栈与运行依赖', 'Tech stack and prerequisites'],
      ['guide/start', '本地启动', 'Local setup'],
      ['guide/first-change', '第一次改代码', 'Your first code change'],
      ['architecture/architecture', '请求与权限', 'Request lifecycle'],
    ],
  ],
  [
    'Jim CLI 与业务可插拔',
    'Jim CLI & modules',
    [
      ['cli/create', '按需创建项目', 'Create a project'],
      ['modules/lifecycle', '业务模块可插拔', 'Module lifecycle'],
      ['composition/recovery', '业务编排与补偿', 'Orchestration and recovery'],
    ],
  ],
  [
    'AI 开发',
    'AI development',
    [
      ['ai-development/intro', 'AI 开发入门', 'Develop with AI'],
      ['skills/catalog', 'Skills 开发手册', 'Skills handbook'],
      ['dev-mcp/connect', '连接 MCP 开发', 'Connect your MCP client'],
      ['ai-development/inspection', 'AI 开发实战', 'AI walkthrough'],
    ],
  ],
  [
    '开发手册',
    'Development',
    [
      ['backend/request', '后端开发手册', 'Backend handbook'],
      ['backend/contracts', '同步接口', 'Sync the API'],
      ['frontend/frontend', '布局、路由与多语言', 'Layout, routes and locales'],
      ['generator/codegen', '代码生成', 'Code generation'],
      ['crud/crud', 'CRUD 与订单示例', 'CRUD and sample orders'],
      ['data-tools/excel', 'Excel 导入导出', 'Excel imports and exports'],
    ],
  ],
  [
    '组件文档',
    'Components',
    [
      ['components/library', '组件选择与扩展', 'Component guide'],
      ['components/page-settings', '调整列表和表单', 'List and form layouts'],
    ],
  ],
  [
    '平台功能手册',
    'Platform',
    [
      ['system/settings', '字典管理与系统参数', 'Dictionaries and parameters'],
      ['system/numbering', '预览与绑定自动编号', 'Preview and bind numbers'],
      ['permission/tenant', '租户、套餐与配额', 'Tenants and plans'],
      ['permission/access', '组织、角色与字段权限', 'Organizations and roles'],
      ['security/login', '登录与个人中心', 'Sign-in and profile'],
      ['system/files', '文件、预览与存储', 'Files and storage'],
      ['system/inbox', '站内信与审批待办', 'Inbox and pending tasks'],
      ['system/tasks', '定时任务与队列', 'Schedules and queues'],
      ['system/audit', '日志与故障定位', 'Logs and diagnostics'],
    ],
  ],
  [
    '表单与工作流',
    'Forms & workflows',
    [
      ['form/forms', '表单设计与提交记录', 'Forms and submissions'],
      ['workflow/workflow', '流程设计与审批工作台', 'Workflows and approvals'],
      ['workflow/workbench', '审批工作台', 'Approval inbox'],
      ['workflow/business', '业务单据审批', 'Business document approval'],
    ],
  ],
  [
    'CMS 与多端开发',
    'CMS & clients',
    [
      ['cms/sites', '多站点、语言与菜单', 'Sites, languages and menus'],
      ['cms/approval', 'CMS 单据审批', 'CMS document review'],
      ['cms/cms', 'Nuxt 内容分发', 'Nuxt delivery'],
      ['member/members', '会员、登录入口与设备', 'Members and devices'],
      ['member/clients', '多端接口开发', 'Web and app clients'],
    ],
  ],
  [
    '开放平台',
    'Open platform',
    [
      ['oauth/oauth', 'OAuth、SSO 与授权', 'OAuth, SSO and grants'],
      ['mcp/mcp', 'MCP 工具与确认', 'MCP tools and approvals'],
      ['mcp/mcp-development', '接入业务资源', 'Expose a resource to MCP'],
      ['integration/integrations', '企微、钉钉与飞书', 'WeCom, DingTalk and Feishu'],
      ['integration/realtime', 'WebSocket 实时通信', 'WebSocket updates'],
      ['integration/ai', 'AI 草稿、模板与用量', 'AI drafts and usage'],
    ],
  ],
  [
    '部署与工程实践',
    'Deployment & testing',
    [
      ['deployment/docker', 'Docker 单机部署', 'Single-host Docker deployment'],
      ['deployment/panel', '1Panel 快速部署', 'Deploy with 1Panel'],
      ['deployment/scale', '多实例部署', 'Multiple instances'],
      ['deployment/runtime', '环境配置与健康检查', 'Runtime and health checks'],
      ['testing/testing', '测试与排错', 'Testing and debugging'],
      ['deployment/rollback', '升级、备份与回退', 'Upgrade, backup and rollback'],
    ],
  ],
  [
    '完整实战教程',
    'Tutorials',
    [
      ['examples/orders', '从零开发订单管理', 'Build an order module'],
      ['examples/starter', '初始化与供应商准入', 'Project setup and supplier onboarding'],
      ['examples/node-forms', '实战：采购多表单审批', 'Tutorial: multi-form approvals'],
      ['examples/equipment', '设备巡检系统', 'Equipment inspection'],
      ['examples/multilingual', '多语言企业官网', 'Multilingual company site'],
    ],
  ],
  [
    '参考与其他',
    'Reference',
    [
      ['reference/modules', '功能地图', 'Feature map'],
      ['reference/api', '接口速查', 'API reference'],
      ['reference/views', '业务页面与源码', 'Page source index'],
      ['faq/help', '常见问题', 'Troubleshooting'],
      ['changelog/releases', '项目与更新', 'Project and releases'],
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
