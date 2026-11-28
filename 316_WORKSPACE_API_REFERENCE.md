# SPRINT C7.1 — WORKSPACE API REFERENCE

**Document Reference:** `316_WORKSPACE_API_REFERENCE.md`  
**Sprint ID:** C7.1 — Multi Workspace Architecture Platform  
**Implementation File:** `/server/modules/workspaces/workspace-routes.ts`  

---

## 1. REST Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| **GET** | `/api/workspaces` | Lists all workspaces for an organization. |
| **POST** | `/api/workspaces` | Provisions a new workspace tenant. |
| **GET** | `/api/workspaces/organizations` | Retrieves top-level enterprise organization records. |
| **POST** | `/api/workspaces/organizations` | Creates a new enterprise organization. |
| **GET** | `/api/workspaces/health` | Audits tenant health across storage, channels, members, AI, and security. |
| **GET** | `/api/workspaces/:id` | Returns workspace details by workspace ID. |
| **PUT** | `/api/workspaces/:id` | Updates workspace properties. |
| **DELETE** | `/api/workspaces/:id` | Soft-deletes / archives a workspace. |
| **POST** | `/api/workspaces/:id/archive` | Archives a workspace. |
| **POST** | `/api/workspaces/:id/restore` | Restores an archived workspace to active status. |
| **POST** | `/api/workspaces/:id/clone` | Clones workspace configuration and structure. |
| **GET** | `/api/workspaces/:id/export` | Exports workspace structure as JSON specification. |
| **POST** | `/api/workspaces/import` | Imports a workspace from JSON specification. |
| **GET** | `/api/workspaces/:id/members` | Enumerates team members assigned to a workspace. |
| **POST** | `/api/workspaces/:id/members` | Invites a new team member to a workspace. |
| **GET** | `/api/workspaces/:id/channels` | Retrieves YouTube channels owned by a workspace. |
| **POST** | `/api/workspaces/:id/channels` | Connects a YouTube channel to a workspace. |
| **GET** | `/api/workspaces/:id/storage` | Returns media and asset storage breakdown. |
| **POST** | `/api/workspaces/:id/storage/purge` | Purges temporary cache storage for a workspace. |
| **GET** | `/api/workspaces/:id/quotas` | Retrieves metered usage and resource forecast. |
| **GET** | `/api/workspaces/:id/config` | Returns localized configuration settings. |
| **PUT** | `/api/workspaces/:id/config` | Updates workspace configuration settings. |
| **POST** | `/api/workspaces/migration/run` | Triggers zero-downtime default workspace migration. |
