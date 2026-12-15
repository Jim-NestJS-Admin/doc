# AI drafts and usage

## Generate a draft from a template

Under AI, check the provider, model and available tenant quota. Use an approved model in a test environment. External calls can incur charges. Manage provider credentials on the server.

For a product translation, define the source text, target language and instructions to preserve model numbers in Prompt templates. Fetch eligible templates with `GET /admin/ai/template/available`. Send the source in `content`, extra instructions in `instruction` and the target locale in `language`.

## Track results and cost

Use `task/submit` for one item or `task/batch` for up to 20. Review generated, rewritten or translated drafts before use. Query `task/usage` for consumption.

When the provider received a request but the local task timed out, check billing reconciliation first. Match the task with the provider's usage before retrying to avoid duplicate charges.

[Requests and permissions](./api#ai)
