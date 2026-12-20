# WeCom, DingTalk and Feishu

## Find Feishu sign-in without connecting a provider

1. Use a business tenant with integration access. Open **消息与接入 → 企业微信**. This menu also hosts DingTalk and Feishu sign-in.
2. Choose **External sign-in settings** above the list. Switch between WeCom, DingTalk and Feishu. Each tab needs its own application credentials.
3. Check which environment the HTTPS address points to. Close the dialog without validation, saving or scheduling a sync.

[![The three provider tabs in external sign-in settings](/images/guides/integrations-en.png)](/images/guides/integrations-en.png)

**Check your result.** Sign-in and importing directory members are separate actions. For sign-in alone, configure the provider and have staff link their accounts from their profile. Skip directory sync.

## Configure employee sign-in

Open Third-party login settings from Messages and integrations → WeCom. There are separate tabs for WeCom, DingTalk and Feishu. Directory sync has its own settings.

1. Enter the provider's application identifiers, credentials and externally reachable HTTPS admin address. Register the callback addresses with the provider. Check both sign-in and account linking.
2. Verify and enable the provider. Check `GET /admin/social/login/options` for the current tenant.
3. Link an existing employee in their profile. Sign in from another browser session and check that it resolves to the same tenant and employee.

## Sync a WeCom directory

Check the parent organization, default role and sync scope in the WeCom application configuration. Start with an isolated test organization. Sync updates managed departments and employees. Deactivation can invalidate sessions and transfer pending tasks. Review sync history and check supervisor assignments separately. For recurring runs, use [schedules](../system/tasks).

## Developer example

Read the tenant’s provider settings. Inspect enabled states locally and avoid copying the response to a support ticket.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.socialConfigList({})
console.table(data.list.map(({ platform, enabled }) => ({ platform, enabled })))
```

[Requests and permissions](../reference/api#integrations)
