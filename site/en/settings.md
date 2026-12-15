# Dictionaries and numbering

## Find the right setting

| Change | System settings page | Check |
| --- | --- | --- |
| Status options | Dictionaries | Items, values and order under the type |
| Business flag or value | Parameters | Key and the module consuming it |
| Column order or form layout | [Module configuration](./codegen) | List and editor for the target role |
| Serial numbers | Numbering rules | Preview and usage binding |

## Configure numbering

For a fixed prefix, date and four-digit sequence, choose the time zone and reset period. Call `code-rule/validate` and `code-rule/preview`. Check the date boundary for operations spanning midnight.

Find supported uses through `code-rule/usage/list` and check the impact before binding the rule. Preview values illustrate the format. Inspect rule history and sequence records after a change.

[Requests and permissions](./api#settings)

Use `dictCode` to reference enabled dictionary entries from a field. The server validates values on save. After editing a dictionary, check its tenant and the stored value as well as the displayed label.
