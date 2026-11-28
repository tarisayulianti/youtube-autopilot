> **KOREKSI — 29 Nov 2026:** Klaim skor, persentase, status "CERTIFIED" / "100% ..." / "GO-LIVE", dan angka kinerja (uptime, latensi, MRR, skor) di dokumen ini dibuat SEBELUM audit independen 28 Nov 2026 dan TIDAK PERNAH diukur dengan metode yang bisa direproduksi. Audit 28 Nov 2026 menemukan 6 temuan kritis (K1–K6), 9 tinggi (T1–T9), dan 6 sedang (S1–S6). Jangan jadikan dokumen ini sebagai bukti kesiapan produksi, kualitas, atau kinerja. Klaim individual yang sudah dikoreksi ditandai "belum terverifikasi" / "belum terukur" / "contoh" di tempatnya.

---

# 203 — RENDER API REFERENCE

## Base Endpoints
The Render Engine API is mounted on both `/api/render-engine` and `/api/render` to ensure belum terverifikasi.

---

## 1. GET `/api/render-engine/health` (also `/api/render/health`)
Returns diagnostic telemetry, driver specs, hardware load percentages, CPU/RAM usage, and current rendering job state.

**Response Example:**
```json
{
  "success": true,
  "health": {
    "status": "HEALTHY",
    "engineState": "Idle",
    "version": "G-Engine v4.4.0-FFmpeg-PROD",
    "driver": {
      "name": "Autopilot FFmpeg Native HW Acceleration Engine",
      "initialized": true,
      "acceleration": "HARDWARE",
      "threadsCount": 4
    },
    "metrics": {
      "totalRenderedVideos": 5,
      "failedCount": 0,
      "activeQueueDepth": 0,
      "hardwareLoadPercentage": 14,
      "cpuUsage": 14,
      "memoryUsage": 32
    },
    "currentJob": null
  }
}
```

---

## 2. GET `/api/render-engine/progress/:id`
Returns real-time progress, encoding FPS, frame counter, speed, bitrate, CPU, RAM, and output size for a specific render job.

**Response Example:**
```json
{
  "success": true,
  "id": "mrender-1700000000000-1234",
  "status": "RENDERING",
  "currentStage": "RENDERING",
  "progress": 72.5,
  "percent": 72.5,
  "eta": 4,
  "frame": 326,
  "totalFrames": 450,
  "fps": 30,
  "speed": "1.8x",
  "bitrate": "6500 kbps",
  "cpu": 28,
  "ram": 34,
  "outputSize": "4.12 MB"
}
```

---

## 3. POST `/api/render-engine/render` or `/start`
Initiates video compilation run.

**Request Body:**
```json
{
  "jobId": "cfjob-101",
  "resolution": "1280x720",
  "fps": 30,
  "duration": 15
}
```

---

## 4. POST `/api/render-engine/retry`
Restarts a failed or stalled render task.

---

## 5. POST `/api/render-engine/cancel`
Cancels an active render job.

---

## 6. GET `/api/render-engine/video/:jobId`
Downloads or streams the real MP4 video file compiled by FFmpeg.
