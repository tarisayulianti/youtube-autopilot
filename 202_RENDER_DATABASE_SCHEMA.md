# 202 — RENDER DATABASE SCHEMA SPECIFICATION

## 1. Data Store Location
State is persisted in `data/app_db.json` and accessed via `server/db.ts`.

---

## 2. Entity Schemas

### 2.1 `renderJobs` Table

```typescript
interface RenderJob {
  id: string; // e.g. "mrender-1700000000000-1234"
  status: 'PREPARING' | 'BUILD_TIMELINE' | 'COMPOSING' | 'RENDERING' | 'VERIFYING' | 'READY' | 'FAILED' | 'CANCELLED';
  progress: number; // 0 - 100
  eta: number; // seconds remaining
  duration: number; // total compilation time in ms
  renderer: string; // e.g. "Autopilot FFmpeg Real Render Engine v4.4"
  outputResolution: string; // "1920x1080" | "1280x720" | "1080x1920"
  fps: number; // 30 or 60
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  ownerJob: string; // Content Factory job reference or task ID
  retryCount?: number;
  workerId?: string;
  currentFrame?: number;
  totalFrames?: number;
  encodingSpeed?: string;
  cpuUsage?: number;
  memoryUsage?: number;
  error?: string | null;
  history: Array<{
    timestamp: string;
    stage: string;
    message: string;
  }>;
  consoleLogs?: string[];
  outputMetadata?: {
    outputPath: string;
    thumbnailPath?: string;
    resolution: string;
    codec: string;
    bitrate: string;
    duration: number;
    fileSize: string;
  };
  timeline?: any;
  sceneComposition?: any;
}
```

### 2.2 `renderOutputs` Table

```typescript
interface RenderOutput {
  id: string; // "out-[timestamp]-[rand]"
  jobId: string;
  outputPath: string;
  thumbnailPath: string;
  resolution: string;
  codec: string;
  durationSec: number;
  fileSizeBytes: number;
  fileSizeMb: string;
  createdAt: string;
}
```

### 2.3 `renderLogs` Table

```typescript
interface RenderLogEntry {
  id: string;
  jobId: string;
  timestamp: string;
  stage: string;
  level: 'INFO' | 'WARN' | 'SUCCESS';
  message: string;
}
```
