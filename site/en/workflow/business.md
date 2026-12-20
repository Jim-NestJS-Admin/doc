# Business document approval

Reviewers need the submitted document as it was at submission. Choose the snapshot fields separately from live business fields.

## Connect and verify

1. Check resource registration in `BusinessSources`, submission permission and workflow binding. Use `reviewFields` for parent fields and `reviewLines` for children.
2. Submit a test document. Check that status, application and snapshot refer to one submission. Keep sensitive fields out of previews.
3. Reject, change one field and resubmit. Compare revisions and check that the old snapshot is intact. Revoke read access and verify denial.

[Suppliers](../examples/starter) · [CMS review](../cms/approval) · [Business MCP](../mcp/mcp)
