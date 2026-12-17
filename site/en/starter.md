# From a new project to supplier onboarding

Build an organization-scoped supplier directory. Check the proposed files and permissions, then try the bundled approval flow. Phone numbers are masked by default for ordinary roles. Super administrators can see the original values. Reviewers only need the supplier name.

## 1. Inspect the plan offline

Follow [Local setup](./start) to clone the server and admin Git repositories side by side. In the original server directory, run the following commands.

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm jim doctor
pnpm jim plan supplier --approval
```

The doctor command checks Node, both revisions and tracked changes. It does not test database connectivity. Look for `dataScope: true`, `contactPhone` in `privateFields` and a separate `review.submitPermission`. Replace supplier with your own [ModuleSpec file](./codegen) to plan another module.

## 2. Select modules

Skip to step 3 if you have the full application. To create a separate project from clean sources, preview the destination and both revisions first. Add `--apply` when ready.

```bash
pnpm jim init ../demo --modules supplier,member
pnpm jim init ../demo --modules supplier,member --apply
```

| Selection | Runtime behavior in the new project |
| --- | --- |
| Omit the modules option | Keep the shared admin, forms and workflows. Disable the four modules below. |
| `supplier` | Suppliers and onboarding |
| `order` | Sample orders and price reviews |
| `cms` | Sites, sections and content |
| `member` | Member accounts, with CMS included automatically |

The CLI exports both Git indexes into a new directory under an existing parent. Local environment files, dependencies, Git history and deployment workflows are excluded. Check `demo/jim-project.json` and `demo/server/src/examples.ts`. Source code, shared migrations and API types remain available. Tests and contract exports cover all modules. Keep modules that own active approvals enabled.

Initialize Git and make an initial commit in each new repository. Continue with the environment file step in [Local setup](./start) to install packages, prepare a separate local database and seed menus. Keep this exercise isolated from existing business databases. Initialization itself runs no servers or migrations.

## 3. Submit a supplier

1. Under **Business modules → Suppliers**, create an enabled test supplier. If the menu is missing, check module selection, local migrations, menu seeds, the tenant plan and `purchasing:supplier:page`.
2. In workflow definitions, choose **Business document → Supplier onboarding**. Assign a reviewer who can read suppliers in that organization and publish the definition.
3. Click **Submit** in Suppliers. Check the name and workflow revision. The applicant needs detail access, `purchasing:supplier:submit` and `workflow:instance:add`. The confirmation button stays disabled until a workflow is published.
4. Open the request in **My tasks**. After approval, check the list. Pending and approved records are locked. Edit and resubmit after rejection or withdrawal.

![Supplier confirmation in the isolated browser test](/images/guides/supplier-en.png)

## 4. Reuse the implementation

The [local MCP](./codegen) tool `inspect_module` shares the offline plan. The standard generator produces an entity, controller, module, menu, migration and page. Approval requires additional business rules. Preserve the custom code in the bundled example if the preview detects a conflict.

```ts
// server/src/modules/purchasing/service.ts
export class SupplierService extends DocumentReviewService<SupplierEntity> {
  protected readonly entity = SupplierEntity
  protected readonly source = 'purchasing/supplier'
  protected readonly enabledField = 'enabled'
  protected readonly fields = [{ field: 'name', title: 'Supplier name' }] as const
  protected isEnabled(row: SupplierEntity) { return row.enabled }
}
```

In a client with project skills, load `server/.agents/skills/jim-approval/SKILL.md` and ask “Use $jim-approval to check phone visibility during supplier review and list concurrency tests for write-back.”

The fields list limits condition inputs and historical snapshots. The service checks detail permissions and organization scope, then uses row locks and versions for submission and write-back. The shared ReviewCrudPage component sends the record ID, version and workflow ID through the generated API client. See [Workflows](./workflow) and the [API reference](./api#starter).

Use a dedicated test database for `pnpm test:e2e -- test/codegen.e2e-spec.ts test/stage6-smoke.e2e-spec.ts`. Tests clear data. Verify tenant isolation, a single submission under concurrent requests, snapshots without phone numbers and deletion protection after approval.
