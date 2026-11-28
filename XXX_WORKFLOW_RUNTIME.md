# Enterprise Workflow Runtime Engine (Sprint C7.4)

## Runtime Flow

The execution runtime of the Workflow Automation Platform is powered by the **`WorkflowRunner`** and the priority-aware **`WorkflowQueue`**.

### 1. Initiation and Queuing
- When a workflow execution is triggered (either manually via the Cockpit UI, programmatically, or autonomously):
  - A new unique `WorkflowRun` record is instantiated in `Awaiting` or `Pending` state.
  - The job is dispatched into the priority-ordered `WorkflowQueue`.
  - Priority classes handled are `EMERGENCY`, `HIGH`, `MEDIUM`, and `LOW`.
  
### 2. State-Machine Progression & Runner Execution
- The `WorkflowRunner` pulls the run from the queue and loops over each step defined in the `WorkflowDefinition`:
  1. Sets the `currentStepId` inside the `WorkflowRun` record.
  2. Creates a step-specific `WorkflowExecution` tracker.
  3. Executes the target step according to its type (`ACTION`, `PARALLEL`, `CONDITIONAL`, `APPROVAL`).
  4. If the step is an **`APPROVAL`** gate:
     - The runner triggers the `WorkflowApprovalManager` to create a `WorkflowApprovalRecord`.
     - The `WorkflowRun` is set to `AWAITING_APPROVAL` and execution is paused (yielding control back to the event-loop/queue).
     - Execution resumes once an Executive Decision (Approval/Rejection) is posted.

### 3. Fail-Safe Recovery, Retries, and Rollback
- If a step execution encounters an error:
  - If a `retryPolicy` is defined, the engine automatically attempts execution again up to `maxRetries`.
  - If all retries are exhausted, the step enters `FAILED`.
  - The run transitions to `FAILED` and registers the detailed error cause.
  - An append-only audit trail and runtime logs are stored in the historical ledger.
