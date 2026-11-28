# Module 15 Queue Database Schema

This document details the persistent database schema and type definitions of the Runtime Queue Engine.

---

## 1. Unified TypeScript Interfaces (`/src/types.ts`)

The queue structures are declared in `/src/types.ts` to enforce static type checking across the entire full-stack application boundary:

```typescript
export type QueueTaskStatus = 
  | 'PENDING' 
  | 'WAITING' 
  | 'RUNNING' 
  | 'SUCCESS' 
  | 'FAILED' 
  | 'CANCELLED' 
  | 'RETRYING';

export type QueueTaskPriority = 'low' | 'medium' | 'high';

export interface QueueTask {
  id: string;                  // Deterministic reference uuid / key
  createdAt: string;           // ISO 8601 Timestamp
  updatedAt: string;           // ISO 8601 Timestamp
  status: QueueTaskStatus;     // Finite state
  priority: QueueTaskPriority; // priority weight
  channelId: string;           // Associated target channel ID
  videoId: string | null;      // Linked video record ID (filled on SUCCESS)
  taskType: string;            // E.g., "publish_video"
  createdBy: 'operator' | 'autopilot' | 'system';
  attempts: number;            // Monotonic execution attempt counter
  lastError: string | null;    // Diagnostic exception string
  payload: {                   // Custom video metadata dictionary
    title: string;
    description?: string;
    category?: string;
    views?: number;
    ctr?: number;
    [key: string]: any;
  };
}

export interface QueueHistoryEntry {
  id: string;                  // Immutable audit log ID
  taskId: string;              // Foreign key referencing QueueTask.id
  timestamp: string;           // ISO 8601 Timestamp
  action: string;              // Trigger action (e.g. "ENQUEUE", "EXECUTE_SUCCESS")
  operator: string;            // Trigger agent (e.g., "autopilot", "operator")
  details: string;             // Human-readable diagnostic trace details
}
```

---

## 2. Global JSON Database Structure (`/server/db.ts`)

The tables are integrated directly into the `DatabaseStructure` interface under `/server/db.ts` to ensure automatic persistence and recovery:

```json
{
  "publishingQueue": [
    {
      "id": "task-uuid-example",
      "createdAt": "2026-07-29T03:00:00.000Z",
      "updatedAt": "2026-07-29T03:05:00.000Z",
      "status": "SUCCESS",
      "priority": "high",
      "channelId": "channel-001",
      "videoId": "vid-12345",
      "taskType": "publish_video",
      "createdBy": "autopilot",
      "attempts": 1,
      "lastError": null,
      "payload": {
        "title": "I Built an AI Agent to Run My YouTube Channel on Autopilot",
        "description": "Continuous learning loop uploaded autonomously.",
        "category": "Tech",
        "views": 94000,
        "ctr": 8.9
      }
    }
  ],
  "publishingQueueHistory": [
    {
      "id": "hist-uuid-example",
      "taskId": "task-uuid-example",
      "timestamp": "2026-07-29T03:00:00.000Z",
      "action": "ENQUEUE",
      "operator": "autopilot",
      "details": "Queue task enqueued by autonomous scheduler."
    }
  ]
}
```
