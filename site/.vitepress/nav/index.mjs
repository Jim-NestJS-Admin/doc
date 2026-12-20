import { sections } from '../data/manual.mjs'

export function navigation(english) {
  const base = english ? '/en/' : '/'
  const i = english ? 2 : 1
  const page = (path, text) => ({ text, link: base + path })
  const nav = [
    page('', english ? 'Home' : '首页'),
    page('guide/overview', english ? 'Docs' : '开发文档'),
    page('ai-development/intro', english ? 'AI development' : 'AI 开发'),
    page('components/library', english ? 'Components' : '组件文档'),
    page('guide/demo', english ? 'Demo' : '在线演示'),
    {
      text: english ? 'More' : '更多',
      items: [
        ...['server', 'admin', 'skills', 'doc'].map((repo, n) => ({
          text: english ? ['Backend', 'Frontend', 'Skills', 'Docs'][n] + ' source'
            : ['后端源码','前端源码','Skills 源码','文档源码'][n],
          link: 'https://github.com/Jim-NestJS-Admin/' + repo,
        })),
        page('changelog/releases', english ? 'Changelog' : '更新日志'),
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
