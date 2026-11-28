# SPRINT C6.4 — OPERATIONS API REFERENCE

**Document Reference:** `309_OPERATIONS_API_REFERENCE.md`  
**Sprint ID:** C6.4 — Autonomous Operations & Production Automation Platform  
**Implementation File:** `/server/modules/operations/operations-routes.ts`  

---

## 1. REST Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| **GET** | `/api/operations/health` | Returns platform-wide operational health summary score & subsystem statuses. |
| **GET** | `/api/operations/dashboard` | Returns unified operations cockpit state (health, incidents, repairs, maintenance, optimizations, capacity). |
| **GET** | `/api/operations/incidents` | Lists active and historical operational incidents. |
| **POST** | `/api/operations/incident` | Creates a new operational incident record. |
| **GET** | `/api/operations/history` | Returns repair, maintenance, and optimization history log. |
| **GET** | `/api/operations/maintenance` | Enumerates scheduled and completed maintenance jobs. |
| **POST** | `/api/operations/maintenance` | Triggers on-demand maintenance task execution. |
| **GET** | `/api/operations/optimization` | Retrieves latency and FPS performance optimization logs. |
| **POST** | `/api/operations/optimize` | Executes targeted performance optimization pulse. |
| **GET** | `/api/operations/capacity` | Returns predictive resource growth forecasts (30/90/180/365 days). |
| **POST** | `/api/operations/repair` | Triggers autonomous self-healing on specified subsystem. |
| **POST** | `/api/operations/automation/run` | Triggers a complete zero-touch autonomous operational cycle. |
