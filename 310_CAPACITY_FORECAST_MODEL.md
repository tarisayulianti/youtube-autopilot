# SPRINT C6.4 — CAPACITY FORECAST MODEL SPECIFICATION

**Document Reference:** `310_CAPACITY_FORECAST_MODEL.md`  
**Sprint ID:** C6.4 — Autonomous Operations & Production Automation Platform  
**Implementation File:** `/server/modules/operations/capacity-engine.ts`  

---

## 1. Growth Metrics & Horizon Planning

The `CapacityEngine` calculates resource trajectory across 7 dimensions over 30, 90, 180, and 365 days:

1. **DISK Storage (GB):** Local disk space consumption for temporary files & operating system swap.
2. **RAM Memory (MB):** Node.js heap & multi-threaded FFmpeg process memory allocations.
3. **Media Storage (GB):** Rendered MP4 outputs, voice audio assets, and thumbnail storage.
4. **Database Size (MB):** JSON database ledger and vector embeddings storage.
5. **Log & Telemetry Size (MB):** Audit log and operational trace history growth.
6. **Network Bandwidth (GB/Month):** Video uploads, AI provider payloads, and analytics telemetry data transfer.
7. **AI Token Usage (Tokens/Day):** Gemini 3.6 Flash text generation and Imagen 3.1 prompt tokens.
