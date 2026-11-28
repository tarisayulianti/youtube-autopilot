# SPRINT C7.1 — WORKSPACE DATABASE SCHEMA SPECIFICATION

**Document Reference:** `314_WORKSPACE_DATABASE_SCHEMA.md`  
**Sprint ID:** C7.1 — Multi Workspace Architecture Platform  
**Implementation File:** `/server/modules/workspaces/workspace-db.ts`  

---

## 1. Entity Definitions

### 1.1 Organization Record (`OrganizationRecord`)
- `organizationId`: String (PK, e.g. `org-default-001`)
- `name`: String
- `slug`: String
- `billingProfile`: `{ plan: string, status: string, paymentEmail: string }`
- `ownerId`: String
- `createdAt`: ISO Timestamp
- `updatedAt`: ISO Timestamp

### 1.2 Workspace Record (`WorkspaceRecord`)
- `workspaceId`: String (PK, e.g. `ws-default-prod`)
- `organizationId`: String (FK -> Organization)
- `slug`: String
- `name`: String
- `description`: String
- `timezone`: String
- `locale`: String
- `region`: String
- `status`: Enum (`ACTIVE` | `SUSPENDED` | `ARCHIVED`)
- `ownerId`: String
- `createdAt`: ISO Timestamp
- `updatedAt`: ISO Timestamp
- `archivedAt`: Optional ISO Timestamp
- `version`: Integer

### 1.3 Workspace Member (`WorkspaceMember`)
- `memberId`: String (PK)
- `workspaceId`: String (FK -> Workspace)
- `userId`: String
- `email`: String
- `name`: String
- `role`: Enum (`OWNER` | `ADMIN` | `OPERATOR` | `ANALYST` | `VIEWER`)
- `status`: Enum (`ACTIVE` | `INVITED` | `SUSPENDED`)
- `joinedAt`: ISO Timestamp
- `lastActiveAt`: ISO Timestamp

### 1.4 Workspace Channel (`WorkspaceChannel`)
- `channelId`: String (PK)
- `workspaceId`: String (FK -> Workspace)
- `youtubeChannelId`: String
- `title`: String
- `customUrl`: String
- `isPrimary`: Boolean
- `subscriberCount`: Integer
- `status`: Enum (`ACTIVE` | `DISCONNECTED` | `SUSPENDED`)
- `addedAt`: ISO Timestamp

### 1.5 Workspace Config (`WorkspaceConfig`)
- `workspaceId`: String (PK -> Workspace)
- `timezone`: String
- `language`: String
- `currency`: String
- `brandName`: String
- `aiProvider`: String
- `renderProvider`: String
- `voiceProvider`: String
- `retentionDays`: Integer
- `autoPublish`: Boolean

### 1.6 Workspace Quota (`WorkspaceQuota`)
- `workspaceId`: String (PK -> Workspace)
- `storageMbUsed`: Number
- `storageMbLimit`: Number
- `monthlyRendersUsed`: Number
- `monthlyRendersLimit`: Number
- `monthlyAiTokensUsed`: Number
- `monthlyAiTokensLimit`: Number
- `apiCallsUsed`: Number
- `apiCallsLimit`: Number
