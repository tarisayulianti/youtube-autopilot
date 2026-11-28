# Enterprise Workflow Database & Schema Specification (Sprint C7.4)

## Storage Paradigms

All workflow state is managed via an isolated append-only ledger residing in `/server/modules/workflow/workflow-db.ts`.

### Core Collections & Entities

1. **`WorkflowDefinition`**
   - `workflowId`: Primary key
   - `organizationId`, `workspaceId`, `channelId`
   - `name`, `description`, `version`
   - `triggerType`: `MANUAL` | `SCHEDULED` | `EVENT_DRIVEN` | `WEBHOOK` | `AI_AUTONOMOUS`
   - `steps`: Array of `WorkflowStep` (`stepId`, `name`, `type`, `handler`, `config`, `retryPolicy`)
   - `status`: `ACTIVE` | `PAUSED` | `ARCHIVED` | `DRAFT`

2. **`WorkflowRun`**
   - `runId`: Primary key
   - `workflowId`, `workflowVersion`
   - `status`: `PENDING` | `RUNNING` | `PAUSED` | `AWAITING_APPROVAL` | `COMPLETED` | `FAILED` | `CANCELLED`
   - `currentStepId`
   - `inputPayload`, `outputPayload`
   - `retryCount`, `maxRetries`

3. **`WorkflowExecution`**
   - Step-level execution tracking (`executionId`, `runId`, `stepId`, `status`, `inputData`, `outputData`, `errorMessage`)

4. **`WorkflowApprovalRecord`**
   - Executive signoff gates (`approvalId`, `runId`, `stepId`, `status`, `approverUserId`, `decisionComment`)

5. **`WorkflowHistoryRecord` & `WorkflowLogRecord`**
   - Immutable audit trail logs.
