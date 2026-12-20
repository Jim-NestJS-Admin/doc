# Component guide

Choose a component by interaction. Paths below are relative to `admin/src/components/Crud/`.

| Need | Entry point | Verify |
| --- | --- | --- |
| List and edit | CrudPage.vue | Resource, grants and recycle bin |
| Large lists | CrudVirtualTable.vue | Stable keys, selection and pinned columns |
| Child lines | ChildEditor.vue | Add, delete and read-only states |
| Row actions | CrudRowActions.vue | Primary, overflow and confirmation |
| Documents | BusinessDocument.vue | Status, snapshot and review history |

## Extend row actions

Find the action definition in the [CRUD example](../crud/crud). Append with `extraRowActions` or replace with `rowActions`. Use generated permissions and handle confirmation and refresh inside the handler.

Test standard and virtual tables in English on a narrow screen. Check clipping and ensure forbidden actions stay out of overflow menus. Use [page settings](../components/page-settings) for presentation.
