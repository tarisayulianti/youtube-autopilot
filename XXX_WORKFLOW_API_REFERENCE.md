# Enterprise Workflow API Reference (Sprint C7.4)

## Endpoints

### 1. Telemetry & Health
- `GET /api/workflows/health`: Returns overall health score, active runners, and queue depth.
- `GET /api/workflows/monitor`: Returns real-time telemetry, active runs, pending approvals, and logs.

### 2. Workflow Management
- `GET /api/workflows`: List all workflows for an organization.
- `GET /api/workflows/:workflowId`: Fetch single workflow definition.
- `POST /api/workflows`: Create new workflow.
- `PUT /api/workflows/:workflowId`: Update existing workflow definition.
- `DELETE /api/workflows/:workflowId`: Delete workflow definition.
- `POST /api/workflows/:workflowId/clone`: Clone workflow definition.

### 3. Execution Control
- `POST /api/workflows/:workflowId/trigger`: Trigger a new workflow execution run.
- `POST /api/workflows/runs/:runId/retry`: Retry failed run.
- `POST /api/workflows/runs/:runId/pause`: Pause active run.
- `POST /api/workflows/runs/:runId/resume`: Resume paused run.
- `POST /api/workflows/runs/:runId/cancel`: Cancel active run.

### 4. Templates & Approvals
- `GET /api/workflows/templates/catalog`: List available system templates.
- `POST /api/workflows/templates/:templateId/instantiate`: Instantiate workflow from template.
- `GET /api/workflows/approvals/pending`: List pending executive approval requests.
- `POST /api/workflows/approvals/:approvalId/decide`: Approve or reject approval gate.

### 5. Audit & History
- `GET /api/workflows/runs/:runId/history`: Get event history trail.
- `GET /api/workflows/runs/:runId/logs`: Get step execution logs.
- `GET /api/workflows/:workflowId/export`: Export workflow definition as JSON.
- `POST /api/workflows/import`: Import workflow definition.
