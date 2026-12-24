import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { groups } from '../site/.vitepress/groups.mjs'
import { rewriteLinks } from '../site/.vitepress/data/manual.mjs'

// 页面键来自管理端 navigationViews。固定路由不在这份动态菜单索引内。
const pages = [
  ['purchasing/supplier', '供应商', 'Suppliers'],
  ['order/test', '订单测试', 'Sample orders'],
  ['dev/codegen', '代码生成', 'Code generator'],
  ['system/page-config', '模块配置', 'Module configuration'],
  ['platform/tenant', '租户管理', 'Tenants'],
  ['platform/package', '套餐管理', 'Plans'],
  ['platform/plugins', '插件管理', 'Plugin management'],
  ['plugin/resource', '插件业务页面', 'Plugin resource'],
  ['system/org', '组织管理', 'Organizations'],
  ['system/user', '用户管理', 'Users'],
  ['system/role', '角色管理', 'Roles'],
  ['system/menu', '菜单管理', 'Menus'],
  ['system/field', '字段管理', 'Fields'],
  ['system/user-role', '用户角色', 'Role assignments'],
  ['system/user-supervisor', '直属上级', 'Supervisors'],
  ['member/account', '会员列表', 'Members'],
  ['member/client', '登录设置', 'Login settings'],
  ['form/definition', '表单定义', 'Form definitions'],
  ['form/submission', '提交记录', 'Submissions'],
  ['workflow/definition', '流程管理', 'Workflow definitions'],
  ['workflow/workbench', '审批工作台', 'Approval workbench'],
  ['notify/message', '我的消息', 'My messages'],
  ['file/asset', '文件管理', 'Files'],
  ['file/storage', '存储设置', 'Storage settings'],
  ['cms/locale', '语言管理', 'Languages'],
  ['cms/site', '站点管理', 'Sites'],
  ['cms/channel', '栏目管理', 'Sections'],
  ['cms/content', '内容工作台', 'Content workspace'],
  ['integration/app', '企业微信通讯录与消息回调', 'WeCom directory and message callbacks'],
  ['oauth/social', '第三方登录', 'Third-party sign-in'],
  ['oauth/client', 'OAuth 应用', 'OAuth applications'],
  ['oauth/grant', '授权记录', 'Grants'],
  ['oauth/event', '授权审计', 'Authorization audit'],
  ['mcp/config', 'MCP 设置', 'MCP settings'],
  ['mcp/operation', '待确认操作', 'Pending operations'],
  ['mcp/event', 'MCP 调用审计', 'MCP audit'],
  ['system/dict-type', '字典类型', 'Dictionary types'],
  ['system/dict-item', '字典项', 'Dictionary entries'],
  ['system/parameter', '系统参数', 'System parameters'],
  ['system/code-rule', '编码规则', 'Numbering rules'],
  ['task/plan', '定时任务', 'Scheduled tasks'],
  ['task/run', '执行记录', 'Execution history'],
  ['task/composition', '编排监控', 'Orchestration'],
  ['task/queue', '队列监控', 'Queue monitor'],
  ['platform/monitor', '运行监控', 'Runtime monitor'],
  ['platform/realtime', '实时通信', 'Real-time communication'],
  ['system/login-log', '登录日志', 'Login logs'],
  ['system/operation-log', '操作日志', 'Operation logs']
]
const guides = groups.flatMap(group => group[2]).filter(page => page[3])
const fileFor = key => ['order/test','purchasing/supplier'].includes(key) ? key + '/index.vue' : key + '.vue'
const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
const sync = process.argv.includes('--sync')
if (sync || process.argv.includes('--verify')) {
  const source = read('../admin/src/platform/navigation.ts')
  const registry = source.split('export const navigationViews =')[1]?.split(']);')[0]
  assert.ok(registry, '请检查 navigationViews 格式')
  const imports = [...registry.matchAll(/\[\s*["']([^"']+)["'],\s*\(\)\s*=>\s*import\(["']@\/views\/([^"']+)["']\)/g)]
  const actual = imports.map(([, key, file]) => key + '=' + file)
  assert.equal(actual.length, registry.split('import(').length - 1, '存在未解析的前端页面')
  assert.deepEqual(actual.sort(), pages.map(([key]) => key + '=' + fileFor(key)).sort(), '请同步页面索引 scripts/views.mjs')
}
for (const en of [false, true]) {
  const lines = en ? [
    '# Page source index', '',
    'Find the Vue component for a business page registered in `admin/src/platform/navigation.ts`. Paths are relative to `admin/src/views/`. Access depends on the server menu and role. See [routes](./frontend) for fixed pages and [API reference](./api) for requests.', '',
    '| Page | Vue file | Guide |'
  ] : [
    '# 业务页面与源码', '',
    '按功能查找 `admin/src/platform/navigation.ts` 注册的动态业务页。路径相对 `admin/src/views/`。实际入口由服务端菜单和角色决定。固定页面见[布局与路由](./frontend)，请求与权限见[接口速查](./api)。', '',
    '| 功能 | Vue 文件 | 操作指南 |'
  ]
  lines.push('| --- | --- | --- |')
  for (const [key, zh, english] of pages) {
    const resource = key === 'oauth/social' ? 'admin/social' : 'admin/' + key
    const matches = guides.filter(page => page[3].split(' ').some(prefix =>
      resource === prefix || resource.startsWith(prefix + '/')))
    assert.equal(matches.length, 1, '请为业务页指定唯一指南 ' + key)
    const [guide] = matches
    lines.push('| ' + (en ? english : zh) + ' | `' + fileFor(key) + '` | [' + guide[en ? 2 : 1] + '](./' + guide[0] + ') |')
  }
  const file = en ? 'site/en/reference/views.md' : 'site/reference/views.md'
  if (sync) writeFileSync(file, rewriteLinks(lines.join('\n')) + '\n')
  else assert.equal(read(file) === rewriteLinks(lines.join('\n')) + '\n', true, '请更新 ' + file)
}
console.log('已核对 ' + pages.length + ' 个动态业务页')
