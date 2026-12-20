# Troubleshooting

## Why is a menu missing?

Check installed modules, tenant plan and role grants in the current organization. The development generator is disabled in production. See [access](../permission/access).

## Why did project creation write nothing?

`jim init` previews by default. Verify the new destination and committed sources before adding `--apply`. See [CLI](../cli/create).

## Why does login fail on a healthy server?

Check HTTPS, port, origin, tenant code, captcha and proxy headers. Log error codes and request IDs without tokens or passwords. See [deployment](../deployment/docker).

## Why can AI read but not submit?

Check the action, user grant, OAuth scope and pending confirmations. After revocation, obtain new consent without expanding roles. See [business MCP](../mcp/mcp).
