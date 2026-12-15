# Members and devices

## Share a membership across web and app

Members belong to a tenant and have a separate identity from admin users. Each site and client establishes its own session.

1. Under Member management → Login settings, create a web entry with its site and allowed origin. Create a second entry for the app. Check login and new registrations independently.
2. SMS uses a Twilio Account SID, token and sender. Configure the WeChat AppID for the appropriate client. First-time WeChat users also verify a phone number. Use a test setup that cannot message real customers.
3. Use `/web/member` for web or `/app/member` for app. POST to `auth/options` to discover methods. For SMS, call `auth/challenge`, solve ALTCHA, then call `auth/sms` and `auth/login`. WeChat uses `auth/wechat/start` and `auth/wechat`.

## Verify device isolation

Open a member in the member list. Check linked identities and active devices. Revoke just the app session. Its next `me/info` request should fail while the website session still works. Disabling the member revokes every session. Re-enabling requires a fresh login.

[Requests and permissions](./api#members)
