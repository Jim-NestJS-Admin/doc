# Code generation and layouts

Use **Developer tools → Code generation** for a new resource. Use module configuration to change the presentation of an existing resource.

## Practice with sample orders

1. Enable the generator in a development environment and verify menu access. Choose a table or import a specification. Review primary keys, types, required fields and filters.
2. Validate and preview both sets of files. In `order/test`, the order number supports keyword search. Quantity, price and state are equality filters. The sample uses hard deletion. Decide on a retention policy before adapting it.
3. Inspect changes and output paths before downloading or writing. Handle database migrations separately, [sync the API](./contracts) and grant menu access. Check custom logic before regenerating.

## Change an existing list

Use the [module configuration guide](./page-settings) for columns, pagination and forms. Existing pages can use these settings without regenerating code.

Select the resource in module configuration, adjust field, list or form settings, preview and save. Verify the result as a regular user. Restore an earlier revision from history if needed. If a column is still missing, check personal preferences and field permissions. Presentation settings cannot expand backend grants.

[Requests and permissions](./api#codegen)

## Use local MCP in an editor

Run `pnpm build` in `server`. Configure your editor's MCP client for stdio with `server` as the working directory, `node` as the command and `dist/scripts/codegen-mcp.js` as the argument. This requires development mode, `CODEGEN_ENABLED=true` and a local database. See `src/scripts/codegen-runtime.ts`.

Call `list_field_types` to inspect field types, `validate_spec` to check the module specification and `preview_spec` to review proposed files. If you choose to write files, `write_spec` requires the preview fingerprint. It does not run migrations or commit code.

For querying business records, use [server MCP](./mcp).
