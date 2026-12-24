# 第三方登录与企微接入

## 选择登录教程 {#social-login}

<span id="platform-管理员扫码登录"></span><span id="配置员工登录"></span>先选你要接入的平台。每篇都从获取凭据开始，按步骤完成回调设置、账号绑定和登录验证。

| 分平台教程 | 企业 ID | 应用 ID | 应用密钥 |
| --- | --- | --- | --- |
| [企业微信扫码登录](./wecom-login) | CorpID | AgentId | Secret |
| [钉钉登录](./dingtalk-login) | CorpId | Client ID（AppKey） | Client Secret（AppSecret） |
| [飞书登录](./feishu-login) | tenant_key | App ID | App Secret |

**用 `platform` 登录的管理员只会看到企业微信。** 业务租户可分别配置三种登录方式。[企微能保存但绑定失败？](./wecom-login#troubleshooting)

## 查看配置记录

打开 **应用与授权 → 第三方登录**，保存后自动显示当前租户的配置。下图为业务租户示例。

[![企业微信已启用，钉钉和飞书未配置](/images/guides/integrations-zh.png)](/images/guides/integrations-zh.png)

- **未配置**时点「配置」，按对应教程获取凭据。
- **已启用**时点「前往账号安全」绑定本人账号。编辑原应用时密钥留空即可保留。更换企业或应用需重新填写密钥，有绑定时先处理绑定关系。
- **已停用**仍保留记录和绑定，可点「启用」重新验证。只读账号只能查看。

**找不到保存的记录？** 核对浏览器地址栏和租户。表单中的 HTTPS 地址只决定回调地址。「消息与接入 → 企业微信」单独管理通讯录和消息回调。

## 接收企业微信事件 {#wecom-callback}

1. 部署人员将 `WECOM_CORP_ID` 设为同一个企业 ID，准备一个能解析到测试租户的后端 HTTPS 域名。
2. 企微管理员打开自建应用的「设置 API 接收」，准备 Callback Token 和 EncodingAESKey。在 Jim 的**消息与接入 → 企业微信 → 企业微信配置**中填写企业 ID、应用 ID、挂载组织和后台地址。首次保存需要同时填写 Secret、Callback Token 和 EncodingAESKey。启用并保存。
3. 回到企微应用，使用相同的 Token 和 EncodingAESKey，填写 `https://api.example/admin/integration/callback`（替换域名），再提交验证。GET 验证通过说明 Jim 能验签并解密回显。POST 收到有效加密 XML 后返回 `success`，事件入箱等待处理。

真实事件可能触发通讯录更新或审批。只验证地址时停在 GET，先确认授权范围再订阅事件。实际消息投递另需确认接收人和内容。

网站会员登录、小程序和[公众号测试号回调](../member/clients#official-account)使用独立配置，见[微信接入指南](../member/clients#wechat)。

## 同步企业微信通讯录

在企业微信应用配置中核对挂载组织、默认角色和同步范围。先使用独立测试组织。同步会更新受管部门和员工，停用人员可能涉及会话失效和待办转交。同步后在「同步记录」查看结果，另行检查主管关系。需要周期执行时使用[定时任务](../system/tasks)。

## 在本机验证登录和企微回调

在装好依赖的 `server` 目录执行，无需准备企业、域名或密钥。

```bash
pnpm exec vitest run src/modules/integration/service/social-login-adapter.spec.ts src/modules/integration/service/wecom-offline.spec.ts
```

两组测试应全部通过。测试模拟平台响应，验证登录身份、凭据刷新和消息拒绝。本机 HTTP 测试还会验证企微 GET 回显和加密 XML 推送，拒绝过期签名，重复投递只入箱一次。不会发送消息或同步通讯录。

## 开发示例

读取租户的登录平台配置。排查入口时只查看启用状态，不要把响应复制到工单里。

在已登录的管理端项目里使用。导入放在文件顶部，调用放在异步函数或 Vue 的 `<script setup>` 中。

```ts
import { api } from '@/api/client'

const { data } = await api.socialConfigList({})
console.table(data.list.map(({ platform, enabled }) => ({ platform, enabled })))
```

[查看接口与权限码](../reference/api#integrations)
