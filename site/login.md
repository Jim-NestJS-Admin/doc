# 登录与个人中心

## 第一次登录，先认清自己在哪个空间

1. 在本机练习时使用 **default** 和初始化时设置的后台账号。共用电脑上把「记住账号密码」和「免登录」都留空。
2. 从右上角头像打开 **个人中心 → 个人资料**。对照登录账号和租户。左侧昵称可以和登录账号不同。
3. 点 **更换头像**，选一张测试图片，移动裁剪框。体验到这里就取消，头像应保持原样。

[![个人资料页的登录账号和更换头像入口](/images/guides/login-zh.png)](/images/guides/login-zh.png)

**做完后检查**　找不到业务菜单时，先核对登录租户。若在 platform 中，请退出并用网站所属租户登录。

## 登录后加载什么

输入租户编码和后台账号。管理端先处理登录验证，再用 `GET /admin/session/profile` 获取会话上下文，用 `GET /admin/session/menu` 构建菜单。切换当前组织后，重新检查菜单和列表范围。

「记住账号密码」里的密码由浏览器密码管理器保存和回填。「免登录」控制会话保持时间，点击天数切换，实际选项受服务端上限约束。取消勾选不会删除浏览器里已保存的密码。

## 修改个人信息

右上角头像进入个人中心。个人资料可上传并裁剪头像，修改昵称、姓名和联系方式。登录账号只读。账号安全中输入原密码和两次新密码，确认后需重新登录。第三方账号绑定见[平台接入](./integrations)。

## 排查登录问题

验证码失效时重新获取。登录成功却看不到数据时，核对租户和组织，再查[登录日志](./audit)。注册网站会员请走[会员入口](./members)。

## 为后台登录接入动态码

默认登录页没有动态码。项目提供 NestJS 验证接口，适合已在公司统一身份服务中绑定验证器的团队。开通前先确认所有后台账号都有可用的验证方式和恢复渠道，尤其是平台管理员。开启范围是全部后台租户，不影响独立会员登录。

**登录页提示“登录设置加载失败”怎么办？** 先检查后台服务或网络，恢复后在提示旁点 **重试**。无需刷新页面。读取设置前，登录按钮不可用，页面暂不请求图形验证码和第三方登录方式。若启用了动态码，请使用账号密码登录，即使从企微、钉钉或飞书跳回也一样。切换账号、租户或界面语言，或提交失败后，需要重新填写动态码和图形验证码。

下面的 `CompanyOtpService` 代表你自己的验证服务，需由公司模块导出。它负责限制有效时间、核对租户和用户、限制重试并保证同一动态码只能成功一次。请勿记录动态码。

```ts
import { Injectable } from '@nestjs/common'
import { LoginFactor } from './core/auth/login-factor.js'
import { CompanyOtpService } from './company/otp.service.js'

@Injectable()
export class CompanyFactor extends LoginFactor {
  constructor(private readonly otp: CompanyOtpService) { super() }
  verify(tenantId: string, userId: string, code: string) {
    return this.otp.consume({ tenantId, userId, code })
  }
}
```

在现有 `AuthModule.forRoot` 配置中追加 `loginFactor: CompanyFactor`，把提供验证服务的模块加入 `imports`。重启后刷新登录页，检查 `GET /admin/auth/tenant-hint` 中的 `secondFactor`。启用后输入密码、动态码和图形验证码。密码或动态码错误都计入登录失败次数，验证服务异常时不会签发会话。

启用时第三方登录不会签发新后台会话。已登录的会话继续沿用原来的有效期。本扩展不包含用户自助绑定、密钥托管或恢复码发放。

## 开发示例

获取本次会话的资料。只在本地调试器查看，不要把整份资料写进日志。

在已登录的管理端项目里使用。导入放在文件顶部，调用放在异步函数或 Vue 的 `<script setup>` 中。

```ts
import { api } from '@/api/client'

const { data } = await api.sessionProfile({})
console.log(data.tenant, data.currentOrg)
```

[查看接口与权限码](./api#login)
