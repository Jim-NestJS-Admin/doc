<script setup>
import ModuleMap from './.vitepress/theme/ModuleMap.vue'
</script>

# 功能地图

选择一类任务，沿一条分支往下读。点击步骤就能打开教程，也可以[直接查模块索引](#directory)。

<ModuleMap />

**第一次看操作图**　点击教程里的截图可在当前页预览。用工具栏缩放，按左右方向键切换同页截图，按 Esc 关闭。截图来自独立测试环境，里面的账号、站点和单据都是示例。先用测试租户跟着做。遇到共享设置、外部服务或发布操作，先停在预览或取消。只想学操作可以跳过「开发示例」，接入代码前先看[管理端客户端的生成方式](./contracts)。

## 认识项目 {#directory}

- [连接 MCP 开发](./connect)
- [项目介绍与能力](./overview)
- [技术栈与运行依赖](./stack)
- [选型与五个应用场景](./why)
- [本地启动](./start)
- [第一次改代码](./first-change)

## 系统配置操作指南

- [字典管理与系统参数](./settings)
- [编码规则与用途配置](./numbering)
- [模块配置与修改历史](./page-settings)

## 上手与开发

- [请求与权限](./architecture)
- [布局、路由与多语言](./frontend)
- [业务页面与源码](./views)
- [CRUD 与订单示例](./crud)
- [代码生成](./codegen)
- [初始化与供应商准入](./starter)
- [同步接口](./contracts)

## 账号与组织

- [登录与个人中心](./login)
- [租户、套餐与配额](./tenant)
- [组织、角色与字段权限](./access)
- [会员、登录入口与设备](./members)

## 业务与协作

- [表单设计与提交记录](./forms)
- [流程设计与审批工作台](./workflow)
- [实战：采购多表单审批](./node-forms)
- [站内信与审批待办](./inbox)
- [文件、预览与存储](./files)
- [多站点、语言与菜单](./sites)
- [Nuxt 内容分发](./cms)
- [CMS 单据审批](./approval)

## 应用与集成

- [企微、钉钉与飞书](./integrations)
- [OAuth、SSO 与授权](./oauth)
- [首次 MCP 查询与确认](./mcp)
- [接入业务资源](./mcp-development)
- [AI 草稿、模板与用量](./ai)

## 运维与排错

- [定时任务与队列](./tasks)
- [WebSocket 实时通信](./realtime)
- [日志与故障定位](./audit)
- [环境配置与健康检查](./runtime)
- [测试与排错](./testing)
- [接口速查](./api)
