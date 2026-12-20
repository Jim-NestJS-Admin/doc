import { sections } from '../data/manual.mjs'

export function navigation(english) {
  const base = english ? '/en/' : '/'
  const i = english ? 2 : 1
  const groups = sections.map((section) => ({
    text: section[i - 1],
    items: section[2].map((page) => ({ text: page[i], link: base + page[0] })),
  }))
  const entry = (index) => ({ text: groups[index].text, link: groups[index].items[0].link })
  const menu = (text, ids) => ({ text, items: ids.map(entry) })
  const nav = [
    menu(english ? 'Docs' : '文档', [0, 3, 5, 6, 7, 9, 10, 11]),
    { ...entry(1), text: 'Jim CLI' },
    entry(2),
    { ...entry(4), text: english ? 'Components' : '组件' },
    entry(8),
    {
      text: english ? 'Explore' : '生态',
      items: [
        entry(10),
        entry(11),
        { text: english ? 'Try the demo' : '在线体验', link: base + 'system/settings#dictionary' },
        ...['server', 'admin', 'skills', 'doc'].map((text) => ({
          text,
          link: 'https://github.com/Jim-NestJS-Admin/' + text,
        })),
      ],
    },
  ]
  const sidebar = {}
  for (const [index, group] of groups.entries()) {
    for (const page of group.items) {
      const prefix = page.link.slice(0, page.link.lastIndexOf('/') + 1)
      sidebar[prefix] = [
        group,
        {
          text: english ? 'All sections' : '全部分区',
          collapsed: true,
          items: groups.map((_, n) => entry(n)).filter((_, n) => n !== index),
        },
      ]
    }
  }
  return { nav, sidebar }
}
