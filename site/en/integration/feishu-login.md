# Feishu sign-in

Use a Jim **business tenant**, an existing employee account and a Feishu custom app for your organization. The `platform` tenant offers WeCom only.

## 1. Find the application ID and secret

Open the [Feishu developer console](https://open.feishu.cn/app). Select the organization and open its custom app. If needed, create a custom app with a name, description and icon.

Under **Basic information → Credentials and basic information → App credentials**, copy the `App ID` and reveal the `App Secret` for the same application. Enter the secret only on the protected Jim settings page.

| Jim field | Value from Feishu |
| --- | --- |
| Company ID | `data.tenant_key` from step 2 |
| Application ID | `App ID`, usually starting with `cli_` |
| Application secret | `App Secret` |

## 2. Find the company ID (tenant_key)

1. Sign in to [Feishu API Explorer](https://open.feishu.cn/api-explorer?from=guide). Select the same app and organization. For a test organization, use its test app version and member identity.
2. Find [Get User Information](https://open.feishu.cn/document/server-docs/authentication-management/login-state-management/get). Check that the endpoint is `GET /open-apis/authen/v1/user_info`.
3. Select the user identity option (`user_access_token`), authorize as a member of the target organization and run the request.
4. In a successful response, open `data` and copy only the value of **tenant_key**. Keep the response and tokens private. An individual’s `open_id` is a different field. See the [API Explorer guide](https://open.feishu.cn/document/tools-and-sdks/api-explorer-guide).

In the example below, the value to copy is `demo_tenant_key`. Use the actual value from your response.

```json
{ "code": 0, "data": { "tenant_key": "demo_tenant_key" } }
```

## 3. Register both redirect URLs

Open **Development configuration → Security settings → Redirect URLs** in the Feishu app. Append both addresses below, replacing the sample host and keeping the query strings. In version management, include your test member in the available scope and publish the app version as required. See [Feishu authorization codes](https://open.feishu.cn/document/common-capabilities/sso/api/obtain-oauth-code).

| Purpose | Example |
| --- | --- |
| Link account | `https://admin.example.com/?social=feishu&flow=bind` |
| Sign in | `https://admin.example.com/?social=feishu&flow=login` |

## 4. Enable Feishu in Jim

1. Verify that the admin HTTPS origin is listed in `AUTH_ADMIN_ORIGINS`, that `/admin` on the same site reaches the backend and that `INTEGRATION_MASTER_KEY` is configured (64 hex digits). Preserve the existing key.
2. Sign in to the business tenant. Open **Apps and access → Third-party sign-in → Feishu → Configure**. Enter the three values from the table and your admin origin, for example `https://admin.example.com`.
3. Check both callback URLs. Enable sign-in, choose **Verify and save** and confirm that Feishu shows **Enabled**.

## 5. Link and test

1. Go to **My profile → Account security → Linked accounts** and choose **Link** next to Feishu. Scan the code in the dialog as a member of the organization used in step 2. After mobile confirmation, the current tab completes Feishu authorization and returns to Jim. Check for **Linked**.
2. In a private window, enter the same tenant code and choose Feishu. Scan the code in the sign-in panel and check the Jim account after authorization.

## Troubleshooting

- **Saved but identity verification failed.** Saving checks App ID and App Secret. Linking also checks `tenant_key` and uses `open_id` to identify the member. Check the user’s active organization and app environment.
- **Linking works but sign-in does not redirect.** Check both `flow=bind` and `flow=login` URLs and verify that the changes took effect.
- **No Feishu option.** Check the business tenant, enabled state and mandatory second-factor policy.

[Back to third-party sign-in](./integrations#social-login)
