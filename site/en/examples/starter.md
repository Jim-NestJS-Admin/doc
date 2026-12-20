# From a new project to supplier onboarding

Build an organization-scoped supplier directory. Check the proposed files and permissions, then try the bundled approval flow. Phone numbers are masked by default for ordinary roles. Super administrators can see the original values. Reviewers only need the supplier name.

## 1. Inspect the plan offline

Follow [Local setup](../guide/start) to clone the server and admin Git repositories side by side. In the original server directory, run the following commands.

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm jim doctor
pnpm jim plan supplier --approval
```

By default, `doctor` checks Node, key dependencies, Git, environment settings and API contracts offline. See [Project diagnostics](../generator/codegen#project-doctor) for local database checks. Look for `dataScope: true`, `contactPhone` in `privateFields` and a separate `review.submitPermission`. Replace supplier with your own [ModuleSpec file](../generator/codegen) to plan another module.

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

Initialize Git and make an initial commit in each new repository. Continue with the environment file step in [Local setup](../guide/start) to install packages, prepare a separate local database and seed menus. Keep this exercise isolated from existing business databases. Initialization itself runs no servers or migrations.

## 3. Submit a supplier

1. Under **Business modules → Suppliers**, create an enabled test supplier. If the menu is missing, check module selection, local migrations, menu seeds, the tenant plan and `purchasing:supplier:page`.
2. In workflow definitions, choose **Business document → Supplier onboarding**. Assign a reviewer who can read suppliers in that organization and publish the definition.
3. Click **Submit** in Suppliers. Check the name and workflow revision. The applicant needs detail access, `purchasing:supplier:submit` and `workflow:instance:add`. The confirmation button stays disabled until a workflow is published.
4. Open the request in **My tasks**. After approval, check the list. Pending and approved records are locked. Edit and resubmit after rejection or withdrawal.

![Supplier confirmation in the isolated browser test](/images/guides/supplier-en.png)

## 4. Reuse the implementation

The [local MCP](../generator/codegen) tool `inspect_module` shares the offline plan. The standard generator produces an entity, controller, module, menu, migration and page. Approval requires additional business rules. Preserve the custom code in the bundled example if the preview detects a conflict.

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

The fields list limits condition inputs and historical snapshots. The service checks detail permissions and organization scope, then uses row locks and versions for submission and write-back. The shared ReviewCrudPage component sends the record ID, version and workflow ID through the generated API client. See [Workflows](../workflow/workflow) and the [API reference](../reference/api#starter).

Use a dedicated test database for `pnpm test:e2e -- test/codegen.e2e-spec.ts test/stage6-smoke.e2e-spec.ts`. Tests clear data. Verify tenant isolation, a single submission under concurrent requests, snapshots without phone numbers and deletion protection after approval.

## 5. Generate an equipment request

In a fresh server checkout, start with the equipment request spec in the approval skill.

```bash
npm run build
node dist/scripts/jim.js plan .agents/skills/jim-approval/references/access.json --approval
```

Look for `review.generated: true`. The flag asks for an approval plan. The spec opts in to code generation with these options.

```json
{
  "scopeEnabled": true,
  "deleteMode": "soft",
  "exportEnabled": false,
  "reviewFields": [
    "device",
    "reason"
  ]
}
```

The template expects a single table with organization scope, soft deletion and a non-null boolean named enabled. Select 1–20 distinct, required public scalar fields. Do not include masked, optional or permission-controlled fields. The service owns approvalStatus and approvalId.

1. Follow the [MCP preview and write steps](../generator/codegen). Check the entity, controller, service, module, migration, menu, page and review.document.json. Stop on conflicts.
2. Register AccessModule, its migration and the asset/access page. Export OpenAPI, regenerate the client and CRUD schema. Review permissions and apply migrations only to an authorized database.
3. In workflow management select the equipment request as the business document. Publish a workflow. A submitter needs detail, submit and workflow start permissions. An approver needs access to the record and its fields. Run the [delivery audit](../generator/codegen#module-audit) before testing.

### Find the original request after a rejection

Try a two-step equipment review. Enter “Off-site training” as the reason. Have the reviewer return the request for a location and a return date. Edit that same request, submit it again and complete the review.

1. Find the equipment in **Equipment requests** and open **Track review → Submissions**.
2. Compare the two most recent submissions. The approved copy should include the location and date. The earlier copy should still say “Off-site training”. Open **All activity** on the earlier copy to check the reviewer's reason. Resubmission starts a separate workflow instance with its own history.
3. Check the names under **Applicant** and **Organization**. A missing or restricted name gets a placeholder. Switch languages and check the menu, breadcrumb and **Created at** header. User-entered content stays in its original language.

Two users can see different submissions. Check participation in each instance and current document access before investigating missing history. See [localized labels and history queries](../generator/codegen#submission-history) for custom modules.

## 6. Review purchase order lines

The screenshot shows a separate procurement example in an isolated project. Open **Business → Purchase orders** and select **Track review** for PO-7359498. Check 5 × 28.50 and 12 × 3.25 against the submitted total of CNY 181.50.

![Purchase order list in the test project](/images/guides/procurement-en.png)

Start with procurement.json beside access.json. The master/detail template creates CRUD files. Implement pricing and submission in your service. Validate supplier scope, compute amounts in minor units and keep the submitted lines with their version. In the example below, snapshot and rows contain the authorized values for that submission. Import BusinessDocument from `@/components/Crud/BusinessDocument.vue`.

```vue
<BusinessDocument
  title="PO"
  :record="snapshot"
  number-field="orderNo"
  currency="CNY"
  :amount="{ field: 'totalAmount', label: 'CNY', kind: 'money' }"
  :fields="[{ field: 'supplierName', label: 'Supplier' }]"
  line-title="Items"
  :lines="rows"
  :columns="[
    {field:'product', label:'Product'},
    {field:'quantity', label:'Qty', kind:'number', sum:true},
    {field:'unitPrice', label:'Price', kind:'money'},
    {field:'amount', label:'Subtotal', kind:'money', sum:true}
  ]"
