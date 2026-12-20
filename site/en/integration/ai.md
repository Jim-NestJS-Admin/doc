# AI drafts and usage

## Try a translation template without spending credits

1. Open **AI能力 → 提示词模板 → Save new revision**. Find the feature and read the current prompt.
2. Choose translation and try “Translate `{{text}}` into `{{language}}`. Preserve product codes. Additional instructions: `{{instruction}}`.” Keep the double braces.
3. Imagine `AX-12` in your source text. Check that the prompt asks to preserve it. Close the dialog without saving a revision or submitting a job.

[![Template variables, prompt text and tenant revision](/images/guides/ai-en.png)](/images/guides/ai-en.png)

**Check your result.** Revision 0 uses the platform template. Saving adds a tenant revision. Submitting a job calls the model.

## Generate a draft from a template

Under AI, check the provider, model and available tenant quota. Use an approved model in a test environment. External calls can incur charges. Manage provider credentials on the server.

For a product translation, define the source text, target language and instructions to preserve model numbers in Prompt templates. Fetch eligible templates with `GET /admin/ai/template/available`. Send the source in `content`, extra instructions in `instruction` and the target locale in `language`.

## Track results and cost

Use `task/submit` for one item or `task/batch` for up to 20. Review generated, rewritten or translated drafts before use. Query `task/usage` for consumption.

When the provider received a request but the local task timed out, check billing reconciliation first. Match the task with the provider's usage before retrying to avoid duplicate charges.

## Developer example

Read available templates without generating content. Check that the desired feature is present.

Use this in the signed-in admin app, inside an async function or Vue `<script setup>`.

```ts
import { api } from '@/api/client'

const { data } = await api.aiTemplatesAvailable({})
console.log(data.list.length)
```

[Requests and permissions](../reference/api#ai)
