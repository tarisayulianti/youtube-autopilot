# ENTERPRISE DATA NORMALIZATION SPECIFICATION
**Document Ref:** AI-CEO-NORM-SPEC  
**Status:** Architecture Blueprint (Read-Only Specification)  
**Classification:** Internal Technical Standard  
**Version:** 1.0.0  

---

## 1. Metric Naming Standards

To prevent semantic confusion and naming drifts across different dashboards, all keys in the `EnterpriseState` and the Telemetry Bus must adhere to a strict **camelCase with descriptive suffix** syntax:

1.  **Monetary Values:** Must end with standard suffix indicating currency (e.g. `USD`, `EUR`). All values inside `EnterpriseState` are pre-converted to **USD**.
2.  **Percentages:** Must end with `Percent` (e.g., `grossMarginPercent`, `winRatePercent`). Valid values are represented as floats from `0.00` to `100.00` (not `0.00` to `1.00`).
3.  **Counts:** Must end with `Count` (e.g., `youtubeSubscriberCount`, `newLogoCountThisMonth`).
4.  **Rates and Ratios:** Must end with `Rate` or `Ratio` (e.g., `churnRateMonthlyPercent`, `dauToMauRatioPercent`).
5.  **Time Durations:** Must explicitly suffix the unit of time (e.g., `averageSessionDurationSeconds`, `meanTimeToRestoreMTTRMinutes`, `averageSalesCycleDays`).

---

## 2. Temporal & Date Standards

*   **Timestamp Format:** All date-time indicators MUST utilize the standard **ISO 8601 UTC** format:  
    `YYYY-MM-DDTHH:mm:ss.sssZ` (e.g., `2026-06-29T14:30:00.000Z`).
*   **Timezone Suffix:** Offsets other than UTC (`Z`) are forbidden on normalized telemetry payloads.
*   **Resolution:** Timestamps inside the telemetry envelope must resolve to millisecond precision.

---

## 3. Financial Representation (Currency Standard)

1.  **Pre-Ingest Conversion:** All incoming foreign currency metrics must be converted to **USD** before entering the Telemetry Bus.
2.  **Exchange Rate Source:** Connectors fetching non-USD metrics (e.g., sales in EUR) must query a cached daily exchange rates provider (default: static fallback array or secure API proxy).
3.  **Floating-Point Safety:** Financial transactions must be processed as floating-point decimals with maximum double-precision (`number` in TypeScript). Calculations displaying currencies in the UI are rounded to exactly **two decimal places** (`value.toFixed(2)`).

---

## 4. Technical Unit & Latency Metrics

*   **Network Latency:** All API response times, server execution durations, and network roundtrips are normalized to **milliseconds (ms)**.
*   **System Processing Durations:** Large-scale cron runtimes or back-end synchronization intervals are mapped in **seconds** or **minutes** depending on scale.
*   **Infrastructure Bandwidth:** Data transmission volume is mapped to standard units:
    *   **Bandwidth:** gigabits per second (`Gbps`).
    *   **Storage/Volume:** gigabytes (`GB`).

---

## 5. Identification & UUID Strategy

1.  **Unique System Identifiers:** Every state, event, proposal, and run snapshot must be tagged with a globally unique identifier.
2.  **Standards Base:** The platform mandates **UUID v4 (Universally Unique Identifier Version 4)**:
    *   Pattern: `[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}` (e.g. `d3b07384-d113-4ec2-a5d9-482d2ae12bde`).
3.  **Strict Prevention of Duplicates:** No incremental integer IDs (`1`, `2`, `3`) may be used as database keys on API-exposed parameters, completely neutralizing resource enumeration attacks.

---

## 6. Score Mapping Formulations

### A. Confidence Score
Every metric block, forecast projection, and AI insight must feature a calculated `confidenceScore` ranging from `0.00` to `1.00`:
*   `1.00` — Absolute confidence. Ingested from direct, non-throttled, live APIs with zero missing historical records.
*   `0.75` — Good confidence. Fetched from live APIs featuring brief telemetry gaps, or minor forecast modeling assumptions.
*   `0.50` — Moderate confidence. Uses cached fallback parameters or partially degraded data structures.
*   `0.25` or lower — High uncertainty. Relying on highly delayed fallbacks, or experimental predictive models.

### B. Freshness Score & Age Index
To calculate the overall system freshness score ($S_{fresh}$) across $N$ active connectors:

$$S_{fresh} = \frac{1}{N} \sum_{i=1}^{N} \max\left(0, 1 - \frac{Age_i}{TTL_i}\right)$$

Where:
*   $Age_i$ is the actual time elapsed in minutes since the last successful sync of Connector $i$.
*   $TTL_i$ is the maximum configured Time-To-Live in minutes for that connector's data.
*   If $S_{fresh}$ drops below `0.70`, the main dashboard triggers a visual "Stale Data warning" alert in the header.
