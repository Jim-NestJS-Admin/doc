# 请求与权限

以内容工作台的站点下拉框为例。管理端调用生成的 `api.cmsSitePage`，开发代理将请求转发到 NestJS 的 `POST /admin/cms/site/page`。

在站点管理搜索 `guide`，打开浏览器网络面板，找到 `site/page`。将响应的 `data.list` 和表格逐行比对。看得到行却没有编辑按钮时，接着查操作权限。

[![站点列表中的示例官网及默认语言](/images/guides/sites-zh.png)](/images/guides/sites-zh.png)

## 先确定调用方

| 路径 | 用途 |
| --- | --- |
| `/admin` | 后台操作员、租户与组织上下文 |
| `/web`、`/app` | 会员网站和移动端 |
| `/open` | 面向外部系统的接口，包括 CMS 分发 |

网站展示文章时走分发接口。后台操作员的会话只用于管理端。会员身份与后台角色分开维护。

## 再确定能读什么

1. 端点检查登录和动作权限。页面按钮使用同一接口对应的权限码。
2. 服务端从请求上下文取租户。查询通过 `TenantRepositoryFactory` 限定范围，不接受前端指定的数据归属。
3. 资源按自身的数据范围和字段策略投影返回值。列表、详情、导出都要分别检查。

## 排查空列表

先在浏览器确认接口是否成功。若成功但列表为空，用同一账号核对租户、当前组织和查询条件。若只有菜单缺失，再分别检查套餐、角色和菜单缓存。不要为了看见数据直接放开租户过滤。

## 开发示例

查询站点 `guide`，对照网络面板和列表总数。传入关键字即可，服务端从当前会话确定租户。

在已登录的管理端项目里使用。导入放在文件顶部，调用放在异步函数或 Vue 的 `<script setup>` 中。

```ts
import { api } from '@/api/client'

const { data } = await api.cmsSitePage({
  body: { page: 1, size: 10, keyword: 'guide' }
})
console.log(data.total)
```
