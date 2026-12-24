# 多端接口开发

同一个站点会员可以同时使用网站和 App。分别维护会话，避免退出一端时误清另一端。

## 接入顺序

1. 先按[站点指南](../cms/sites)配置测试站点和语言。检查项目已启用 CMS 和会员模块。
2. 在[会员接口索引](../reference/api#members)分别查找 `/web/member` 和 `/app/member` 的登录、刷新与退出。遵守对应契约，不复用后台令牌。
3. 使用同一个测试会员分别登录。退出 App 后重新请求网站资料，网站应仍能读取。撤销对应设备后，旧刷新凭据应失效。

跨站点失败先检查站点标识和来源白名单。短信与微信真机需要单独配置和授权，见[会员指南](../member/members)。

## 微信登录和公众号测试号 {#wechat}

**已有公众号测试号？** 直接跳到[接收公众号回调](#official-account)。网站扫码登录需要微信开放平台的网站应用，小程序登录需要对应的小程序。三者各用自己的配置。员工登录见[企业微信扫码登录](../integration/wecom-login)。

### 先在本机跑通

在装好依赖的 `server` 目录执行。两组测试都走本机 HTTP，使用模拟数据，无需微信账号、域名、数据库或真实短信。

```bash
pnpm exec vitest run src/modules/member/service/wechat-login.spec.ts src/modules/integration/service/official-callback.spec.ts
```

测试通过后，网站能返回扫码链接，小程序只返回一次性 `state`。两端不能混用，换码失败后也不能重放。公众号能按原文回显，拒绝错误签名、错误接收者和过期请求，重复投递只标记一次。

### 接收公众号回调 {#official-account}

1. 准备一个测试业务租户和指向 Jim 后端的 HTTPS 域名。确认访问该域名时能解析到这个租户，或该租户就是默认租户。微信不会替你发送 Jim 的租户请求头。
2. 在服务端的私有环境配置中填好下表三项，重启后端。每个部署只接一个公众号。三项都留空即关闭，只填部分会阻止启动。
3. 在公众号测试号的接口配置中填 URL `https://api.example/admin/integration/official-account/callback`，把域名换成上一步的测试域名。Token 填与服务端完全相同的值，使用明文模式。无需填写 AppSecret。提交后，微信发起 GET 验证，Jim 原样返回 `echostr`。
4. 经允许后，用测试微信关注、发一条测试文本或取消关注。检查代理记录里的 POST 状态为 200，响应为 `success`。关闭代理对查询参数和正文的记录。Jim 不会自动回复。

| 服务端变量 | 填什么 |
| --- | --- |
| `WECHAT_MP_TOKEN` | 自行随机生成，3–32 位英文字母或数字，建议用满 32 位 |
| `WECHAT_MP_TENANT_ID` | 业务租户数字 ID，不能填平台租户 `0` 或租户编码 |
| `WECHAT_MP_ACCOUNT_ID` | 公众号原始 ID，即 XML 的 `ToUserName`，常以 `gh_` 开头，与 AppID 不同 |

仅接收 64 KiB 以内的明文文本、关注和取消关注 XML。签名不覆盖消息正文，因此只确认收件，不据此登录、写业务数据或外发消息。Redis 按租户保存去重摘要 10 分钟。返回 404 先查开关和租户，400 检查 Token、原始 ID、消息类型和服务器时钟（允许相差 5 分钟）。

### 网站扫码或小程序登录

1. 在**会员管理 → 登录设置**为两端分别[创建入口](./members)。网站应用登记授权回调域名，站点实现 `/member/wechat/callback` 页面。小程序配置合法请求域名，并给测试者开发或体验权限。
2. 由管理员在各自入口填写 AppID 和应用密钥。服务端需要 `INTEGRATION_MASTER_KEY`，启用入口前还必须配置短信通道。没有这些配置时先跑离线测试。密钥不要放到前端、截图或聊天中。
3. 每次请求携带 `X-Member-Tenant`（租户编码）和 `X-Member-Client`（入口编码）。网站的 `Origin` 要与登记的 HTTPS 来源一致，小程序加 `X-Member-Channel: mini`。先向对应前缀下的 `/options` 发 POST，确认 `data.wechat` 为 `true`。

| 渠道与前缀 | POST `/wechat/start` 后怎么做 | POST `/wechat` 的 JSON 字段 |
| --- | --- | --- |
| 网站 `/web/member/auth` | 打开 `data.url` 扫码，回调页核对 `state` 与发起时一致 | 回调的 `code` 和 `state` |
| 小程序 `/app/member/auth` | 保存 `data.state`，调用 `wx.login` | `wx.login` 的 `code` 和保存的 `state` |

`state` 仅有效 5 分钟，重试从 `/wechat/start` 开始。已绑定的会员会得到登录会话。出现 `requiresPhone: true` 表示还需验证手机号，测试范围未包含真实短信或账号变更时停在这里。

## 让会员读取帮助页和附件 {#private-help}

为每个站单独配置会员入口和分发密钥。站点与入口同编码，租户、入口、域名和密钥保留在可信服务端配置里。专用站点不设置公共内容代理。持有站点密钥的服务能读取所有已发布内容，因此不能把它交给浏览器。

本节演示脚本在源仓中。导出项目时，请在 `jim init` 预览和创建两次命令中都加上 `--with-examples`。

把 `server/examples/nuxt-member/private-help.ts` 放到站点服务端。正文和附件都调用 `privateHelp`，原样返回其状态与缓存头。

| 站点 GET 路径 | 调用 |
| --- | --- |
| `/private/help/:locale` | `privateHelp(config, authorization, locale)` |
| `/private/help/:locale/media/:id` | `privateHelp(config, authorization, locale, id)` |

每次先访问 `/web/member/me/info`，通过后仅读取固定的 help 正文或其 PNG。用会员令牌请求图片并在退出时释放对象地址、清空页面。匿名、他站同号会员和旧会话均应返回 401。撤回后用有效会员身份访问原地址应返回 404。按[双站点案例](../examples/multilingual#two-sites)复测。
