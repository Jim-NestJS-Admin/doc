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

## Preserve a custom page and pending approvals

Start with existing device rows and an open checkout task. Keep the original spec as `device.json` and the new spec with a nullable location as `v2.json`. Make a recognizable manual edit to the page and record its checksum.

```bash
pnpm jim upgrade device.json v2.json
pnpm jim plan v2.json
pnpm codegen v2.json --preview --json
```

Expect only a nullable column addition. Leave the original table migration intact. If the page shows `skip-modified`, check `written`, `skipped` and `failed` after [confirming the write](../quick/generate). A skipped file can result in a nonzero exit even when other files were written. Check the diff and custom page checksum before retrying.

[Register](../quick/manual#install) the migration and regenerate the client. Existing rows should have a null location. Complete the pending task, search for an updated location, then preview and sync again. Check that no extra migration appears and your page stays intact.
