# OAuth、SSO 与授权

## 客户端撤权

从 `/oauth/.well-known/openid-configuration` 读取 `revocation_endpoint`。公共客户端发送表单编码的 POST 请求，传入自身的 `client_id`、作为 `token` 的刷新令牌和 `token_type_hint=refresh_token`。机密客户端按登记方式认证。令牌不要出现在 URL 和日志中。

这条路径使用不透明的刷新令牌，不支持直接提交结构化的访问 JWT。只有访问令牌时，用户可以在个人中心撤销对应授权。随后用旧访问令牌请求 `/mcp`，应被拒绝，原刷新令牌也无法换新。仅凭撤权请求成功无法证明授权曾经存在。

## 看懂回调地址再接入登录

1. 在测试租户打开 **应用与授权 → OAuth 应用 → 新增 SSO 应用**。给应用起名 `Guide Portal`。
2. 假设测试站点的后端处理地址是 `https://guide.example.com/callback`，就把完整地址填入「回调地址」，一行一个。实际接入请换成自己的地址。
3. 对照接入系统的 `redirect_uri`，故意在纸面示例末尾加一个 `/`，看出差异后关掉弹窗。练习不生成密钥，不保存。

[![仅身份应用的名称、认证方式和回调地址](/images/guides/oauth-zh.png)](/images/guides/oauth-zh.png)

**做完后检查**　正式接入前确认接收回调的路由已实现，认证方式与客户端相符。只在服务端保管客户端密钥。

## 给另一个系统接入单点登录

到「应用与授权 → OAuth 应用」新增 SSO 应用。只需识别登录用户时使用仅身份模式。登记测试系统完整的回调地址，包含协议、域名、端口和路径。

1. 从测试系统发起授权。检查确认页显示的应用与范围，完成回调，在测试系统核对当前身份。
2. 保持后台会话，再从测试系统发起登录，检查是否可沿用已有身份。登录回调失败时逐字核对登记地址，在「授权审计」查对应事件。
3. 在「个人中心 → 我的授权」查看并按需撤销测试授权。用原访问令牌再次读取身份，确认授权已失效。仅请求 `openid` 的身份应用不会收到刷新令牌。

### 什么时候需要重新登录

假设门户已经完成登录，后台还开着一个管理页面。用测试账号分别检查下面几种情况。

| 后台发生的事 | 门户的处理 |
| --- | --- |
| 正常刷新后台登录凭据 | 同一个后台会话和版本仍有效，门户可继续读取身份。 |
| 切换组织并更新了会话版本 | 旧访问令牌请求 `/oauth/userinfo` 得到 401。结束本地会话，重新发起登录，不能沿用原组织的身份校验结果。 |
| 管理员让该会话下线 | 即使门户自己的 Cookie 还没过期，下次身份检查也会失败。 |
| 用户同意授权后、门户用授权码换令牌前，该会话失效 | `/oauth/token` 返回 400 和 `invalid_grant`。不要重试同一个授权码，重新发起登录。 |

仅在门户中操作不会延长后台的空闲时限。后台登录过期时，门户需要引导用户重新登录。

## 后台退出后让接入应用结束会话

用同一个后台会话登录应用 A、B；在另一个浏览器单独登录应用 C。退出第一个浏览器里的后台。A、B 下次请求 `/oauth/userinfo` 会得到 401，C 仍能读取身份。切换组织导致会话版本变更、会话超时或被管理员下线时，也要重新登录。旧版本签发的身份授权没有会话绑定，升级后需要重新登录。

在应用服务端处理受保护请求前调用下面的检查。传入受信任的 HTTPS 签发方地址、该用户在服务端保存的访问令牌，以及验证过的 ID Token 中的 `sub`。返回 false 时销毁应用会话、清除应用 Cookie 并重新登录。探测超时或服务异常时暂停本次访问并提示稍后重试。

```ts
async function checkSession(issuer: URL, accessToken: string, expectedSub: string) {
  const response = await fetch(new URL('/oauth/userinfo', issuer), {
    headers: { Authorization: 'Bearer ' + accessToken },
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(3000)
  })
  if (response.status === 401) return false
  if (!response.ok) throw new Error('UserInfo unavailable')
  const identity = await response.json()
  return typeof expectedSub === 'string' && !!expectedSub && identity.sub === expectedSub
}
```

这项检查不会延长后台空闲时间。它只适用于仅身份 SSO 应用。接入应用若只在登录时检查一次，自己的 Cookie 仍能保持登录。需要立即通知接入方时，配置下方的后台退出回调。

## 需要操作业务数据时

按应用实际用途申请范围。无人值守的调用使用服务账号，单独分配组织和角色。身份登录不会自动授予业务接口权限。调用工具还要检查 [MCP 设置](../mcp/mcp)。

## 开发示例

列出应用，核对登记记录的数量。登录是否成功要去授权审计确认。

在已登录的管理端项目里使用。导入放在文件顶部，调用放在异步函数或 Vue 的 `<script setup>` 中。

```ts
import { api } from '@/api/client'

const { data } = await api.oauthClientPage({
  body: { page: 1, size: 20 }
})
console.log(data.total)
```

[查看接口与权限码](../reference/api#oauth)

## 退出所有 SSO 应用

1. 在两个设备上用同一租户账号分别登录身份应用 A 和 B，先检查两个应用的 `/oauth/userinfo` 都返回 200。
2. 进入「个人中心 → 我的授权 → 退出所有 SSO 应用」，先取消一次，两个应用应仍可用。再次点击并确认。提示显示撤销的授权条数，同一应用可以有多条。
3. 两个应用再次校验身份都应收到 401，接入应用应销毁本地会话。后台、其他租户和业务 MCP 授权保持有效。

接口为 `POST /admin/oauth/grant/sign-out-apps`，携带新的 Idempotency-Key。仅靠本地 Cookie 或离线 ID Token 的应用不会立即退出。请按上文在服务端校验身份。

## 让应用收到退出通知

在后端环境中把示例键替换为已登记的客户端 ID。地址须与应用的一个登录回调同源，使用公网 HTTPS，不能带查询参数、片段或用户信息。最多配置 32 项，仅身份应用可用。

```dotenv
OAUTH_LOGOUT_TARGETS='{"client-id":"https://app.example/sso/logout"}'
```

应用需要接收表单 POST 的 `logout_token`，按 [OIDC 后台退出规范](https://openid.net/specs/openid-connect-backchannel-1_0.html) 验签并核对签发者、受众、有效期、事件和唯一标识，拒绝重放。按签发者和 sub 清理本地会话，成功返回 200 或 204。

### 退出后，如何知道应用收到了通知

执行迁移 `1814906215552` 后，在 **个人中心 → 我的授权** 退出 SSO 应用，再点 **退出投递记录**。可刷新查看本人最近 50 条通知、尝试次数和下次重试时间。没有配置退出地址的应用不会出现投递记录，仍须通过 userinfo 核验会话。

- 撤销授权和登记通知在同一事务中完成。每个目标应用只登记一次，事务提交后首次发送。撤销数量不能用作送达数量。
- 回调失败时查 `sso.logout.failed`。后台每 15 秒扫描，依次延迟 30 秒、2 分钟、8 分钟，首发加重试最多 4 次。一次认领租约为 60 秒。接收方须能重复处理退出。
- 已有新身份授权时停止旧通知。地址发生变化时停止投递，检查应用配置。投递失败不会恢复旧授权。

```ts
const { data } = await api.oauthLogoutDeliveries({})
const failed = data.list.filter(item => item.state === "failed")
```
