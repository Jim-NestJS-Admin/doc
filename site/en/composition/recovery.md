# Orchestration and recovery

Consider a transfer where dispatch succeeds but receipt times out. Replaying the whole transfer could dispatch twice. Identify the commit boundary of each step first.

## Choose the execution model

| Scenario | Method | Verification |
| --- | --- | --- |
| Same database | Pass the transaction manager to each action | Failure in step two leaves neither change |
| Separate commits | Register keys, retry rules and compensating actions | Retrying does not duplicate the first write |
| Unknown receipt | Pause and reconcile the execution ID | Resume or compensate only after reconciliation |

## Rehearse recovery

Register the [example actions](../generator/codegen) in an isolated project. Simulate a timeout in step two and inspect the run history, last successful step and recovery request. Repeating the business key should produce one effective result. See the registry, plan and monitor in `server/src/core/composition/`.

Route human decisions through [workflows](../workflow/workflow). Use [business MCP](../mcp/mcp) for combined reads without granting writes.
