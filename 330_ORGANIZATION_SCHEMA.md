# 330 Organization Schema Specification

## Data Schema Reference (`/server/modules/collaboration/organization-db.ts`)

### 1. Enterprise Organization Record
- `organizationId`: String (e.g. `org-default-001`)
- `name`: String
- `ownerId`: String
- `billingPlan`: "STARTER" | "PRO_SCALE" | "ENTERPRISE_CUSTOM"
- `industry`: String
- `region`: String
- `timezone`: String
- `status`: "ACTIVE" | "SUSPENDED" | "ARCHIVED"
- `createdAt`: ISO Timestamp
- `updatedAt`: ISO Timestamp

### 2. Department Record
- `departmentId`: String (e.g. `dept-media-001`)
- `organizationId`: String
- `name`: String
- `slug`: String
- `description`: String
- `headUserId`: String
- `status`: "ACTIVE" | "ARCHIVED"

### 3. Team Record
- `teamId`: String (e.g. `team-tech-content`)
- `departmentId`: String
- `organizationId`: String
- `name`: String
- `slug`: String
- `leadUserId`: String
- `members`: String[] (array of userIds)
- `status`: "ACTIVE" | "ARCHIVED"

### 4. Project Record
- `projectId`: String (e.g. `proj-youtube-scaling`)
- `teamId`: String
- `organizationId`: String
- `name`: String
- `description`: String
- `workspaceIds`: String[]
- `channelIds`: String[]
- `objectives`: String[]
- `status`: "PLANNING" | "ACTIVE" | "ON_HOLD" | "COMPLETED" | "ARCHIVED"
- `priority`: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
- `budgetUsd`: Number
- `deadline`: ISO Timestamp
- `progressPct`: Number
