> **KOREKSI — 28 Nov 2026:** Klaim kesiapan produksi, skor, dan sertifikasi di dokumen ini dibuat SEBELUM audit independen 28 Nov 2026. Audit menemukan 6 temuan kritis (K1–K6), 9 tinggi (T1–T9), dan 6 sedang (S1–S6); semuanya sudah diperbaiki dan terverifikasi per 28 Nov 2026. Namun skor dan sertifikasi di dokumen ini TIDAK PERNAH diukur dengan metode yang bisa direproduksi dan BUKAN bukti siap produksi. Jangan jadikan dokumen ini sebagai bukti kesiapan produksi.

---

# 181. Content Factory Architecture

This document describes the high-level architecture of the newly integrated **AI Content Factory Engine** in the Autonomous YouTube Marketing Suite.

---

## 1. High-Level Architectural Design

The AI Content Factory is designed as an isolated, asynchronous content synthesis pipeline that sits immediately *before* the Publishing Queue. It acts as an orchestrator across multiple sub-engines, converting a loose concept topic or keywords into structured, production-ready video publication packages.

```
       [ Operator Dashboard UI ] ────► Submits topic parameters / requests
                  │
                  ▼
       [ Content Factory Router ] ───► Spawns ContentFactoryJob record
                  │
                  ▼
     [ Content Factory Orchestrator ] ──► Executes the 9-Phase asynchronous pipeline
                  │
       ┌──────────┴─────────────────────────┐
       ▼                                    ▼
[ Modular Engines (1-9) ]           [ Gemini 3.6 Flash API ]
  - trend-engine.ts                   (Utilized for conceptual, structural, 
  - research-engine.ts                 and textual assets generation)
  - idea-engine.ts
  - script-engine.ts
  - seo-engine.ts
  - thumbnail-engine.ts
  - voice-engine.ts
  - subtitle-engine.ts
  - manifest-engine.ts
                  │
                  ▼
        [ Local SQLite / JSON DB ] ────► Persists outputs & logging timelines
                  │
                  ▼
    [ Publishing Queue Integrator ] ───► Enqueues standard video task
```

---

## 2. Core Design Principles

1. **Isolated Modular Engines**: Each phase of the pipeline is isolated into its own TypeScript file under `/server/modules/content-factory/`. No engine carries dependencies on another, allowing modular refactoring, testing, and continuous maintenance.
2. **Deterministic Fallbacks**: If the Gemini API keys are unconfigured, or if an API rate-limit limit occurs during execution, the system memakai mode simulasi lokal bila kunci API belum diisi; mode simulasi TIDAK sama dengan data nyata dan TIDAK menjamin uptime maupun kesiapan produksi (dikoreksi 28 Nov 2026).
3. **Auditability & Traceability**: Each step of the compilation cycle writes immutable log events directly to the active job history database records, allowing live debugging and execution tracing in real-time.
4. **Publishing Pipeline Coupling**: Upon successful compilation of all assets, the pipeline converts output data blocks into a standard payload and pushes it cleanly into the YouTube Publishing Queue.
