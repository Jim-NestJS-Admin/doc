# Sign-in and profile

## Check which workspace you signed in to

1. For a local installation, use **default** and the administrator account created during setup. On a shared computer, leave both remember options off.
2. Open the avatar menu, then **Profile → Personal information**. Check the tenant and sign-in name. Your nickname may differ from that name.
3. Choose **Change avatar**, select a test image and move the crop box. Cancel the crop to leave your photo unchanged.

[![Profile with account and avatar controls](/images/guides/login-en.png)](/images/guides/login-en.png)

**Check your result.** If business menus are missing, check the tenant first. If you are in platform, sign out and use the tenant that owns the site.

## After sign-in

Enter the tenant code and staff account. After login verification, the admin reads `GET /admin/session/profile` for session context and `GET /admin/session/menu` for navigation. Recheck the menu and list scope when changing organizations.

The browser password manager handles saved passwords. The keep-signed-in period controls session persistence. Select the day count to change it within the server limit. Clearing the checkbox does not erase a saved browser password.

## Manage your profile

Open the avatar menu and go to your profile. Upload and crop an avatar, edit your nickname, name and contact details. The login ID is read-only. In account security, enter the current password, enter the new password twice and confirm. Sign in again after saving. See [third-party sign-in](./integrations) for linked accounts.

## Troubleshoot

Request a fresh challenge if it expires. If login succeeds but data is missing, verify the tenant and organization and inspect [login logs](./audit). Website users use [member login](./members).

## Protect your account with a phone

An administrator first applies Authenticator1814906215551, sets `AUTH_TOTP_KEY` and restarts the service. Generate an independent 32-byte random key encoded as 64 hexadecimal characters. Back it up, use the same key across instances and synchronize clocks. Verify recovery with a test account before inviting colleagues.

1. Open **Personal center → Account security → Connect authenticator**. Enter the current password and select **Generate QR code**.
2. Scan with your authenticator and enter its six digits. The QR code expires in five minutes and belongs to this session. Never share it with support.
3. All admin sessions end. Wait for a fresh code before signing in with your password. Unenrolled users can leave the field blank. Enrolled users must use password and code even if social login is available.
4. Before changing phones, select **Disconnect** and verify your password and code on the old phone. If you lose the device, contact your administrator for identity verification. Self-service recovery codes are unavailable.

In admin, call `await api.sessionAuthenticatorStatus({})`. Check `available` for enrollment support and `bound` for the current account. Removing or replacing the key blocks enrolled users. Resolve all existing enrollments before switching to the company provider below.

## Connect a company-wide one-time code provider

The field is hidden by default. This NestJS extension is for teams whose employees have enrolled with a company identity service. Confirm enrollment and account recovery for every admin, including platform administrators. Enabling it affects all admin tenants and leaves member sign-in unchanged.

**Unable to load sign-in settings?** Check the network and backend, then click **Retry** in the alert. No page refresh is needed. The page waits for these settings before enabling sign-in or requesting the visual challenge and social login options. If one-time codes are required, use your account and password even when returning from WeCom, DingTalk or Feishu. Re-enter both codes after switching accounts, tenants or languages, or after a failed sign-in.

In this example, your own module exports `CompanyOtpService`. It must enforce expiry, bind the code to the tenant and user, rate limit verification attempts and consume a code at most once. Never log the code.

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

Add `loginFactor: CompanyFactor` to the existing `AuthModule.forRoot` options and include the provider module in `imports`. Restart, refresh the login page and check `secondFactor` in `GET /admin/auth/tenant-hint`. Enter the password, one-time code and visual challenge. Wrong codes and passwords count toward the same sign-in limit. Provider errors block session creation.

Social sign-in cannot issue new admin sessions while this provider is active. Existing sessions keep their original lifetime. Self-service enrollment, key management and recovery codes are outside this extension.

## Developer example

Read the current session profile. Inspect it locally without logging personal data.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.sessionProfile({})
console.log(data.tenant, data.currentOrg)
```

[Requests and permissions](./api#login)
