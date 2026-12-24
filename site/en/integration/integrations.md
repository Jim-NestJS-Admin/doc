# Third-party sign-in and WeCom integrations

## Choose a sign-in guide {#social-login}

<span id="sign-in-to-platform-with-a-wecom-qr-code"></span><span id="configure-employee-sign-in"></span>Each guide covers finding credentials, registering callbacks, linking an account and testing sign-in.

| Guide | Company ID | Application ID | Application secret |
| --- | --- | --- | --- |
| [WeCom QR sign-in](./wecom-login) | CorpID | AgentId | Secret |
| [DingTalk sign-in](./dingtalk-login) | CorpId | Client ID (AppKey) | Client Secret (AppSecret) |
| [Feishu sign-in](./feishu-login) | tenant_key | App ID | App Secret |

**Administrators in `platform` only see WeCom.** Business tenants can configure each provider independently. [WeCom saved but linking failed?](./wecom-login#troubleshooting)

## View saved apps

Open **Apps and access → Third-party sign-in**. After saving, the page refreshes the current tenant’s settings. This screenshot shows an example business tenant.

[![WeCom is enabled. DingTalk and Feishu are not configured.](/images/guides/integrations-en.png)](/images/guides/integrations-en.png)

- **Not configured** — Choose **Configure** and follow the provider guide to find the credentials.
- **Enabled** — Choose **Go to Account security** to link your account. Leave the secret blank when editing the same app to keep it. Changing the company or application requires a new secret and removal of existing links.
- **Disabled** — Jim retains the settings and account links. Choose **Enable** to verify the app again. Read-only users can view the record.

**Cannot find a saved app?** Check the address bar and the current tenant. The HTTPS field controls callbacks. **Messages and integrations → WeCom** lists directory and message integrations separately.

## Receive WeCom events {#wecom-callback}

1. Set `WECOM_CORP_ID` to the same enterprise ID. Prepare an HTTPS API hostname that resolves to the test tenant.
2. In the WeCom app, open the API message reception settings and prepare the Callback Token and EncodingAESKey. In Jim, open **Messages and integrations → WeCom → WeCom settings**. Fill in the enterprise ID, application ID, parent organization and admin origin. The first save requires the Secret, Callback Token and EncodingAESKey together. Enable and save the configuration.
3. Back in WeCom, use the same Token and EncodingAESKey. Enter `https://api.example/admin/integration/callback` with your own API host and submit. A successful GET confirms Jim can verify and decrypt the challenge. A valid encrypted XML POST returns `success` and queues the event.

Real events can trigger directory changes or approvals. To verify only the URL, stop after the GET check. Review the scope before subscribing. Confirm the recipient and content separately before sending a real notification.

Website members, mini programs and [Official Account tests](../member/clients#official-account) have separate settings. See the [WeChat guide](../member/clients#wechat).

## Sync a WeCom directory

Check the parent organization, default role and sync scope in the WeCom application configuration. Start with an isolated test organization. Sync updates managed departments and employees. Deactivation can invalidate sessions and transfer pending tasks. Review sync history and check supervisor assignments separately. For recurring runs, use [schedules](../system/tasks).

## Test sign-in and WeCom callbacks locally

Run this in `server` after installing dependencies. You need no organization, domain or credentials.

```bash
pnpm exec vitest run src/modules/integration/service/social-login-adapter.spec.ts src/modules/integration/service/wecom-offline.spec.ts
```

Both suites should pass. They simulate provider replies for staff identity, credential refresh and message rejection. Local HTTP requests also verify the WeCom GET challenge and encrypted XML delivery, reject stale signatures and record a repeated delivery once. The tests send no messages and do not sync a directory.

## Developer example

Read the tenant’s provider settings. Inspect enabled states locally and avoid copying the response to a support ticket.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.socialConfigList({})
console.table(data.list.map(({ platform, enabled }) => ({ platform, enabled })))
```

[Requests and permissions](../reference/api#integrations)
