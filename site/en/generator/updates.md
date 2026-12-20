# Incremental changes and conflicts

## Add a field after delivery

Save the original specification and commits in both repositories. Follow the [location example](../quick/extend), then preview in `server`.

```bash
pnpm jim discover
pnpm jim plan device.json
pnpm codegen device.json --preview --json
```

## Read the diff

- **Local edits** Compare the previous template, working copy and preview. Merge custom hooks and slots individually.
- **Existing table** Check migration history and real columns. Add a separate migration for the new column. Stop if the plan still creates the table.
- **Unrecorded column** Investigate the previous attempt on a copy before any retry.

Run an [upgrade and recovery drill](../deployment/rollback) on a populated copy. Compare old and new devices. Refresh the fingerprint whenever files, options or the baseline change.
