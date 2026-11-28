# Layer 6: Enterprise Historical Intelligence Guide

This guide details the integration architecture, mathematical algorithms, and data layouts of the Enterprise Historical Intelligence Layer (Sprint R.6), which extends the system's analytical capability with immutable snapshots, timeline analytics, differential deltas, and deterministic forecasting.

---

## 1. System Architecture

The Historical Intelligence Layer is built on top of the canonical `EnterpriseState` and complies with a strict non-destructive, read-only paradigm relative to external connectors and original databases.

```
       [Enterprise State Store] (In-Memory Version History)
                  ▲
                  │ Synchronized
                  ▼
          [Snapshot Store] (Manages Immutability & Seeding)
                  │
        ┌─────────┼──────────────┬────────────────┐
        ▼         ▼              ▼                ▼
[Snapshot-E] [Timeline-E]    [Delta-E]       [Forecast-E]
 (Capture)   (Buckets)    (Diff / Velocity) (Models / Fits)
        │         │              │                │
        └─────────┴──────┬───────┴────────────────┘
                         ▼
             [History Orchestrator]
                         │
                 [Express Router] (GET /api/history/*)
                         │
               [Interactive Dashboard]
```

All operations consume `EnterpriseState` exclusively, maintaining absolute backward compatibility with existing systems.

---

## 2. Core Modules

### A. Snapshot Engine & Store (`/server/core/history/snapshot-engine.ts`)
- **Immutability & Integrity**: Captures active state snapshots and wraps them with metadata including:
  - Cryptographic validation checksum (SHA-256 over keys and values).
  - Version UUIDs.
  - Tracking timestamps.
- **Back-Seeding**: Includes a failsafe trace generator. If runtime memory history is empty, it automatically seeds 30 days of realistic historical snapshots with cohesive metric progression (MRR growing, subscriber increases, system uptime fluctuations) so the user experiences an immediately fully featured system.

### B. Timeline Engine (`/server/core/history/timeline-engine.ts`)
- **Corporate Horizons**: Supports bucketing and reference-point extraction for:
  - `TODAY`: Evaluated from the start of the current calendar day.
  - `YESTERDAY`: Evaluated against exactly 24 hours ago.
  - `LAST_7_DAYS`: Evaluated against trailing 7 days.
  - `LAST_30_DAYS`: Evaluated against trailing 30 days.
  - `LAST_QUARTER`: Evaluated against trailing 90 days.
  - `LAST_YEAR`: Evaluated against trailing 365 days.
- **Reference Snaps**: Identifies the snapshot closest to the temporal threshold of each horizon to act as a mathematical baseline.

### C. Delta Engine (`/server/core/history/delta-engine.ts`)
- **Differential Analytics**: For any two snapshots, computes:
  - Absolute numerical difference.
  - Percentage changes (0-100%).
  - Trend direction: `UPWARD`, `DOWNWARD`, or `FLAT`.
  - Growth Velocity: Change rate normalized to a standard 24h interval.
- **Structural Schema Delta**: Recursively traverses optional nested blocks (such as `google.drive` or `google.gmail`) to flag added, removed, or modified paths.

### D. Forecasting Engine (`/server/core/history/forecast-engine.ts`)
Provides fully deterministic future estimations without stochastic or LLM dependency.
1. **Least-Squares Linear Regression**: 
   - Fits $y = mx + b$ over chronological data points.
   - Computes the **Coefficient of Determination ($R^2$)** to express forecast confidence:
     $$R^2 = 1 - \frac{\sum (y_i - \hat{y}_i)^2}{\sum (y_i - \bar{y})^2}$$
2. **Single Exponential Smoothing**:
   - Smoothes parameters with damping factor $\alpha = 0.35$.
   - Computes **Mean Absolute Percentage Error (MAPE)** to evaluate historical model error.
3. **Moving Average**:
   - Computes the rolling mean of the trailing 7 intervals to project flat margins for highly volatile datasets.

### E. Historical Watchdog (`/server/core/history/historical-watchdog.ts`)
Runs deep automated audits across the historical datasets to report:
- **Missing Snapshots**: Logs critical alert when the archive is empty.
- **Corrupted History**: Verifies active snapshot checksums against original hashes to detect tampering.
- **Duplicate Snapshots**: Identifies multiple snapshots with overlapping version IDs or identical states.
- **Timestamp Anomalies**: Flags chronological timestamps out of sequence or in the future.
- **Gap Detection**: Identifies gaps between consecutive snapshots exceeding 72 hours.
- **Confidence Decay**: Flags warnings if mathematical forecast confidence declines below 40%.

---

## 3. API Endpoints

The system exposes clean REST endpoints under `/api/history/`:

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/history/report` | Returns consolidated historical master report. |
| `GET` | `/api/history/snapshots` | Returns complete list of immutable state snapshots. |
| `POST` | `/api/history/snapshots` | Programmatically triggers a manual snapshot capture of active state. |
| `GET` | `/api/history/timeline` | Returns snapshots filtered within a specific time horizon. |
| `GET` | `/api/history/delta` | Computes percentage change and velocity relative to target horizons. |
| `GET` | `/api/history/forecast` | Generates deterministic future projections for specific parameters. |
| `GET` | `/api/history/watchdog` | Performs an automated security and integrity audit over history data. |
