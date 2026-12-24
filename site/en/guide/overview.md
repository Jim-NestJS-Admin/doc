# What is Jim NestJS Admin?

Open [Platform → Plugin management](../modules/plugins) to install orders from a signed `.jim` package. Set tenant plan and role permissions before use. You can also [develop your own plugin](../modules/plugin-development) or mix a monolith and microservices.

[Create a project](../cli/create) · [Modules](../modules/lifecycle) · [Microservices](../modules/order-service) · [AI development](../ai-development/intro) · [Business access](../mcp/mcp) · [Deploy](../deployment/docker)

Jim NestJS Admin is a multi-tenant framework for teams building SaaS products, internal business tools and backends for websites and apps. The server uses NestJS, TypeORM and MySQL. The admin interface uses Vue 3, Element Plus and Pure Admin.

Before installing, review the [tech stack, required services and configuration files](../guide/stack). Start with a [dropdown exercise](../system/settings), [evaluate five use cases](../guide/why) or [make your first code change](../guide/first-change) if the app is running.

Consider a purchasing system. Your team decides what people can request, who approves it and what makes a request invalid. The framework supplies accounts, organizations, forms, lists, approval tasks, access checks and audit records. This is a purchase review built with those components.

[![Finance and Receiving complete separate forms before final review](/images/workflow/flow-en.png)](../examples/node-forms)

## What does your team build?

| Requirement | Already provided | Your decisions |
| --- | --- | --- |
| Separate supplier data | [Tenants and plans](../permission/tenant), [organizations, row and field access](../permission/access) | Which companies need separate tenants and who sees unit prices |
| Enter and find purchases | [CRUD](../crud/crud), [code generation](../generator/codegen), [typed APIs](../backend/contracts) | Fields, uniqueness constraints and validation |
| Run two reviews in parallel | [Node forms](../examples/node-forms) and the [inbox](../system/inbox) | Who fills each form and who can see the answers |
| Let an Agent query records | [MCP tools](../mcp/mcp), [OAuth grants](../oauth/oauth), confirmations and audit | Which client can act for which user and on what data |

For a simple intake process, start with [dynamic forms](../form/forms). If the record already exists and a specific version needs review, see how [CMS document approval](../cms/approval) binds an existing record. The purchase example collects information. Your application handles payments and stock movements.

## Why include MCP?

When someone asks an Agent which system parameters they can see, the client can discover resources and call `query` to reuse the existing pagination logic. Tenant settings, role permissions and client scopes all affect the result. You can trace a call to the original controller and compare fields with the admin page.

- **An external Agent needs an application capability** → [Read system parameters over MCP](../mcp/mcp), then [expose your own resource](../mcp/mcp-development).
- **An Agent needs to develop a module** → [Install Skills and connect the development MCP server](../ai-development/intro). The Agent handles model access.

## Websites, apps and other systems {#channels}

| Audience | Modules | Example |
| --- | --- | --- |
| Editors and visitors | [Multi-site CMS](../cms/sites), [Nuxt delivery](../cms/cms) | Maintain a bilingual FAQ in the admin and implement the layout in Nuxt |
| Members | [Member accounts](../member/members) | End one app session while keeping the website session |
| Staff | [Enterprise identity](../integration/integrations), [SSO](../oauth/oauth) | Link an employee identity and reuse sign-in across systems |
| Operators | [Storage](../system/files), [schedules](../system/tasks), [WebSocket](../integration/realtime), [logs](../system/audit) | Configure storage, check job history and diagnose missed updates |

## Your first code walkthrough

1. [Run locally](../guide/start) and open the sample order page. Find the call in `admin/src/views/order/test/index.vue` and look up the route and permission in the [API reference](../reference/api#crud).
2. Open `server/src/modules/order` and follow the [order example](../crud/crud) from entity to query and controller. See the [request lifecycle](../architecture/architecture) for organization and access checks.
3. Choose a path. [Build a module](../generator/codegen) · [Configure a purchase review](../examples/node-forms) · [Connect MCP](../mcp/mcp) · [Explore all modules](../reference/modules)