/>
```

The header shows the submitted total. The footer adds only columns marked sum. A masked or missing value suppresses the corresponding total. At 390 px check each line and subtotal, then compare old and new submissions after a return. ReviewTrail shows the steps and up to four recent records when permitted.

## 7. Generate a supply request with line items {#supply-request}

Applicants enter an item, a quantity and a price. Reviewers see the lines as submitted and can compare revisions after a return.

Run these commands in server. Check that `document.lines.resource` is `line` and `review.generated` is true. The JSON below is an excerpt from options in the sample.

```sh
pnpm build
pnpm jim plan .agents/skills/jim-approval/references/supply.json
```

```json
{
  "reviewFields": ["subject", "purpose"],
  "reviewLines": {
    "fields": ["item", "quantity", "unitPrice"],
    "quantity": "quantity",
    "unitPrice": "unitPrice"
  }
}
```

1. Open `.agents/skills/jim-approval/references/supply.json`. Use masterDetail, organization scope, soft deletion and a required boolean enabled field. Use one child table with 3–20 unique, required public fields without field permissions. Choose a positive integer quantity and a nonnegative money field with scale 2.
2. [Preview with MCP](../generator/codegen), review conflicts and obtain write approval. Expect ten files including two migrations and review.document.json. Register RequestModule, both migrations and the navigation component. Export OpenAPI and regenerate the admin client. In each locale, add title, subject, purpose and the lines keys title, item, quantity and unitPrice under `documents.supply.request`.
3. Run migrations and sync menus only in an authorized test environment. Grant the applicant create, edit, detail, submit and workflow start permissions. Give both reviewers access to details and review actions within the same organization. In workflow management, create a business document workflow for Supply requests. Add a department reviewer and an asset reviewer in sequence, then publish. Run [project diagnostics](../generator/codegen#project-doctor).
4. In Business modules → Supply requests, create an office supplies request with the lines below. The editor estimates the total. The server saves the header and rows in one transaction and calculates in cents. Omit `reviewTotal` and `lineAmount` from client writes.

| Item | Quantity | Unit price (CNY) | Subtotal (CNY) |
| --- | ---: | ---: | ---: |
| A4 paper | 5 | 28.50 | 142.50 |
| Black pens | 10 | 3.25 | 32.50 |

5. Submit for 175.00. Have the first reviewer return it. Change 5 to 4 on the original request and submit again. After both reviewers approve, the list should show Approved and 146.50. Track review → Submissions should still show 175.00 on the returned revision.

The template accepts 1–200 rows and a line snapshot of up to 256 KiB. Implement custom pricing for discounts, taxes, exchange rates or multiple child tables. See [review safeguards and recovery](../workflow/workflow#review-guards).

### First checks in a new directory

From `server`, run `pnpm build`, then `pnpm jim review` and `pnpm jim verify`. Without Git history, the read-only client check reuses the recorded revision only when the source path and contract digest both match. Review and commit changed OpenAPI files in the backend before regenerating the client. Until both repositories are initialized, `jim doctor` reports `git.clean` as `skipped`. Check again after the first commit in each repository.

For an unpriced inspection, run `pnpm jim plan .agents/skills/jim-crud/references/inspection.json --approval` or read `jim://codegen/examples/inspection` in development MCP. Select 1–20 distinct, required public line fields. Omit quantity and unit price. Verify `item`, `result`, prevention of self-review and versioned snapshots. No totals are required.
