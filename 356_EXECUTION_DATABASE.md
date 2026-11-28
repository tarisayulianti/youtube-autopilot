# 356 - Execution Database Model Specification

This document details the structures, data schemas, and parameters tracked by the in-memory Execution Database.

## Entities & Data Schemas

### 1. `ExecutionSession`
- **`id`** (`string`): Unique session ID.
- **`goalId`** (`string`): disovered Goal ID target.
- **`planId`** (`string`): Associated plan ID.
- **`workflowId`** (`string`): Executing workflow ID.
- **`assignedAgentId`** (`string`): Allocated synthetic Agent ID.
- **`state`** (`ExecutionState`): Current system status (e.g. READY, RUNNING, COMPLETED).
- **`dispatchStrategy`** (`DispatchStrategy`): Selected queue allocation logic.
- **`estimatedRuntimeMs`** (`number`): Pre-evaluated expected duration.
- **`elapsedRuntimeMs`** (`number`): Tracked active runtime in milliseconds.
- **`estimatedCostUsd`** (`number`): Financial calculation budget.
- **`estimatedConfidencePercent`** (`number`): Mathematical confidence score.
- **`eta`** (`string`): Target finish time in ISO date string format.
- **`cpuCostPercent`** (`number`): Active session CPU payload share.
- **`memoryCostMb`** (`number`): RAM usage estimation.
- **`aiTokenCost`** (`number`): Core AI tokens consumed.
- **`retryCount`** (`number`): Cumulative retry loops.
- **`recoveryCount`** (`number`): Cumulative autonomous repairs triggered.

### 2. `ExecutionEvent`
- **`id`** (`string`): Event logging ID.
- **`sessionId`** (`string`): Associated Execution session.
- **`timestamp`** (`string`): System logging timestamp.
- **`state`** (`ExecutionState`): Transition status context.
- **`message`** (`string`): Informational log description.
