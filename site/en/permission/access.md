# Organizations and roles

## Draft a read-only role

1. Open **组织与权限 → 角色管理 → Add** in a test tenant. Enter `guide_editor` for the code and “Content editor” for the name.
2. Search permissions for `cms:site:page`. Expand 内容管理 and select only the site list permission. Selecting the whole folder can grant additional actions.
3. Locate the data scope and choose the current organization (本组织). Click **Cancel** for this exercise and check that no new role appears.

[![Role editor showing the code, permission tree and scope](/images/guides/access-en.png)](/images/guides/access-en.png)

**Check your result.** To use a saved role, assign it to a test user. Check with a non-admin account so additional permissions cannot hide mistakes.

## Example: an editor can save a draft but cannot publish

1. Create a department and assign its users. Maintain supervisor relationships before using a supervisor approval rule.
2. Grant workspace access, read and save permissions. Reserve publication actions for reviewers. Check data scope and assign the role in the organization where the editor works.
3. Review resource defaults and role field policies. Fields may be hidden, masked or read-only. Test the list, detail, edit and export paths in addition to checking buttons.
4. Compare an in-scope record and an out-of-scope record as the editor. For resources without department-level scope, client filtering cannot enforce isolation.

Select the organization in 用户管理 and check the user’s default organization. Seeing a person in this list does not establish what they can access. Check role assignments too.

[![Purchasing users and their default organization](/images/guides/user-en.png)](/images/guides/user-en.png)

## Diagnose a denial

Check the [plan](../permission/tenant), active organization, menu, action code and field in order. Multiple roles are evaluated using complete grants for the operation. Approval field delegation also has a ceiling. Menu management is a platform function. Role and supervisor actions may be nested under users.

## Developer example

List visible roles. Canceling the draft should leave the total unchanged.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.systemRolePage({
  body: { page: 1, size: 20 }
})
console.log(data.total)
console.table(data.list.map(({ code, dataScope }) => ({ code, dataScope })))
```

[Requests and permissions](../reference/api#access)
