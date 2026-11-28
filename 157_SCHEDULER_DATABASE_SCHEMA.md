# 157. Scheduler Database Schema

This document specifies the database schemas, interfaces, and type mappings configured for the **Autonomous Scheduler Engine** inside `/src/types.ts` and `/server/db.ts`.

---

## 1. Relational Entity Mapping

The database schema adds two key tables: **schedules** and **schedulerAuditLogs**, which complement the existing **publishingQueue** and **publishingQueueHistory** collections.

```
       +───────────────────────+                 +───────────────────────+
       |    PublishSchedule    |                 |   SchedulerAuditLog   |
       +───────────────────────+                 +───────────────────────+
       | id (Primary Key) [str]| ◄────────────── | id (Primary Key) [str]|
       | title [string]        |                 | scheduleId [string]   |
       | description [string]  |                 | level ("INFO"|"WARN") |
       | channelId [string]    |                 | message [string]      |
       | publishDate [string]  |                 | timestamp [number]    |
       | publishTime [string]  |                 +───────────────────────+
       | timezone [string]     |
       | priority [Priority]   |
       | repeatType [Repeat]   |                 +───────────────────────+
       | repeatInterval [num]  |                 |       QueueTask       |
       | enabled [boolean]     |                 +───────────────────────+
       | nextExecution [number]| ──────────────► | id (Primary Key) [str]|
       | lastExecution [number]|                 | payload.scheduleId    |
       | createdAt [number]    |                 | payload.execTime      |
       +───────────────────────+                 +───────────────────────+
```

---

## 2. Type Specifications

### A. PublishSchedule Definition
Declares the criteria for recurring task injection:

```typescript
export type RepeatType = 'DAILY' | 'WEEKLY' | 'MONTHLY';

export interface PublishSchedule {
  id: string;              // Unique UUID identifier
  title: string;           // Operator-defined schedule label
  description?: string;    // Expanded schedule notes
  channelId: string;       // Target YouTube channel index
  publishDate: string;     // Start date formatted as YYYY-MM-DD
  publishTime: string;     // Dispatch time formatted as HH:MM
  timezone: string;        // UTC or regional timezone setting
  priority: 'low' | 'medium' | 'high'; // Weight assigned to enqueued tasks
  repeatType: RepeatType;  // Interval cadence unit
  repeatInterval: number;  // Multiplier for repeatType (e.g. 2 means every 2 days)
  enabled: boolean;        // Activation status toggle
  nextExecution: number;   // Epoch timestamp (ms) of the next execution slot
  lastExecution?: number;  // Epoch timestamp (ms) of the previous execution
  createdAt: number;       // Epoch timestamp (ms) of entry creation
}
```

### B. SchedulerAuditLog Definition
Aggregates logs detailing recoveries, errors, and automated enqueues:

```typescript
export interface SchedulerAuditLog {
  id: string;              // Unique UUID identifier
  scheduleId?: string;     // Related schedule identifier reference
  action: string;          // Action identifier (e.g., "TRIGGER", "RECOVERY")
  level: 'INFO' | 'WARN' | 'RECOVERY' | 'ERROR'; // Severity indicator
  message: string;         // Human-readable audit text
  timestamp: number;       // Epoch timestamp (ms)
}
```

---

## 3. Persistent Flat Database Structuring

Inside `/server/db.ts`, the database container structures are formally registered:

```typescript
export interface DatabaseStructure {
  // Existing tables...
  publishingQueue: QueueTask[];
  publishingQueueHistory: QueueHistoryEntry[];
  
  // New Tables (Sprint C3.4)
  schedules: PublishSchedule[];
  schedulerAuditLogs: SchedulerAuditLog[];
}
```

And initialized with standard empty structures upon file-system bootstrapping:

```typescript
const defaultDB: DatabaseStructure = {
  // Existing defaults...
  publishingQueue: [],
  publishingQueueHistory: [],
  
  // New Defaults
  schedules: [],
  schedulerAuditLogs: []
};
```

---

## 4. Query & Join Logic Constraints

- **Join Schedules on Queue Tasks**: When listing tasks in the monitor, the system references `task.payload.scheduleId === schedule.id` to map dynamic dependencies.
- **Cascading Integrity**: If an operator deletes a `PublishSchedule`, any historical queue tasks remain in the queue history for auditing purposes, but the `schedules` row is removed.
- **Next-Run Recalculation**: On schedule creation or save, the engine calculates and writes `nextExecution` immediately. This ensures that the polling loop only reads pre-calculated epoch timestamps (`nextExecution`), which simplifies polling down to a single numeric comparison (`now >= nextExecution`).
