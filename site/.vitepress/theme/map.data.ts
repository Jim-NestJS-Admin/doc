import { renderMermaidSVG } from 'beautiful-mermaid'
import { legacy } from '../data/manual.mjs'

function routes(english: boolean) {
  const t = (zh: string, en: string) => english ? en : zh
  const step = (path: string, zh: string, en: string) => ({
    href: '../' + legacy[path] + '.html',
    title: t(zh, en)
  })
  return [
    {
      title: t('快速上手', 'First steps'),
      root: step('overview', '认识 Jim NestJS Admin', 'Meet Jim NestJS Admin'),
      paths: [
        { title: t('评估项目', 'Evaluate Jim'), steps: [
          step('why', '对照五个场景', 'Compare use cases'),
          step('stack', '核对技术栈与依赖', 'Check prerequisites'),
          step('views', '查看页面源码', 'Find page sources')
        ] },
        { title: t('第一次配置', 'Configure a page'), steps: [
          step('settings', '配置配送选项', 'Add delivery options'),
          step('numbering', '预览采购编号', 'Preview numbering'),
          step('page-settings', '调整列表和表单', 'Arrange form fields')
        ] },
        { title: t('第一次开发', 'Start coding'), steps: [
          step('start', '启动本机后台', 'Run locally'),
          step('first-change', '改订单列表', 'Edit the orders page'),
          step('testing', '运行检查', 'Run checks')
        ] }
      ]
    },
    {
      title: t('业务开发', 'Development'),
      root: step('start', '启动本机后台', 'Run the admin locally'),
      paths: [
        { title: t('从表建页面', 'Build a list'), steps: [
          step('starter', '选择项目模块', 'Select modules'),
          step('codegen', '导入表结构', 'Import a table'),
          step('crud', '接入 CRUD', 'Wire up CRUD'),
          step('contracts', '同步接口', 'Sync the API')
        ] },
        { title: t('排查缺失菜单', 'Find a missing menu'), steps: [
          step('tenant', '核对租户套餐', 'Check the plan'),
          step('access', '检查角色权限', 'Check role access'),
          step('frontend', '核对前端路由', 'Verify the route')
        ] },
        { title: t('接入网站会员', 'Website members'), steps: [
          step('sites', '绑定网站域名', 'Bind a domain'),
          step('members', '配置登录入口', 'Set up sign-in'),
          step('runtime', '检查跨域配置', 'Check origins')
        ] }
      ]
    },
    {
      title: t('审批与内容', 'Approvals & CMS'),
      root: step('login', '登录目标业务租户', 'Sign in to the business tenant'),
      paths: [
        { title: t('请假审批', 'Leave requests'), steps: [
          step('forms', '建请假表单', 'Build a form'),
          step('workflow', '设置审批人', 'Choose reviewers'),
          step('inbox', '跟踪待办', 'Track tasks')
        ] },
        { title: t('采购会审', 'Purchase review'), steps: [
          step('forms', '准备采购申请', 'Create a request'),
          step('node-forms', '财务与仓库并行填表', 'Collect parallel forms'),
          step('inbox', '复核申请', 'Review in the inbox')
        ] },
        { title: t('多语言网站', 'Multilingual site'), steps: [
          step('sites', '建站并录入内容', 'Set up site content'),
          step('approval', '将稿件送审', 'Submit for review'),
          step('cms', '在 Nuxt 读取', 'Fetch in Nuxt')
        ] }
      ]
    },
    {
      title: t('接入与运维', 'Integrations & ops'),
      root: step('runtime', '核对运行环境', 'Check runtime settings'),
      paths: [
        { title: t('接入 AI 助手', 'Connect an assistant'), steps: [
          step('oauth', '核对应用授权', 'Check app grants'),
          step('mcp', '用 MCP 查数据', 'Query with MCP'),
          step('mcp-development', '开放自有资源', 'Expose a resource')
        ] },
        { title: t('员工登录', 'Staff sign-in'), steps: [
          step('integrations', '配置第三方登录', 'Connect a provider'),
          step('login', '绑定员工账号', 'Link an account'),
          step('audit', '验证登录记录', 'Verify sign-ins')
        ] },
        { title: t('通知没刷新', 'Missing alerts'), steps: [
          step('inbox', '区分未读和待办', 'Check the inbox'),
          step('realtime', '核对实时连接', 'Inspect WebSocket'),
          step('audit', '定位失败请求', 'Find failed requests')
        ] }
      ]
    }
  ]
}

type RouteMap = ReturnType<typeof routes>[number]

// 只使用本站维护的标题和路由，在构建阶段渲染，不让浏览器加载绘图库。
function diagram(map: RouteMap, index: number) {
  const lines = ['flowchart TD', 'root("' + map.root.title + '")']
  const links = new Map([['root', map.root.href]])
  map.paths.forEach((path, i) => {
    const branch = 'lane' + i
    lines.push('root --> ' + branch + '["' + path.title + '"]')
    let prev = branch
    path.steps.forEach((step, j) => {
      const id = 'step' + i + j
      links.set(id, step.href)
      lines.push(prev + ' --> ' + id + '("' + step.title + '")')
      prev = id
    })
  })

  // 移除内嵌全局样式和外部字体请求，颜色由主题提供。每张图独立使用箭头标识。
  const svg = renderMermaidSVG(lines.join('\n'), {
    transparent: true, padding: 8, layerSpacing: 26, nodeSpacing: 20
  }).replace(/<style>[\s\S]*?<\/style>/, '')
    .replaceAll('arrowhead', 'map-' + index + '-arrowhead')
    .replace(/(<g class="node" data-id="(\w+)"[^>]*>[\s\S]*?<\/g>)/g, (node, _, id) => {
      const href = links.get(id)
      if (!href) return node
      links.delete(id)
      return '<a href="' + href + '">' + node + '</a>'
    })
  if (links.size) throw new Error('流程图有未绑定的节点 ' + map.title)
  return svg
}

const build = (en: boolean) => routes(en).map((map, i) => ({ ...map, svg: diagram(map, i) }))
export declare const data: { zh: ReturnType<typeof build>, en: ReturnType<typeof build> }
export default {
  load: () => ({ zh: build(false), en: build(true) })
}
