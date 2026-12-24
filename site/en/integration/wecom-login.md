# WeCom QR sign-in

Expect two scans on the first setup. **Link your existing Jim account first, then test sign-in in a fresh session.** If WeCom already shows **Enabled**, [start with account linking](#bind).

We verified sign-in with the `platform` tenant. Business tenants can follow the same steps. Keep one administrator window signed in with a password, and use a WeCom member account in the app’s visible scope. The illustrations use redacted screenshots or sample data.

## 1. Find the company ID, application ID and secret

Sign in to the [WeCom admin console](https://work.weixin.qq.com/wework_admin/frame) as an administrator. Select the company that owns the app.

| Jim field | Where to find the value |
| --- | --- |
| Company ID | In **My company → Company information**, scroll to the bottom and copy the company ID (`CorpID`). |
| Application ID | Open **App management → Internal apps**. Select the app and copy its numeric `AgentId`. |
| Application secret | Select **View** next to **Secret** in the same app. Complete verification. If WeCom sends a notification, open it in the mobile client. Paste the value only into the protected Jim HTTPS page. |

If needed, create an internal app, give it a name and icon, and include yourself in its visible scope. Keep an existing app and secret if available.

**Company ID** appears at the bottom of My company. These redacted illustrations show the Chinese console.

![Company ID at the bottom of My company](/images/guides/wecom-corp-id.png)

**AgentId and Secret** are on the same app page. The highlighted link opens the secret verification flow.

![AgentId and the View link beside Secret](/images/guides/wecom-agent-secret.png)

## 2. Set the callback domain and trusted IP

In the same internal app, open **WeCom authorized sign-in → Web → Set callback domain**. If you open Jim at `https://admin.example.com`, enter only `admin.example.com` and select **Save**.

![The Web callback field (授权回调域) accepts a host and a non-default port](/images/guides/wecom-web-domain.png)

| Setting | Example from the local test | Purpose |
| --- | --- | --- |
| WeCom → Web → Callback domain | `127.0.0.1:8852` | Allows the browser to return to Jim |
| Jim → Third-party sign-in → Admin HTTPS address | `https://127.0.0.1:8852` | Generates the linking and sign-in URLs |
| WeCom → Trusted IPs | Public outbound IP used by the Jim server | Allows the server to look up the member |
| WeCom → API message reception → URL, if needed | `https://receiver.example.com/admin/integration/callback` | Lets WeCom verify a publicly reachable receiver |

`8852` was our test port. Use this example on the same computer only if WeCom accepts the loopback domain and the browser trusts the HTTPS certificate. Use the same host throughout. Switching between `localhost` and `127.0.0.1` changes the origin. Use your own HTTPS site in production.

### Set the trusted IP {#trusted-ip}

Open **App details → Developer interfaces → Trusted IPs → Configure**. If the field is editable, keep existing entries, add the server’s public outbound IP, save and [continue to Jim](#save). Ask your network administrator which gateway handles WeCom traffic, especially with a VPN, proxy or multiple gateways. Avoid private, loopback and tunnel server addresses.

**If the field is disabled**, complete one of the checks WeCom offers. Saving the Web callback domain alone may leave this field locked.

![WeCom offers a trusted domain or a message receiver URL before unlocking trusted IPs](/images/guides/wecom-trusted-ip.png)

**If you control a company website**, choose **Set trusted domain** (设置可信域名). Use the upper OAuth 2.0 field for a domain whose ICP filing belongs to your company or an affiliated entity. Leave the JS-SDK field blank for QR sign-in alone. Choose **Request domain verification** (申请校验域名). Place the verification file unchanged at the website root, confirm public access and finish verification. Return to Trusted IPs and add the outbound IP. [Tencent domain verification guide](https://ioa.cloud.tencent.com/support/144107870018998272/)

**If you lack a suitable website** and WeCom offers **Set message receiver URL**, follow [the verification steps from our test](#receiver). If the console requires a matching or affiliated ICP filing, satisfy that requirement first. A temporary tunnel only provides a public endpoint.

## 3. Save the app in Jim

<span id="save"></span>

1. Check that `AUTH_ADMIN_ORIGINS` includes the admin HTTPS origin and that `/admin` reaches the backend on that origin. Store the 64-digit hexadecimal `INTEGRATION_MASTER_KEY` persistently. Keep the existing key across restarts.
2. Sign in with a password in the target tenant. Open **Apps and access → Third-party sign-in → WeCom → Configure**. Choose **Edit** for an existing record. **Messages and integrations → WeCom** manages directory sync and events separately.
3. Enter the `CorpID`, numeric `AgentId` and matching `Secret` from step 1. Use the browser’s HTTPS origin without `/#/login`. Turn on **Enable sign-in** and select **Verify and save**.

**Check the saved record.** Look for **Enabled** and both generated addresses. Jim uses `flow=bind` to link accounts and `flow=login` to sign in. Keep both full URLs out of the WeCom Web callback domain field.

![Enabled WeCom record with both callbacks and Go to Account security](/images/guides/wecom-enabled-en.png)

::: details The editor warns that the callback origin differs from this page
This example shows the warning with sample values. Reopen Jim at the intended HTTPS address and check the scheme, host, port and allowed origins. The first save requires the secret. Leave it blank when editing the same app to retain the stored secret.

![WeCom settings with a callback origin warning](/images/guides/wecom-config-en.png)
:::

## 4. Link your account and test sign-in

<span id="bind"></span>

**First scan, link your account.** Choose **Go to Account security** or open **My profile → Account security → Linked accounts** from your avatar. Select **Link** next to WeCom.

![Link action on the WeCom row](/images/guides/wecom-link-en.png)

Scan the code in the dialog with the WeCom mobile app, choose the correct company and confirm. When the dialog closes, check for **Linked**. Each `platform` user must link their own identity. Business users marked **Managed by directory sync** can skip this step.

![Linked account with an Unlink action](/images/guides/wecom-linked-en.png)

**Second scan, test sign-in.** Keep the original window open. In a private window, visit the same Jim site and enter the same tenant code. For `platform`, choose **Scan with WeCom**. For a business tenant, select the WeCom icon. The QR code appears inside the sign-in panel.

| Scan accepted, awaiting phone confirmation | Expired QR code |
| --- | --- |
| ![Scan accepted overlay in the Chinese WeCom client](/images/guides/wecom-scan-confirm.png) | ![Expired code and refresh button](/images/guides/wecom-scan-expired.png) |
| Confirm on your phone and wait for Jim to open | Select **Refresh QR code** on the overlay and scan again |

These simulated states contain no usable codes. The refresh button stays hidden while the code is valid. **Verify that the dashboard opens with the same tenant, account and permissions as password sign-in.** A successful scan still requires confirmation on the phone. Follow the existing sign-in policy if the tenant requires a second factor.

## Local test with a message receiver URL {#receiver}

Use these steps only if [Trusted IPs is locked](#trusted-ip) and you select this option. Standard QR sign-in does not require directory sync or message subscriptions.

1. **Prepare the receiver.** We used a temporary, separate verifier with Jim’s signature and decryption logic. It exposed only `GET /admin/integration/callback` and rejected POST and every other path. Keep the full admin port private. This test utility is not bundled with Jim. For Jim’s built-in endpoint, [configure a test tenant for WeCom events](./integrations#wecom-callback) and restrict the path and method at the gateway.
2. **Prepare the verification parameters.** In the same WeCom app, choose **Receive messages → Set API reception** (接收消息 → 设置 API 接收). Generate a Token and EncodingAESKey. Before saving, configure the receiver with the same CorpID, Token and EncodingAESKey. The application Secret cannot replace either value.
3. **Enable the receiver first.** Enter its current public HTTPS URL including the path above, then save in WeCom. The receiver must verify the GET signature, decrypt `echostr` and return the plaintext within one second, without quotes or a trailing newline. [Callback protocol reference](https://wdk-docs.github.io/wework-docs/server/dev-guide/callback-setting/)
4. **Check that WeCom accepted the URL.** Add the outbound IP under Trusted IPs, then start a fresh **Link** request in Jim. Before releasing a temporary domain, remove or replace the receiver URL, check the trusted IP settings again and stop the tunnel. Never leave a reassignable URL attached to the app.

**Why did we switch tunnels?** Our first attempt used an old hostname. After correcting it, the receiver returned the challenge but WeCom still reported “openapi 回调地址请求不通过” (callback request failed). Local probes took 2.84–3.25 seconds on the first route. A Serveo probe reached 837 ms and WeCom subsequently accepted the URL. These local measurements cannot establish the cause of the remote failure. [Anonymous Serveo URLs expire quickly](https://serveo.net/docs/). Use them only for temporary tests.

## Troubleshooting {#troubleshooting}

| Symptom | What to check |
| --- | --- |
| Saved successfully but the record is missing | Open **Apps and access → Third-party sign-in** in the original tenant and check the enabled status. The message list is separate. |
| Member verification failed or `60020` | Saving verifies app credentials. Linking also queries the member. Check [Trusted IPs](#trusted-ip), company, visible scope and the AgentId/Secret pair. We had no upstream error code for the initial failure. |
| No member identity after scanning | Switch to the correct company on the phone. Use an internal member in the visible scope. External contacts cannot link. |
| `40029`, expired authorization or domain mismatch | Compare hosts and ports, then start again in the original browser. Never reuse an old QR code or a callback link containing an authorization code. |
| Receiver verification failed | Check for a rotated host, incorrect path or tunnel warning page. If the request arrived, check all three verification values, server time and latency. An unsigned browser request returning 400 is inconclusive. |
| Settings disappeared or decryption failed after restart | Check for a fresh temporary database or a missing encryption key. Restore the original database and key first. If recovery is impossible, have the administrator reconfigure the app and check account links. |

**No WeCom button?** Enter the correct tenant code and check whether a second factor is mandatory. Developers can substitute their own site and tenant in this read-only request. Look for `wecom` in `data.platforms`.

```bash
curl -H "X-Tenant-Code: platform" https://admin.example.com/admin/social/login/options
```

[View sign-in settings](./integrations#social-login) · [Set up WeCom event delivery](./integrations#wecom-callback)
