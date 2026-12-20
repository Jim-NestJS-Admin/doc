# Is Jim a good fit?

Consider a product for several companies. Staff enter and review records, customers sign in on the web or mobile, and an assistant needs limited access to application data. Use the five scenarios below to estimate what your team can reuse and what remains domain work.

## Compare the starting points

[RuoYi-Vue's feature guide](https://doc.ruoyi.vip/ruoyi-vue/document/kslj.html) already covers departments, roles, button and data permissions, logs, schedules and code generation. [RuoYi-Vue-Plus](https://github.com/dromara/RuoYi-Vue-Plus) also offers multi-tenancy and workflows. For a Java team adding a conventional admin table, those requirements alone give little reason to migrate.

Jim uses TypeScript on both sides. Take one requirement and trace how much additional code you need across UI, endpoints, approvals and assistant access. The examples below describe combinations you can verify in this project. Other editions, plugins and custom implementations vary.

## 1. Give an assistant access to existing business queries

**Example.** A staff member can read system parameters. Let their assistant discover the resource and query one page. Verify the caller in the audit log.

- **Reuse** the MCP protocol for assistant tools. The shared `query` tool resolves eligible admin handlers and retains their validation. Client scopes, tenant settings and user permissions limit available actions.
- **Decide** which clients can represent which people and what they can read. High-risk actions initiated by a person require confirmation in the admin.
- **Verify** with the [first MCP query](../mcp/mcp) and [resource integration](../mcp/mcp-development). Compare visible fields for the same user.

## 2. Apply field rules to lists, filters and exports

**Example.** Receiving needs quantity but cannot see unit prices. Check details, exports and filtering by price in addition to the list column.

- **Reuse** field metadata across standard lists, details and forms. The server checks whether all effective roles can see original values before allowing raw filtering or sorting.
- **Decide** role data scopes and field access. Review any custom responses separately.
- **Verify** by comparing [column layout](../components/page-settings) and [field permissions](../permission/access). See `rawVisibleToAll` in `server/src/core/field-perm/field-policy.ts`.

## 3. Collect independent responses on one request

**Example.** Finance enters a payment purpose. Receiving enters a bin location. Reviewers need both answers even if each field is named `note`.

- **Reuse** the original request, versioned task forms, responses by round and inbox tasks. Existing records can follow the CMS review pattern.
- **Decide** assignees, response visibility and business effects. The example records responses without moving funds or stock.
- **Verify** with the [illustrated purchase review](../examples/node-forms) or [CMS document review](../cms/approval).

## 4. Publish translated content and keep layout in your website

**Example.** Two sites need FAQs with different languages and menus. Editors maintain answers while developers design the Nuxt pages.

- **Reuse** sites, locales, navigation, dynamic models, translations, review and published content APIs. Model the FAQ fields in the admin.
- **Decide** structure, translation fallback, components and layout. Build a business module for records requiring transactions and stock constraints.
- **Verify** with [site setup](../cms/sites) and [Nuxt delivery](../cms/cms).

## 5. Separate staff and members, then manage devices independently

**Example.** A customer loses a phone. Support needs to end that app session while keeping the website session active on a laptop.

- **Reuse** member identities, per-site login channels and device session management. Staff keep their own admin access rules.
- **Decide** registration channels, SMS or WeChat integration and support permissions.
- **Verify** with [member devices](../member/members). Use test accounts for sign-out exercises.

## Choose your first path

- **Operate the admin** — [Practice system settings](../system/settings) without installing anything.
- **Develop a feature** — [Run locally](../guide/start) → [Change one page](../guide/first-change) → [Generate a module](../generator/codegen).
- **Evaluate the project** — Test one scenario with a regular role. Explore the [module map](../reference/modules) for your next requirement.
