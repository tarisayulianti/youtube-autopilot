> **KOREKSI — 29 Nov 2026:** Klaim skor, persentase, status "CERTIFIED" / "100% ..." / "GO-LIVE", dan angka kinerja (uptime, latensi, MRR, skor) di dokumen ini dibuat SEBELUM audit independen 28 Nov 2026 dan TIDAK PERNAH diukur dengan metode yang bisa direproduksi. Audit 28 Nov 2026 menemukan 6 temuan kritis (K1–K6), 9 tinggi (T1–T9), dan 6 sedang (S1–S6). Jangan jadikan dokumen ini sebagai bukti kesiapan produksi, kualitas, atau kinerja. Klaim individual yang sudah dikoreksi ditandai "belum terverifikasi" / "belum terukur" / "contoh" di tempatnya.

---

# 200 — REAL VIDEO RENDERING ENGINE ARCHITECTURE (FFMPEG INTEGRATION)

## 1. Executive Summary

Sprint C4.4 converts the AI Render Orchestration Engine from a simulated/mock stage synthesizer into a production-grade **FFmpeg Video Rendering Engine**.

The system consumes `RenderManifestV2` objects and compiles them into valid, playable H.264/AAC MP4 video packets.

---

## 2. Architectural Overview

```
RenderManifestV2
      │
      ▼
Timeline Parser (timeline-parser.ts)
      │
      ▼
Scene Composer & Filtergraph Builder (video-composer.ts, audio-mixer.ts)
      │
      ▼
FFmpeg Process Execution Engine (ffmpeg-engine.ts, ffmpeg-helper.ts)
      │
      ├──────► Subtitle Burner (subtitle-burner.ts)
      ├──────► Thumbnail Embedder (thumbnail-embedder.ts)
      └──────► Watermark Engine (watermark-engine.ts)
      │
      ▼
Real MP4 Packet Creation (/renders/output/[jobId].mp4 & /renders/output/video.mp4)
      │
      ▼
Worker & Publisher Engine (Resumable YouTube Uploader)
```

---

## 3. Core Subsystems & Components

### 3.1 FFmpeg Engine (`server/modules/render-engine/ffmpeg-engine.ts`)
- Spawns local FFmpeg binary subprocesses.
- Collects `stdout` and `stderr` streams in real time.
- Parses progress metrics: `frame`, `fps`, `speed`, `bitrate`, `outTimeMs`, `progressPercent`.
- Manages retry logic (3 retries with 5s, 10s, 20s backoffs).

### 3.2 Timeline Parser (`server/modules/render-engine/timeline-parser.ts`)
- Converts `RenderManifestV2` into isolated visual, audio, caption, and graphic overlay tracks.

### 3.3 Video Composer (`server/modules/render-engine/video-composer.ts`)
- Constructs video filtergraphs for background environments, title overlays, resolution adaptations (`1920x1080`, `1280x720`, `1080x1920`), and outro slates.

### 3.4 Audio Mixer (`server/modules/render-engine/audio-mixer.ts`)
- Mixes narration, background music, and ambient audio loops with `loudnorm` loudness normalization (`I=-16:TP=-1.5:LRA=11`).

### 3.5 Subtitle Burner (`server/modules/render-engine/subtitle-burner.ts`)
- Generates SRT/WebVTT caption files and burns captions onto video frames via `subtitles` filter.

### 3.6 Thumbnail Embedder (`server/modules/render-engine/thumbnail-embedder.ts`)
- Exports standalone `thumbnail.jpg` and embeds cover image into output MP4 container metadata.

### 3.7 Watermark Engine (`server/modules/render-engine/watermark-engine.ts`)
- Overlays PNG/SVG branding watermarks with configurable opacity, position (`TOP_RIGHT`, `BOTTOM_RIGHT`, etc.), and padding.

---

## 4. Pipeline Integration & Backward Compatibility

- **Worker & Publisher Integration**: Worker executes `startRenderJob`, polls until status is `READY`, retrieves the generated file path (`renders/output/video.mp4`), and passes it to the YouTube Publisher Engine.
- **API Surface**: Exposes `/api/render-engine/*` endpoints while keeping `/api/render/*` belum terverifikasi.
