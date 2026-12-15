# Requests and access

Consider the site picker in the content workspace. The UI calls the generated `api.cmsSitePage` method. The dev proxy forwards `POST /admin/cms/site/page` to NestJS.

## Identify the caller

| Prefix | Purpose |
| --- | --- |
| `/admin` | Operators with tenant and organization context |
| `/web` and `/app` | Website and mobile members |
| `/open` | Integrations including CMS delivery |

Use the delivery API for public articles. Reserve operator sessions for administration. Member identities and operator roles have separate lifecycles.

## Determine what is visible

1. The endpoint checks authentication and action permissions. The UI checks the matching permission key before displaying an action.
2. The server derives tenant scope from the request context. Query through `TenantRepositoryFactory` and keep ownership out of client input.
3. Each resource applies data scope and field rules. Verify list, detail and export responses independently.

## Debug an empty list

Check the HTTP result first. For a successful but empty response, verify the active tenant, organization and filters with the same account. If the menu is missing, check the plan, role and cached menu separately. Keep tenant filters enabled throughout.
