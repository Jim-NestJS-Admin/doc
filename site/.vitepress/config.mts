import { defineConfig } from 'vitepress'

function navigation(en: boolean) {
  const path = en ? '/en/' : '/'
  const guide = [
    ['start', '本地启动', 'Local setup'],
    ['architecture', '请求与权限', 'Requests and access'],
    ['crud', '开发 CRUD 模块', 'Build a CRUD module'],
    ['contracts', '同步接口', 'Sync the API'],
    ['cms', '用 Nuxt 读取内容', 'Fetch content in Nuxt'],
    ['approval', '接入内容审核', 'Review CMS content'],
    ['testing', '测试与排错', 'Testing and debugging']
  ].map(([slug, zh, english]) => ({text: en ? english : zh, link: path + slug}))
  return {
    nav: [
      {text: en ? 'Guide' : '开发指南', link: path + 'start'},
      {text: 'CMS', link: path + 'cms'},
      {text: en ? 'Repositories' : '代码仓库', items: ['server','admin','doc'].map(name=>({text:name,link:'https://github.com/Jim-NestJS-Admin/'+name}))}
    ],
    sidebar: [
      {text:en?'Get started':'项目入门',items:guide.slice(0,2)},
      {text:en?'Develop':'开发实践',items:guide.slice(2,4)},
      {text:en?'Integrate':'业务接入',items:guide.slice(4,6)},
      {text:en?'Verify':'质量保障',items:guide.slice(6)}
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
