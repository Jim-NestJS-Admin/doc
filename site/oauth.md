# OAuth、SSO 与授权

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
3. 在「个人中心 → 我的授权」查看并按需撤销测试授权。用该授权的旧访问令牌和刷新令牌检查失效结果。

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

这项检查不会延长后台空闲时间。它只适用于仅身份 SSO 应用。接入应用若只在登录时检查一次，自己的 Cookie 仍能保持登录。此版本没有向各应用主动发送退出通知。

## 需要操作业务数据时

按应用实际用途申请范围。无人值守的调用使用服务账号，单独分配组织和角色。身份登录不会自动授予业务接口权限。调用工具还要检查 [MCP 设置](./mcp)。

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

[查看接口与权限码](./api#oauth)
