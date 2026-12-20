# Members and devices

## Prepare a sign-in client for a website

1. [Create a site](../cms/sites) with `guide.example.com` first. Go to **会员管理 → 登录设置 → Add login client** and choose Website.
2. Use `Guide Web` and `guide_web` for the name and code. Select 示例官网, then choose its domain under Website origin. An empty list usually means the site needs a bound domain.
3. To admit existing members only, leave registration off. For practice, keep sign-in off, leave SMS credentials empty and cancel.

[![Website client, site, origin and registration controls](/images/guides/members-en.png)](/images/guides/members-en.png)

**Check your result.** The code, client type and site are fixed after saving. Create a separate client for a mobile app.

## Share a membership across web and app

Members belong to a tenant and have a separate identity from admin users. Each site and client establishes its own session.

1. Under Member management → Login settings, create a web entry with its site and allowed origin. Create a second entry for the app. Check login and new registrations independently.
2. SMS uses a Twilio Account SID, token and sender. Configure the WeChat AppID for the appropriate client. First-time WeChat users also verify a phone number. Use a test setup that cannot message real customers.
3. Use `/web/member` for web or `/app/member` for app. POST to `auth/options` to discover methods. For SMS, call `auth/challenge`, solve ALTCHA, then call `auth/sms` and `auth/login`. WeChat uses `auth/wechat/start` and `auth/wechat`.

## Verify device isolation

Open a member in the member list. Check linked identities and active devices. Revoke just the app session. Its next `me/info` request should fail while the website session still works. Disabling the member revokes every session. Re-enabling requires a fresh login.

## Developer example

Count configured sign-in clients. Use the members list to count people.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.memberClientPage({
  body: { page: 1, size: 20 }
})
console.log(data.total)
console.table(data.list.map(({ code, channel }) => ({ code, channel })))
```

[Requests and permissions](../reference/api#members)
