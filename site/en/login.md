# Sign-in and profile

## After sign-in

Enter the tenant code and staff account. After login verification, the admin reads `GET /admin/session/profile` for session context and `GET /admin/session/menu` for navigation. Recheck the menu and list scope when changing organizations.

The browser password manager handles saved passwords. The keep-signed-in period controls session persistence. Select the day count to change it within the server limit. Clearing the checkbox does not erase a saved browser password.

## Manage your profile

Open the avatar menu and go to your profile. Upload and crop an avatar, edit your nickname, name and contact details. The login ID is read-only. In account security, enter the current password, enter the new password twice and confirm. Sign in again after saving. See [third-party sign-in](./integrations) for linked accounts.

## Troubleshoot

Request a fresh challenge if it expires. If login succeeds but data is missing, verify the tenant and organization and inspect [login logs](./audit). Website users use [member login](./members).

[Requests and permissions](./api#login)
