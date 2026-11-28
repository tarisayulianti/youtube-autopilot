# 02_WORKSPACE_SCOPE_AUDIT.md
## SPRINT P0.3 — Phase 2 & 3: Workspace Scope & API Audit Report

### Scope Comparison & Gap Analysis

#### Previously Requested Scopes (Before Audit Fix)
In `google-routes.ts` line 106-109, the OAuth connector requested ONLY the following scopes:
1. `openid`
2. `https://www.googleapis.com/auth/userinfo.profile`
3. `https://www.googleapis.com/auth/userinfo.email`
4. `https://www.googleapis.com/auth/youtube.readonly`
5. `https://www.googleapis.com/auth/yt-analytics.readonly`

#### Scope Gaps Identified
| Service | Required OAuth Scope | Previously Configured? | Previous HTTP Status | Root Cause |
|---|---|---|---|---|
| **Google Drive** | `https://www.googleapis.com/auth/drive.readonly` | NO | `403 Forbidden` | Access token lacks permission to query Drive API |
| **Google Calendar** | `https://www.googleapis.com/auth/calendar.readonly` | NO | `403 Forbidden` | Access token lacks permission to query Calendar API |
| **Google Sheets** | `https://www.googleapis.com/auth/spreadsheets.readonly` | NO | `403 Forbidden` | Access token lacks permission to query Sheets / Drive API |
| **Gmail** | `https://www.googleapis.com/auth/gmail.readonly` | NO | `403 Forbidden` | Access token lacks permission to query Gmail API |
| **YouTube** | `https://www.googleapis.com/auth/youtube.readonly` | YES | `200 OK` | YouTube scope was present |

---

### Root Cause Analysis of 403 Errors

When `GoogleWorkspaceService.fetchTelemetry()` executed during background syncs, it attempted to call the following REST endpoints using the issued OAuth access token:
1. `https://www.googleapis.com/drive/v3/about?fields=storageQuota`
2. `https://www.googleapis.com/drive/v3/files`
3. `https://www.googleapis.com/calendar/v3/users/me/calendarList`
4. `https://www.googleapis.com/calendar/v3/calendars/primary/events`
5. `https://gmail.googleapis.com/gmail/v1/users/me/profile`
6. `https://gmail.googleapis.com/gmail/v1/users/me/labels/INBOX`

Because the access token returned by Google during authorization was scoped **only** for YouTube and Identity Profile, Google's API gateway rejected all Workspace endpoints with `403 Forbidden` (`INSUFFICIENT_PERMISSIONS`).

---

### Corrective Action Applied

1. Updated `google-routes.ts` `/connect` endpoint to include all required Google Workspace scopes:
   - `https://www.googleapis.com/auth/drive.readonly`
   - `https://www.googleapis.com/auth/calendar.readonly`
   - `https://www.googleapis.com/auth/gmail.readonly`
   - `https://www.googleapis.com/auth/spreadsheets.readonly`
   - `https://www.googleapis.com/auth/youtube.readonly`
   - `https://www.googleapis.com/auth/yt-analytics.readonly`

2. Enhanced `GoogleWorkspaceService` in `server/connectors/google/google-workspace-service.ts` with per-service fault tolerance (`Promise.all` with individual `.catch()` handlers). If an individual API endpoint is unavailable or restricted by enterprise admin policy, the remaining active services continue to process live data cleanly.
