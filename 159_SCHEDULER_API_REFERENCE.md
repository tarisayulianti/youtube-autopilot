# 159. Scheduler API Reference

This document serves as the comprehensive REST API specification for the **Autonomous Scheduler Engine** mounted under `/api/publishing/` inside `/server/modules/youtube/scheduler-routes.ts`.

---

## 1. Route Namespace Summary

| Method | Endpoint | Description | Scope |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/publishing/schedules` | Lists all defined schedules and the latest 20 audit logs | Client-UI / Diagnostics |
| **POST** | `/api/publishing/schedules` | Creates a new schedule and computes initial next execution | CRUD |
| **GET** | `/api/publishing/schedules/:id` | Retrieves a single schedule by UUID | CRUD |
| **PUT** | `/api/publishing/schedules/:id` | Updates schedule parameters and re-aligns next execution | CRUD |
| **PATCH** | `/api/publishing/schedules/:id` | Partially modifies parameters (e.g. toggling `enabled`) | CRUD |
| **DELETE** | `/api/publishing/schedules/:id` | Deletes a schedule | CRUD |
| **GET** | `/api/publishing/scheduler` | Exposes engine running state, poll counters, and delays | Observability / Health |
| **POST** | `/api/publishing/scheduler/run` | Forces an immediate manual polling evaluation cycle | Admin Override |

---

## 2. API Endpoint Specifications

### A. List Schedules
- **Endpoint**: `GET /api/publishing/schedules`
- **Response Schema**:
```json
{
  "success": true,
  "schedules": [
    {
      "id": "e00fb31c-b26a-4934-8c87-8b065f4d8961",
      "title": "Weekly Tech Podcast Stream",
      "description": "Weekly autonomous tech outline dispatch",
      "channelId": "channel-001",
      "publishDate": "2026-07-29",
      "publishTime": "18:30",
      "timezone": "UTC",
      "priority": "medium",
      "repeatType": "WEEKLY",
      "repeatInterval": 1,
      "enabled": true,
      "nextExecution": 1782349120000,
      "lastExecution": null,
      "createdAt": 1782262720000
    }
  ],
  "logs": [
    {
      "id": "670ab22c-a224-41da-a75d-f1a5665a3cf1",
      "scheduleId": "e00fb31c-b26a-4934-8c87-8b065f4d8961",
      "action": "CREATE",
      "level": "INFO",
      "message": "Schedule 'Weekly Tech Podcast Stream' created successfully. Initial execution computed for 2026-07-29T18:30:00.000Z.",
      "timestamp": 1782262720000
    }
  ]
}
```

---

### B. Create Schedule
- **Endpoint**: `POST /api/publishing/schedules`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
```json
{
  "title": "Daily AI News Briefing",
  "description": "Trigger daily AI metadata assembly tasks",
  "channelId": "channel-001",
  "publishDate": "2026-07-30",
  "publishTime": "12:00",
  "timezone": "UTC",
  "priority": "high",
  "repeatType": "DAILY",
  "repeatInterval": 1
}
```
- **Response Schema**:
```json
{
  "success": true,
  "message": "Schedule created successfully.",
  "schedule": {
    "id": "8fa80456-e41c-4b5b-9d6f-7e8cc94b621e",
    "title": "Daily AI News Briefing",
    "nextExecution": 1782417600000,
    "enabled": true
  }
}
```

---

### C. Toggle / Patch Schedule State
- **Endpoint**: `PATCH /api/publishing/schedules/:id`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
```json
{
  "enabled": false
}
```
- **Response Schema**:
```json
{
  "success": true,
  "message": "Schedule updated successfully.",
  "schedule": {
    "id": "8fa80456-e41c-4b5b-9d6f-7e8cc94b621e",
    "enabled": false
  }
}
```

---

### D. Scheduler Diagnostics Health Gate
- **Endpoint**: `GET /api/publishing/scheduler`
- **Response Schema**:
```json
{
  "success": true,
  "scheduler": {
    "running": true,
    "totalSchedules": 3,
    "enabledSchedules": 2,
    "disabledSchedules": 1,
    "executedToday": 4,
    "missedRecoveriesCount": 1,
    "lastPoll": 1782264930000,
    "now": 1782264945000
  }
}
```

---

### E. Manual Scheduler Override Trigger
- **Endpoint**: `POST /api/publishing/scheduler/run`
- **Response Schema**:
```json
{
  "success": true,
  "message": "Scheduler evaluation cycle triggered successfully.",
  "scheduler": {
    "running": true,
    "totalSchedules": 3,
    "lastPoll": 1782264948000
  }
}
```
*Note: This bypasses the 30-second sleep interval, forcing an immediate transactional scan of the active schedules table.*
