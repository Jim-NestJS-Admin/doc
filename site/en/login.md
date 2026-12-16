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

## Developer example

Read the current session profile. Inspect it locally without logging personal data.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.sessionProfile({})
console.log(data.tenant, data.currentOrg)
```

[Requests and permissions](./api#login)
