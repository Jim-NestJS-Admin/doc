# What is Jim NestJS Admin?

Jim NestJS Admin is a multi-tenant framework for teams building SaaS products, internal business tools and backends for websites and apps. The server uses NestJS, TypeORM and MySQL. The admin interface uses Vue 3, Element Plus and Pure Admin.

Before installing, review the [tech stack, required services and configuration files](./stack). Start with a [dropdown exercise](./settings), [evaluate five use cases](./why) or [make your first code change](./first-change) if the app is running.

Consider a purchasing system. Your team decides what people can request, who approves it and what makes a request invalid. The framework supplies accounts, organizations, forms, lists, approval tasks, access checks and audit records. This is a purchase review built with those components.

[![Finance and Receiving complete separate forms before final review](/images/workflow/flow-en.png)](./node-forms)

## What does your team build?

| Requirement | Already provided | Your decisions |
| --- | --- | --- |
| Separate supplier data | [Tenants and plans](./tenant), [organizations, row and field access](./access) | Which companies need separate tenants and who sees unit prices |
| Enter and find purchases | [CRUD](./crud), [code generation](./codegen), [typed APIs](./contracts) | Fields, uniqueness constraints and validation |
| Run two reviews in parallel | [Node forms](./node-forms) and the [inbox](./inbox) | Who fills each form and who can see the answers |
| Let an assistant query records | [MCP tools](./mcp), [OAuth grants](./oauth), confirmations and audit | Which client can act for which user and on what data |

For a simple intake process, start with [dynamic forms](./forms). If the record already exists and a specific version needs review, see how [CMS document approval](./approval) binds an existing record. The purchase example collects information. Your application handles payments and stock movements.

## Why include MCP?

When someone asks an assistant which system parameters they can see, the client can discover resources and call `query` to reuse the existing pagination logic. Tenant settings, role permissions and client scopes all affect the result. You can trace a call to the original controller and compare fields with the admin page.

- **An external assistant needs an application capability** → [Read system parameters over MCP](./mcp), then [expose your own resource](./mcp-development).
- **An admin wants to generate text using a model** → [AI drafts and templates](./ai) covers prompts, jobs and usage.

## Websites, apps and other systems {#channels}

| Audience | Modules | Example |
| --- | --- | --- |
| Editors and visitors | [Multi-site CMS](./sites), [Nuxt delivery](./cms) | Maintain a bilingual FAQ in the admin and implement the layout in Nuxt |
| Members | [Member accounts](./members) | End one app session while keeping the website session |
| Staff | [Enterprise identity](./integrations), [SSO](./oauth) | Link an employee identity and reuse sign-in across systems |
| Operators | [Storage](./files), [schedules](./tasks), [WebSocket](./realtime), [logs](./audit) | Configure storage, check job history and diagnose missed updates |

## Your first code walkthrough

1. [Run locally](./start) and open the sample order page. Find the call in `admin/src/views/order/test/index.vue` and look up the route and permission in the [API reference](./api#crud).
2. Open `server/src/modules/order` and follow the [order example](./crud) from entity to query and controller. See the [request lifecycle](./architecture) for organization and access checks.
3. Choose a path. [Build a module](./codegen) · [Configure a purchase review](./node-forms) · [Connect MCP](./mcp) · [Explore all modules](./modules)
