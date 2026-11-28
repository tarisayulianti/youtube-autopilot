# 333 Collaboration API Reference

## Endpoints (`/server/modules/collaboration/organization-routes.ts`)

- `GET /api/organization`: List all enterprise organizations
- `POST /api/organization`: Create new enterprise organization
- `GET /api/departments`: List departments for organization
- `POST /api/departments`: Create new department
- `GET /api/teams`: List teams (by organization or department)
- `POST /api/teams`: Create new team and assign members
- `GET /api/projects`: List projects (by organization or team)
- `POST /api/projects`: Create new project with workspace & channel bindings
- `GET /api/collaboration`: Get task list, review queue, and approval queue
- `POST /api/collaboration/approval/override`: Execute AI CEO override signoff
- `GET /api/activity`: Retrieve organization audit trail activity feed
- `GET /api/notifications`: Get in-app notifications for active user
- `POST /api/notifications/read`: Mark notification as read
- `GET /api/presence`: Retrieve real-time team presence list
- `POST /api/presence`: Update active user presence state
- `GET /api/organization/health`: Organization health score & metrics audit report
