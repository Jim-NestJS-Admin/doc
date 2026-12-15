# Organizations and roles

## Example: an editor can save a draft but cannot publish

1. Create a department and assign its users. Maintain supervisor relationships before using a supervisor approval rule.
2. Grant workspace access, read and save permissions. Reserve publication actions for reviewers. Check data scope and assign the role in the organization where the editor works.
3. Review resource defaults and role field policies. Fields may be hidden, masked or read-only. Test the list, detail, edit and export paths in addition to checking buttons.
4. Compare an in-scope record and an out-of-scope record as the editor. For resources without department-level scope, client filtering cannot enforce isolation.

## Diagnose a denial

Check the [plan](./tenant), active organization, menu, action code and field in order. Multiple roles are evaluated using complete grants for the operation. Approval field delegation also has a ceiling. Menu management is a platform function. Role and supervisor actions may be nested under users.

[Requests and permissions](./api#access)
