# WeCom, DingTalk and Feishu

## Configure employee sign-in

Open Third-party login settings from Messages and integrations → WeCom. There are separate tabs for WeCom, DingTalk and Feishu. Directory sync has its own settings.

1. Enter the provider's application identifiers, credentials and externally reachable HTTPS admin address. Register the callback addresses with the provider. Check both sign-in and account linking.
2. Verify and enable the provider. Check `GET /admin/social/login/options` for the current tenant.
3. Link an existing employee in their profile. Sign in from another browser session and check that it resolves to the same tenant and employee.

## Sync a WeCom directory

Check the parent organization, default role and sync scope in the WeCom application configuration. Start with an isolated test organization. Sync updates managed departments and employees. Deactivation can invalidate sessions and transfer pending tasks. Review sync history and check supervisor assignments separately. For recurring runs, use [schedules](./tasks).

[Requests and permissions](./api#integrations)
