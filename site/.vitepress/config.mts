import { defineConfig } from 'vitepress'
import { ImagePreviewPlugin } from 'vitepress-plugin-image-preview'

import { navigation as manual } from './nav/index.mjs'

function navigation(en: boolean) {
  // 两种语言共用章节顺序，当前章节由默认主题展开。
  return {
    ...manual(en),
    outline:{level: [2,3] as [number,number], label: en ? 'On this page' : '本页目录'},
    editLink:{pattern:'https://github.com/Jim-NestJS-Admin/doc/edit/main/site/:path',text: en?'Edit this page':'在 GitHub 上编辑'},
    docFooter:{prev: en?'Previous':'上一页', next: en?'Next':'下一页'},
    ...(en ? {} : {sidebarMenuLabel:'目录',returnToTopLabel:'回到顶部',darkModeSwitchLabel:'主题',langMenuLabel:'语言'})
  }
}
export default defineConfig({
  vite: {
    plugins: [
      ImagePreviewPlugin({
        slots: ['doc-before'],
        wrapperId: '.VPDoc .content-container',
        selector: 'img[data-preview]',
        hideOnClickModal: true,
        toolbar: ['zoomOut', 'zoomIn', 'reset', 'download']
      })
    ]
  },
  base:'/doc/',
  title:'Jim NestJS Admin',
  description:'基于 NestJS 和 Vue 3 的多租户业务后台开发框架，提供 CRUD、字段权限、审批流程与 MCP 工具。',
  head:[['link',{rel:'icon',href:'/doc/jim-logo.svg'}]],
  lastUpdated:true,
  locales:{
    root:{label:'简体中文',lang:'zh-CN',themeConfig:navigation(false)},
    en:{label:'English',lang:'en-US',link:'/en/',description:'A multi-tenant NestJS and Vue 3 admin framework with CRUD, field permissions, approvals and MCP tools.',themeConfig:navigation(true)}
  },
  themeConfig:{
    logo:'/jim-logo.svg',
    socialLinks:[{icon:'github',link:'https://github.com/Jim-NestJS-Admin'}],
    search:{provider:'local',options:{locales:{root:{translations:{button:{buttonText:'搜索文档',buttonAriaLabel:'搜索文档'},modal:{noResultsText:'没有找到相关页面',resetButtonTitle:'清空',displayDetails:'显示详情',backButtonTitle:'返回',footer:{selectText:'选择',navigateText:'切换',closeText:'关闭'}}}}}}}
  }
})
