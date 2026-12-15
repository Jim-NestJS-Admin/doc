# Tenants and plans

## Enable content management for a tenant

1. As a platform operator, open plan management. Include the CMS directory and the required pages such as sites and the content workspace. Check which tenants share the plan before editing it.
2. Verify tenant status, assigned plan and usage. Menu access and quotas are separate. A user who can list sites may have reached the site limit.
3. Check [role grants](./access) in the business tenant. Sign in as the intended user and open the list.

## Verify isolation

In an isolated test environment create two tenants with the same site code. Check lists and details for each. The server establishes tenant ownership from request context. Platform pages manage tenants and plans. Business operations have their own access rules.

If an entire team loses a menu group, check provisioning and the plan. If one person lacks an action, check their organization and roles.

[Requests and permissions](./api#tenant)
