import { sections } from '../data/manual.mjs'

export function navigation(english) {
  const base = english ? '/en/' : '/'
  const i = english ? 2 : 1
  const page = (path, text) => ({ text, link: base + path })
  const nav = [
    page('guide/start', english ? 'Start' : '快速开始'),
    {
      text: english ? 'Docs' : '开发文档',
      items: [
        page('guide/overview', english ? 'Overview' : '项目介绍'),
        page('quick/prepare', english ? 'Build your first module' : '开发第一个模块'),
        page('backend/request', english ? 'Backend' : '后端手册'),
        page('frontend/frontend', english ? 'Frontend' : '前端手册'),
        page('components/library', english ? 'Components' : '组件文档'),
        page('generator/codegen', english ? 'Code generator' : '代码生成'),
        page('cli/create', english ? 'Jim CLI' : 'Jim CLI 手册'),
        page('modules/plugins', english ? 'Plugin management' : '插件管理'),
        page('modules/plugin-development', english ? 'Develop plugins' : '插件开发'),
        page('modules/order-service', english ? 'Microservices with the CLI' : '微服务命令行实战'),
        page('deployment/scale', english ? 'Distributed deployment' : '分布式部署'),
        page('deployment/prepare', english ? 'Deployment' : '部署运维'),
      ],
    },
    page('ai-development/intro', english ? 'AI development' : 'AI 开发'),
    {
      text: 'MCP',
      items: [
        page('dev-mcp/connect', english ? 'Development MCP · Local tools' : '开发 MCP · 连接本机项目'),
        page('mcp/mcp', english ? 'Business MCP · First query' : '业务 MCP · 第一次查询'),
        page('mcp/mcp-development', english ? 'Expose a resource' : '接入业务资源'),
        page('oauth/oauth', english ? 'OAuth and permissions' : 'OAuth 与授权'),
      ],
    },
    page('changelog/releases', english ? 'Releases' : '发布历史'),
    {
      text: english ? 'More' : '更多',
      items: [
        page('guide/demo', english ? 'Screenshots and downloads' : '界面预览与源码下载'),
        page('skills/catalog', english ? 'Skills handbook' : 'Skills 手册'),
        page('ai-development/usage', english ? 'Token measurements' : 'Token 实测'),
        ...['server', 'admin', 'skills', 'doc'].map((repo, n) => ({
          text: english ? ['Backend', 'Frontend', 'Skills', 'Docs'][n] + ' source'
            : ['后端源码','前端源码','Skills 源码','文档源码'][n],
          link: 'https://github.com/Jim-NestJS-Admin/' + repo,
        })),
        page('faq/help', english ? 'FAQ' : '常见问题'),
        { text: english ? 'Report an issue' : '问题反馈', link: 'https://github.com/Jim-NestJS-Admin/server/issues' },
      ],
    },
  ]
  // 默认主题根据当前链接自动展开所在章节，保留跨章节的上一页和下一页。
  const sidebar = sections.map(section => ({
    text: section[i - 1],
    collapsed: true,
    items: section[2].map(item => page(item[0], item[i])),
  }))
  return { nav, sidebar }
}
