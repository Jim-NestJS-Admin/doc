# Excel imports and exports

One spreadsheet row can represent a line rather than a whole document. Check both counts in the preview.

## Preview two documents

```bash
pnpm jim import-plan supplier
pnpm jim import-plan .agents/skills/jim-crud/references/inspection.json
```

1. Download the latest template from an import-enabled resource. Use two groups of synthetic records with two rows and one row.
2. Leave a required field blank and match the reported row. Fix and upload again. Compare valid rows and parent counts in `previewCounts`.
3. Record the job ID on confirmation. After a disconnect, check progress and recovery eligibility before resuming the original job. Verify every line.
4. Export as a restricted role and verify that hidden columns are absent. Check identity and grants for error reports too.

Start at `admin/src/components/Crud/CrudImport.vue`. See [tasks](../system/tasks) for backlog diagnosis.
