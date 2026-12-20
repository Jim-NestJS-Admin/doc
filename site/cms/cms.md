# 在 Nuxt 中读取站点内容

以一个英文文章站为例。CMS 管理文章和菜单，Nuxt 决定页面路由、组件和样式。

## 准备站点

1. 在语言管理启用 `en`。创建站点 `studio`，把 `en` 加入支持语言并设为默认语言。
2. 在内容工作台创建编码为 `article` 的列表模型，填写文章并提交发布。开启审核的站点要等审批通过。
3. 在「审核与分发」生成该站点的分发密钥。将它保存在 Nuxt 私有运行时配置 `cmsKey`，服务地址保存在 `cmsBaseUrl`。在 `nuxt.config.ts` 的 `runtimeConfig` 中声明这两个字段，部署时分别传入 `NUXT_CMS_KEY` 和 `NUXT_CMS_BASE_URL`。不要放入 `public`。

找到「站点分发密钥」。图中示例站 `guide` 尚未启用密钥，面板展示的是 `v1` 路径。下面的动态模型示例使用 `v2`、站点 `studio` 和语言 `en`，请用你自己的站点编码和该站点的密钥。

[![站点分发密钥未启用时的示例地址](/images/guides/delivery-zh.png)](/images/guides/delivery-zh.png)

## 从服务端读取文章

```ts
// server/api/articles.get.ts
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  return $fetch('/open/v2/studio/en/contents', {
    baseURL: config.cmsBaseUrl,
    headers: { Authorization: 'Bearer ' + config.cmsKey },
    query: { type: 'article', page: 1 }
  })
})
```

页面用 `useFetch('/api/articles')` 访问自己的服务端路由。上例透传接口响应，接入时先核对返回结构。前端只取页面需要展示的数据。

## 选择接口

| 路径，均为 GET | 用途 |
| --- | --- |
| `/open/v2/studio/en/contents?type=article` | 已发布文章 |
| `/open/v2/studio/en/contents/welcome` | 路径为 welcome 的文章 |
| `/open/v2/studio/en/single/home` | 首页单例 |
| `/open/v2/studio/en/menus/header` | 页头菜单，页脚用 footer |

检查 `requestedLocale` 与实际 `locale`，识别是否发生缺译回退。缓存按站点、请求语言和路径隔离。审核中的新稿不应替换已发布内容。详见[内容审核](../cms/approval)。
