# DingTalk sign-in

Use a **business tenant**. The `platform` tenant offers WeCom only. Have an existing Jim employee account and a matching DingTalk organization member ready.

## 1. Find the company ID, application ID and secret

Open the [DingTalk developer console](https://open-dev.dingtalk.com/) and select your organization. Go to **Application development → Internal applications**. If needed, create an app with a name and description and open its details.

| Jim field | Where to look in DingTalk | Copy |
| --- | --- | --- |
| Company ID | Organization avatar at the top right → organization information | `CorpId` |
| Application ID | App details → Basic information → Credentials and basic information | `Client ID`, formerly `AppKey` |
| Application secret | Reveal the value on the same page after verification | `Client Secret`, formerly `AppSecret` |

**Do not use AgentId for Application ID.** Use the Client ID and secret of the same internal app. Only paste the secret into the protected Jim settings page.

## 2. Configure permissions and redirects

1. Under **Development configuration → Permissions**, check `open_app_api_base` and `Contact.User.Read`. Jim also looks up the company member’s `userid` by `unionId`. Check the access required by that operation and include the test member in its scope. Grant only the required permissions.
2. Go to **Development configuration → Security settings → Redirect URLs**. Older consoles may show **DingTalk login and sharing**. Append both entries below. Keep existing entries. Substitute your admin host and preserve the query strings.
3. Publish the app version as required in version management and include the test employee. Wait for any administrator approvals. See [DingTalk credentials, sign-in permissions and redirects](https://help.aliyun.com/zh/agentidentity/configure-dingtalk-as-the-identity-provider-for-the-user-pool).

| Purpose | Example |
| --- | --- |
| Link account | `https://admin.example.com/?social=dingtalk&flow=bind` |
| Sign in | `https://admin.example.com/?social=dingtalk&flow=login` |

## 3. Enable DingTalk in Jim

1. Check that the admin HTTPS origin is listed in `AUTH_ADMIN_ORIGINS`, that `/admin` on the same site reaches the backend and that `INTEGRATION_MASTER_KEY` is set (64 hex digits). Preserve the existing key.
2. Sign in to the business tenant. Open **Apps and access → Third-party sign-in → DingTalk → Configure**. Enter the three values from step 1 and the actual origin, for example `https://admin.example.com`.
3. Compare both generated URLs with DingTalk. Enable sign-in, choose **Verify and save** and check that DingTalk shows **Enabled**.

## 4. Link and test

1. Open **My profile → Account security → Linked accounts** and choose **Link** beside DingTalk. Scan the code in the dialog as a member of the selected company and check for **Linked**.
2. In a private window, enter the same business tenant code and select DingTalk. Scan the code in the sign-in panel and verify the Jim account.

## Troubleshooting

- **No DingTalk option.** Check the tenant, enabled state and mandatory second-factor policy.
- **Redirect mismatch.** Compare both complete URLs, including the port, trailing slash and `flow` value.
- **Saved but cannot link.** Check the organization, signed-in member, app availability and the permission to look up a company user by `unionId`. Saving only checks the app credentials.

[Back to third-party sign-in](./integrations#social-login)
