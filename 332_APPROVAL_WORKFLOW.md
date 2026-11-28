# 332 Approval Workflow Specification

## Approval Engine (`/server/modules/collaboration/approval-engine.ts`)

### Approval Types
- `PUBLISHING`: Signoff for automated YouTube video publication
- `THUMBNAIL`: Visual asset design signoff
- `TITLE`: Headline & SEO title signoff
- `STRATEGY`: Channel posting cadence or niche pivot signoff
- `EXECUTIVE`: High-budget or policy exception signoff

### Approval Execution Modes
1. **SINGLE**: Requires 1 designated approver signoff.
2. **MULTI**: Requires signoff from all assigned approvers.
3. **SEQUENTIAL**: Requires step-by-step sequential approvals.
4. **PARALLEL**: Approvers can sign off concurrently in any order.
5. **EMERGENCY**: Expedited priority signoff with incident logging.
6. **AUTO**: Policy-driven automated approval based on risk threshold.

### Workflow Lifecycle States
`DRAFT` → `REVIEW` → (`APPROVED` | `REJECTED` | `REVISION`) → `PUBLISHED` → `ARCHIVED`

### Executive CEO Override
The AI CEO can trigger an immediate override on any approval request via `POST /api/collaboration/approval/override`.
