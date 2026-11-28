# SPRINT C7.1 — WORKSPACE ISOLATION MODEL SPECIFICATION

**Document Reference:** `315_WORKSPACE_ISOLATION_MODEL.md`  
**Sprint ID:** C7.1 — Multi Workspace Architecture Platform  
**Implementation File:** `/server/modules/workspaces/workspace-context.ts`  

---

## 1. Zero-Leakage Data Isolation Enclosure

Sprint C7.1 establishes strict logical multi-tenant isolation across all backend layers:

1. **Context Resolution:** The Express middleware `workspaceContextResolver` parses `x-workspace-id` HTTP request headers or query parameters and resolves the active `WorkspaceContext`.
2. **Database Query Filtering:** All downstream entity queries (renders, decisions, channels, memory, business metrics) inspect `req.workspaceContext.workspaceId` and filter results exclusively for the current workspace.
3. **Storage Directory Segregation:** Workspace storage assets (rendered MP4s, media uploads, knowledge vectors, audio assets) are partitioned by workspace ID (`/data/workspaces/:workspaceId/*`).
4. **Quota Metering Boundary:** Metered API usage, AI token consumption (Gemini / Imagen / ElevenLabs), and FFmpeg hardware render cycles are strictly recorded against individual workspace quota buckets.
