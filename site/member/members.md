# 会员、登录入口与设备

## 给演示网站准备登录入口

1. 先[创建站点](../cms/sites)并绑定 `guide.example.com`。打开 **会员管理 → 登录设置 → 新增登录入口**，选择「网站」。
2. 入口名称填 `Guide Web`，入口编码填 `guide_web`。选择「示例官网」，再从「网站来源」选择对应域名。下拉框为空时先检查站点域名。
3. 区分「启用登录」与「允许新会员注册」。只接纳已有会员时关闭注册。练习时保留登录关闭，不填短信凭据，直接取消。

[![网站入口的站点、来源和注册开关](/images/guides/members-zh.png)](/images/guides/members-zh.png)

**做完后检查**　保存后编码、客户端和所属站点固定。需要接入 App 时，另外建一个移动应用入口。

## 给网站和 App 接入同一批会员

后台员工与网站会员分开管理。会员归属租户。同一会员可以在不同站点和终端登录，各入口分别建立会话。

1. 到「会员管理 → 登录设置」为网站创建入口，绑定站点并填写网站来源。给 App 另建入口，分别检查是否允许登录、是否允许新会员注册。
2. 配置短信服务时需要 Twilio 的 Account SID、令牌与发送方。使用微信时按终端配置 AppID 等参数，首次登录仍需验证手机号。联调前确认测试环境不会向真实用户发短信。
3. 网站以 `/web/member` 为前缀，App 使用 `/app/member`。先 POST `auth/options` 读取入口支持的方式。短信流程依次调用 `auth/challenge`、完成 ALTCHA、`auth/sms`、`auth/login`。微信走 `auth/wechat/start` 和 `auth/wechat`。

## 检查在线设备

在「会员列表」打开会员详情，核对登录方式和在线设备。只让 App 退出时选中对应的会话。用原 App 会话请求 `me/info` 应失败，网站会话仍可访问。禁用会员会使所有会话失效，恢复后需要重新登录。

## 开发示例

查看已配置的入口。这里统计入口数量，会员人数要在会员列表查看。

在已登录的管理端项目里使用。导入放在文件顶部，调用放在异步函数或 Vue 的 `<script setup>` 中。

```ts
import { api } from '@/api/client'

const { data } = await api.memberClientPage({
  body: { page: 1, size: 20 }
})
console.log(data.total)
console.table(data.list.map(({ code, channel }) => ({ code, channel })))
```

[查看接口与权限码](../reference/api#members)
