# 204 — RENDER RUNTIME FLOW SPECIFICATION

## 1. Sequence Diagram

```
[ Queue Engine / Scheduler ]
            │
            ▼
   [ Worker Engine ]
            │
            ├─► 1. Invokes startRenderJob({ jobId, resolution, fps })
            │
            ▼
  [ FFmpeg Render Engine ]
            │
            ├─► 2. Parses RenderManifestV2 -> Timeline
            ├─► 3. Assembles FFmpeg Filtergraphs (Video, Audio, Subtitles, Watermark)
            ├─► 4. Spawns FFmpeg Subprocess
            ├─► 5. Streams stderr/stdout progress & system CPU/RAM metrics
            ├─► 6. Compiles MP4 file to /renders/output/[jobId].mp4 & /renders/output/video.mp4
            ├─► 7. Exports thumbnail.jpg & updates renderJobs/renderOutputs DB
            │
            ▼
   [ Worker Engine ]
            │
            ├─► 8. Detects READY state & retrieves MP4 output path
            │
            ▼
  [ Publisher Engine ]
            │
            └─► 9. Uploads real MP4 file to YouTube via Resumable Upload API
```

---

## 2. Failure Recovery Flow

```
FFmpeg Execution Failure
        │
        ▼
   Retry Count < 3 ?
   ├── YES ──► Backoff (5s / 10s / 20s) ──► Re-spawn FFmpeg Subprocess
   └── NO  ──► Mark job FAILED ──► Log Error Audit ──► Release Worker Slot
```
