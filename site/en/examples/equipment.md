# Equipment inspection

Build an inspection document with check lines. Verify it in a fresh project before submitting the module for review.

## Plan and generate

Start with the [AI walkthrough](../ai-development/inspection). Validate fields with `validate_spec` and check file destinations with `preview_spec`. Keep the fingerprint and diff from the same preview.

```bash
pnpm jim discover
pnpm jim sync
pnpm jim doctor
```

Write files and register only after approval. Review migration history, menus and grants. Follow [generation](../generator/codegen) to finish the approval integration.

## Acceptance

[Import](../data-tools/excel) two groups of lines. Check that authors cannot self-approve and reviewers can inspect the lines. Test export and denied submission as a reader and repeat after revocation. Run `pnpm test:inspection` only in a disposable generated project using the [test guide](../testing/testing).
