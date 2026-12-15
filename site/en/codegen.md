# Code generation and layouts

Use **Developer tools → Code generation** for a new resource. Use module configuration to change the presentation of an existing resource.

## Practice with sample orders

1. Enable the generator in a development environment and verify menu access. Choose a table or import a specification. Review primary keys, types, required fields and filters.
2. Validate and preview both sets of files. In `order/test`, the order number supports keyword search. Quantity, price and state are equality filters. The sample uses hard deletion. Decide on a retention policy before adapting it.
3. Inspect changes and output paths before downloading or writing. Handle database migrations separately, [sync the API](./contracts) and grant menu access. Check custom logic before regenerating.

## Change an existing list

Select the resource in module configuration, adjust field, list or form settings, preview and save. Verify the result as a regular user. Restore an earlier revision from history if needed. If a column is still missing, check personal preferences and field permissions. Presentation settings cannot expand backend grants.

[Requests and permissions](./api#codegen)
