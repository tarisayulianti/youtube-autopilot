# Executive Intelligence Engine Integration Guide

This guide details the architectural topology, data flow, and operational structure of the newly implemented **AI CEO reasoning layer**—the Executive Intelligence Engine.

---

## 1. System Topology & Logical Ingestion

The Executive Intelligence Engine operates under a strict strict unidirectional data constraint: **it consumes `EnterpriseState` exclusively** as its single source of truth. It is strictly decoupled from direct database transactions, OAuth layers, or live connector actions, ensuring full isolation.

```
┌────────────────────────────────────────────────────────┐
│               Enterprise Connector SDK                 │
│      (Google-Identity / YouTube-Performance Sync)      │
└──────────────────────────┬─────────────────────────────┘
                           │ StandardNormalizedEntity
                           ▼
┌────────────────────────────────────────────────────────┐
│                 Enterprise Telemetry Bus               │
└──────────────────────────┬─────────────────────────────┘
                           │ Push
                           ▼
┌────────────────────────────────────────────────────────┐
│           Enterprise State Synchronization             │
└──────────────────────────┬─────────────────────────────┘
                           │ Atomic Merge
                           ▼
┌────────────────────────────────────────────────────────┐
│                    EnterpriseState                     │
│               (Single Source of Truth)                 │
└──────────┬───────────────────────────────────┬─────────┘
           │ Read                              │ Read
           ▼                                   ▼
┌───────────────────────┐            ┌───────────────────────┐
│     Trend Engine      │            │  Correlation Engine   │
└──────────┬────────────┘            └─────────┬─────────────┘
           │                                   │
           ├─────────────────┬─────────────────┤
           ▼                 ▼                 ▼
┌───────────────────────┐ ┌───────────────────────┐ ┌───────────────────────┐
│  Opportunity Engine   │ │      Risk Engine      │ │ Executive Score Engine│
└──────────┬────────────┘ └──────────┬────────────┘ └──────────┬────────────┘
           │                                   │                       │
           ├───────────────────────────────────┼───────────────────────┤
           ▼                                   ▼                       ▼
┌───────────────────────┐            ┌───────────────────────┐         │
│ Recommendation Engine │            │   Narrative Engine    │         │
└──────────┬────────────┘            └─────────┬─────────────┘         │
           │                                   │                       │
           ▼                                   ▼                       ▼
┌────────────────────────────────────────────────────────────────────────┐
│                         Intelligence Watchdog                          │
│                     (Verifies Logical Consistency)                     │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ Unified Intelligence Report
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        Intelligence Orchestrator                       │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ JSON API Delivery
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                 Executive Intelligence Dashboard UI                    │
│                 (Includes Human-in-the-loop Oversight)                 │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Component Blueprint

The reasoning engine resides in the self-contained directory `/server/intelligence/` and consists of 9 core elements:

1.  **Trend Engine (`trend-engine.ts`):** Calculates regression slope, second-derivative acceleration, and standard-deviation volatility across metrics to categorize performance as `GROWING`, `DECLINING`, `STABLE`, `ACCELERATING`, `DECELERATING`, or `VOLATILE`.
2.  **Correlation Engine (`correlation-engine.ts`):** Performs multi-variable Pearson correlation calculations (coefficient $r \in [-1, 1]$) to locate dependencies between audience reach, engineering metrics, and monthly recurring revenue (MRR).
3.  **Opportunity Engine (`opportunity-engine.ts`):** Scans system, asset, revenue, and content parameters to isolate untapped scaling value, such as cloud node resource waste or LTV/CAC customer-acquisition margins.
4.  **Risk Engine (`risk-engine.ts`):** Audits financial burn rates, SLA uptime thresholds, customer churn trends, and repo vulnerabilities to generate high-severity threat logs.
5.  **Recommendation Engine (`recommendation-engine.ts`):** Outputs deterministic, priority-weighted boardroom actions to mitigate risk, complete with timelines and assigned C-level owners.
6.  **Executive Score Engine (`executive-score-engine.ts`):** Computes granular explainable ratings (0-100) across Growth, Revenue, Operational, Audience, and Stability dimensions.
7.  **Narrative Engine (`narrative-engine.ts`):** Generates structured factual summaries. Strict formatting rules guarantee that every claim is anchored by real values retrieved from the state.
8.  **Intelligence Watchdog (`intelligence-watchdog.ts`):** Scans engine outputs to detect cognitive drift or logical contradictions (e.g., flagging stability when uptime is degraded), producing a final confidence score.
9.  **Intelligence Orchestrator (`intelligence-orchestrator.ts`):** Standardizes report aggregation and coordinates modular queries for client-side API requests.

---

## 3. Standard API Surface

API routes are mounted under `/api/intelligence/` and fully sanitized for prototype pollution and rate-limited at 200 req/min:

*   `GET /api/intelligence/report` - Consolidates master intelligence snapshot containing all metric scores, risks, opportunities, trends, correlations, narratives, and watchdog audits.
*   `GET /api/intelligence/trends` - Focuses on growth trajectories and volatility scores.
*   `GET /api/intelligence/risks` - Returns the corporate hazard list.
*   `GET /api/intelligence/opportunities` - Yields growth opportunities.
*   `GET /api/intelligence/recommendations` - Exposes deterministic prioritized action lists.
*   `GET /api/intelligence/score` - Outputs explainable 0-100 business grades.
*   `GET /api/intelligence/narrative` - Serves factual natural language text summaries.
