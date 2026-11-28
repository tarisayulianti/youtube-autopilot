# 331 Team Collaboration Model Specification

## Team Engines & Member Roles (`/server/modules/collaboration/team-engine.ts`)

### Team Member Roles
- **LEAD**: Full management over team projects, workspace assignments, and member roster.
- **SENIOR_OPERATOR**: Can initiate video rendering, thumbnail designs, and request publishing signoff.
- **ANALYST**: Monitors CTR, retention telemetry, and revenue metrics across team projects.
- **REVIEWER**: Reviews video scripts, title options, and thumbnail visual assets in review queue.
- **MEMBER**: Standard team operational member.

### Collaboration Tasks
Tasks bind explicitly to `organizationId`, `departmentId`, `teamId`, `projectId`, `workspaceId`, and `channelId`, ensuring cross-hierarchy traceability for every action.
