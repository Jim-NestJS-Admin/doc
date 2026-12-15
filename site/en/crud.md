# Build a CRUD module

Follow the site resource in `server/src/modules/cms`. The entity, query options, business rules and API each have a dedicated entry point.

## Define a resource

1. Start with `CmsSite` in `entity/cms.entity.ts`. Extend `BaseEntity`, declare edit and form rules with `@CrudField`, and validate field length and format. Scope unique indexes to the tenant.
2. Register the entity and service with the module. Use `service/cms.service.ts` as a guide to cross-field checks, such as requiring the default locale to be among the supported locales.
3. Allow only the intended actions and search keys. The site controller in `controller/admin/cms.controller.ts` uses this pattern.

```ts
@CrudController({
  prefix: 'cms/site',
  label: 'Sites',
  entity: CmsSite,
  service: CmsSiteService,
  api: ['page', 'info', 'add', 'update', 'delete'],
  pageQuery: { keyWords: ['code', 'name', 'timezone', 'defaultLocale'] },
})
```

## Connect a page

[Sync the API](./contracts), then inspect `admin/src/views/cms/site.vue`. Use the shared CRUD page for standard resources. For a sidebar, locale switching or joined queries, follow the `CrudPort` adapter in `cms/content.vue` and return `rows` and `totalRows`. Pass only authorized fields to `CrudRecordDetails`.

## Verify

Create records with the same code in two isolated test tenants and verify separate results. Check the add button, visible fields and direct write requests with a read-only account.
