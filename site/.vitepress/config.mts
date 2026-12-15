import { defineConfig } from 'vitepress'

import { groups } from './groups.mjs'

function navigation(en: boolean) {
  const path = en ? '/en/' : '/'
  return {
    nav: [
      {text: en ? 'Guide' : '开发指南', link: path + 'start'},
      {text: en ? 'Modules' : '功能地图', link: path + 'modules'},
      {text: en ? 'API reference' : '接口速查', link: path + 'api'},
      {text: en ? 'Repositories' : '代码仓库', items: ['server','admin','doc'].map(name=>({text:name,link:'https://github.com/Jim-NestJS-Admin/'+name}))}
    ],
    sidebar: [
      {text: en ? 'Module map' : '功能地图', link: path + 'modules'},
      ...groups.map(([zh, english, entries]) => ({
        text: en ? english : zh, collapsed: false,
        items: entries.map(([slug, cn, title]) => ({text: en ? title : cn, link: path + slug}))
      }))
    ],
    outline:{level: [2,3] as [number,number], label: en ? 'On this page' : '本页目录'},
    editLink:{pattern:'https://github.com/Jim-NestJS-Admin/doc/edit/main/site/:path',text: en?'Edit this page':'在 GitHub 上编辑'},
    docFooter:{prev: en?'Previous':'上一页', next: en?'Next':'下一页'},
    ...(en ? {} : {sidebarMenuLabel:'目录',returnToTopLabel:'回到顶部',darkModeSwitchLabel:'主题',langMenuLabel:'语言'})
  }
}
export default defineConfig({
  base:'/doc/',
  title:'Jim NestJS Admin',
  description:'多租户管理系统开发指南',
  head:[['link',{rel:'icon',href:'/doc/jim-logo.svg'}]],
  lastUpdated:true,
  locales:{
    root:{label:'简体中文',lang:'zh-CN',themeConfig:navigation(false)},
    en:{label:'English',lang:'en-US',link:'/en/',description:'Developer guides for Jim NestJS Admin',themeConfig:navigation(true)}
  },
  themeConfig:{
    logo:'/jim-logo.svg',
    socialLinks:[{icon:'github',link:'https://github.com/Jim-NestJS-Admin'}],
    search:{provider:'local',options:{locales:{root:{translations:{button:{buttonText:'搜索文档',buttonAriaLabel:'搜索文档'},modal:{noResultsText:'没有找到相关页面',resetButtonTitle:'清空',displayDetails:'显示详情',backButtonTitle:'返回',footer:{selectText:'选择',navigateText:'切换',closeText:'关闭'}}}}}}}
  }
})
