# SPRINT C6.3 — ROLE BASED ACCESS CONTROL (RBAC) MODEL SPECIFICATION

**Document Reference:** `298_RBAC_MODEL.md`  
**Sprint ID:** C6.3 — Production Security, Governance & Compliance Platform  
**Implementation File:** `/server/core/security/rbac-engine.ts`  

---

## 1. Role Matrix

The platform enforces 6 distinct roles across all modules:

| Role | Permissions Included |
| :--- | :--- |
| **SUPER_ADMIN** | All permissions (`publish_video`, `delete_video`, `modify_strategy`, `approve_budget`, `manage_users`, `manage_api_keys`, `execute_readiness_scan`, `trigger_backup`, `manage_secrets`, etc.) |
| **CEO** | `publish_video`, `regenerate_assets`, `modify_strategy`, `approve_budget`, `export_reports`, `execute_readiness_scan`, `view_analytics` |
| **OPERATOR** | `publish_video`, `regenerate_assets`, `export_reports`, `view_analytics` |
| **ANALYST** | `export_reports`, `view_analytics` |
| **VIEWER** | `view_analytics` |
| **API_CLIENT** | `publish_video`, `export_reports`, `view_analytics` |

---

## 2. Permission Verification

The `rbacEngine.hasPermission(role, permission)` method evaluates requests in real time before executing protected server-side operations.
