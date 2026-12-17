<script setup>
import ModuleMap from '../.vitepress/theme/ModuleMap.vue'
</script>

# Module map

Choose a goal and follow one branch. Select any step to open its guide. [Jump to the module index](#directory).

<ModuleMap />

**How to use the examples**　Select a screenshot in a guide to preview it here. Use the toolbar to zoom, the arrow keys to switch images and Esc to close. Screenshots come from an isolated installation with sample data. The English interface retains some Chinese menu and field names supplied by the server. Match those names in the images. Start with a test tenant. Stop before saving shared settings, connecting providers or publishing. Developer examples use the [generated admin client](./contracts).

## Introduction {#directory}

- [Connect your MCP client](./connect)
- [Project overview](./overview)
- [Tech stack and prerequisites](./stack)
- [When to choose Jim](./why)
- [Local setup](./start)
- [Your first code change](./first-change)

## System settings

- [Dictionaries and parameters](./settings)
- [Automatic numbering](./numbering)
- [Module configuration and history](./page-settings)

## Development

- [Request lifecycle](./architecture)
- [Layout, routes and locales](./frontend)
- [Page source index](./views)
- [CRUD and sample orders](./crud)
- [Code generation](./codegen)
- [Project setup and supplier onboarding](./starter)
- [Sync the API](./contracts)

## Identity and access

- [Sign-in and profile](./login)
- [Tenants and plans](./tenant)
- [Organizations and roles](./access)
- [Members and devices](./members)

## Business workflows

- [Forms and submissions](./forms)
- [Workflows and approvals](./workflow)
- [Tutorial: multi-form approvals](./node-forms)
- [Inbox and pending tasks](./inbox)
- [Files and storage](./files)
- [Sites, languages and menus](./sites)
- [Nuxt delivery](./cms)
- [CMS document review](./approval)

## Integrations

- [WeCom, DingTalk and Feishu](./integrations)
- [OAuth, SSO and grants](./oauth)
- [First MCP query and approvals](./mcp)
- [Expose a resource to MCP](./mcp-development)
- [AI drafts and usage](./ai)

## Operations

- [Schedules and queues](./tasks)
- [WebSocket updates](./realtime)
- [Logs and diagnostics](./audit)
- [Runtime and health checks](./runtime)
- [Testing and debugging](./testing)
- [API reference](./api)
