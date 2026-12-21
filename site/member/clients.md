# 多端接口开发

同一个站点会员可以同时使用网站和 App。分别维护会话，避免退出一端时误清另一端。

## 接入顺序

1. 先按[站点指南](../cms/sites)配置测试站点和语言。检查项目已启用 CMS 和会员模块。
2. 在[会员接口索引](../reference/api#members)分别查找 `/web/member` 和 `/app/member` 的登录、刷新与退出。遵守对应契约，不复用后台令牌。
3. 使用同一个测试会员分别登录。退出 App 后重新请求网站资料，网站应仍能读取。撤销对应设备后，旧刷新凭据应失效。

跨站点失败先检查站点标识和来源白名单。短信与微信真机需要单独配置和授权，见[会员指南](../member/members)。

## 让会员读取帮助页和附件 {#private-help}

为每个站单独配置会员入口和分发密钥。站点与入口同编码，租户、入口、域名和密钥保留在可信服务端配置里。专用站点不设置公共内容代理。持有站点密钥的服务能读取所有已发布内容，因此不能把它交给浏览器。

本节演示脚本在源仓中。导出项目时，请在 `jim init` 预览和创建两次命令中都加上 `--with-examples`。

把 `server/examples/nuxt-member/private-help.ts` 放到站点服务端。正文和附件都调用 `privateHelp`，原样返回其状态与缓存头。

| 站点 GET 路径 | 调用 |
| --- | --- |
| `/private/help/:locale` | `privateHelp(config, authorization, locale)` |
| `/private/help/:locale/media/:id` | `privateHelp(config, authorization, locale, id)` |

每次先访问 `/web/member/me/info`，通过后仅读取固定的 help 正文或其 PNG。用会员令牌请求图片并在退出时释放对象地址、清空页面。匿名、他站同号会员和旧会话均应返回 401。撤回后用有效会员身份访问原地址应返回 404。按[双站点案例](../examples/multilingual#two-sites)复测。
