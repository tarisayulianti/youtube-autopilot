# ENTERPRISE CONNECTOR FRAMEWORK SPECIFICATION
**Document Ref:** AI-CEO-CONN-SPEC  
**Status:** Architecture Blueprint (Read-Only Specification)  
**Classification:** Internal Technical Standard  
**Version:** 1.0.0  

---

## 1. Overview

The **Enterprise Connector Framework** is the architectural gateway of the AI CEO Platform. It defines the rules, lifecycle hooks, and safety guardrails that govern how the platform communicates with external systems (e.g., YouTube, Google Analytics, Firebase, GitHub). It handles authentication, back-offs, scheduling, and local rate-limiting, protecting both our servers and external APIs from exhaustion or credential leakage.

---

## 2. General Connector Interface

Every connector built into the platform must implement the canonical `IEnterpriseConnector` interface:

```typescript
export interface ConnectorConfig {
  connectorId: string;
  name: string;
  syncIntervalCron: string; // Cron expression defining execution frequency
  timeoutMs: number;
  maxRetries: number;
  rateLimitMaxRequests: number;
  rateLimitWindowMs: number;
}

export interface ConnectorExecutionSummary {
  connectorId: string;
  startTime: string;
  endTime: string;
  status: "success" | "failure" | "degraded";
  recordsProcessed: number;
  bytesIngested: number;
  error?: {
    code: string;
    message: string;
    stackTraceSecure?: string;
  };
}

export interface IEnterpriseConnector<TRawPayload = any> {
  readonly config: ConnectorConfig;
  
  /** Evaluates if the current authentication credentials (OAuth or API Keys) are valid and ready */
  checkAuthHealth(): Promise<boolean>;
  
  /** Refreshes authentication tokens if expired (specific to OAuth flow) */
  refreshCredentials?(): Promise<void>;
  
  /** Triggers the standard data fetching routine and returns raw telemetry structures */
  fetchTelemetry(signal?: AbortSignal): Promise<TRawPayload>;
  
  /** Normalizes the fetched raw payloads into canonical data envelopes ready for the Telemetry Bus */
  normalizeTelemetry(raw: TRawPayload): Promise<any>;
}
```

---

## 3. Connector Lifecycle Hooks

The execution of a connector is managed by a centralized Orchestrator that strictly executes the following sequential steps:

```
[Trigger (Cron / Manual)]
        │
        ▼
[1. Pre-Flight Auth Verification] ──── (Invalid Credentials) ────► [State: Auth Suspended] ──► Trigger Admin Alert
        │ (Valid)
        ▼
[2. Check Cache/Freshness Rules]  ──── (Cache Valid) ────────────► Serve Cached Payload ────► [Complete]
        │ (Cache Expired)
        ▼
[3. Rate Limiter Validation] ───── (Limit Exceeded) ───────────► Backoff/Queue for Next Tick ──► [Complete]
        │ (Under Limit)
        ▼
[4. Fetch Raw Telemetry] ───────── (Fetch Fails / Timeout) ─────► [Retry Engine Activation]
        │                                                                   │
        │ (Raw Data Received)                                               ├─ Max Retries Exceeded ─► [State: Failed]
        ▼                                                                   ▼
[5. Local Normalization]                                             Recover last known cache, trigger alert.
        │
        ▼
[6. Telemetry Bus Publication]
        │
        ▼
[7. Post-Flight Health Audit] ────► Update Connector Sync Metadata inside EnterpriseState ──► [Complete]
```

---

## 4. Authentication Integration Models

### A. OAuth 2.0 Flow
Connectors requiring user-context authorizations (e.g., Google Calendar, Gmail, personal YouTube Channels) rely on the platform's OAuth Flow, adhering to secure sandboxed preview rules:
1.  **Iframe Compatibility:** Authorization popups must be opened in a distinct browser tab to avoid iframe restriction failures.
2.  **Encrypted Token Storage:** Received access and refresh tokens are stored securely in a relational database or encrypted Firestore credentials bucket. They are NEVER sent or exposed directly to client-side bundles.
3.  **Automatic Token Refresh:** Prior to firing a fetch request, `checkAuthHealth()` evaluates token expiry. If the expiry is within 5 minutes, `refreshCredentials()` is called synchronously using the encrypted `refreshToken`.

### B. API Key and Service Account Flow
Connectors communicating with global developer endpoints or server-owned metrics (e.g., global metrics, databases) utilize Service Account keys or API keys:
1.  **Lazy Initialization:** SDK clients are initialized strictly within the execution context of the fetch handler, avoiding server boot failures in the absence of keys.
2.  **Environment Isolation:** Credentials reside in `.env` files (e.g. `GOOGLE_APPLICATION_CREDENTIALS`). They are NEVER committed to source control or exposed via frontend components.

---

## 5. Network & Fault Tolerance Engines

### A. Retry Engine with Exponential Backoff
All standard fetching operations use a non-blocking retry engine. Upon receiving transport exceptions (HTTP 500, 502, 503, 504 or network dropouts):
1.  **Backoff Formula:** 
    $$\text{Delay} = \text{BaseInterval} \times 2^{\text{Attempt}} \pm \text{RandomJitter}$$
2.  **Max Retries:** Capped at 3 attempts under standard policies.
3.  **Circuit Breaker:** If a connector fails 5 consecutive scheduled sync runs, it transitions to a `Suspended` state. It stops firing automated fetches for a 1-hour cooling-off window, preventing upstream IP bans.

### B. Rate Limiting and Token Bucket Guard
Each connector maintains an instance of a token bucket rate-limiter:
*   **Token Allocation:** Standard capacity is bound to API rules (e.g. 100 requests per minute for YouTube API).
*   **Queueing:** Excess calls are delayed using micro-timeouts instead of throwing direct rejection errors.

### C. Local Cache Layer
*   **TTL Configuration:** A configurable Time-to-Live (TTL) is defined per metric type (e.g. Finance: 6 hours; Technical Infrastructure: 1 minute).
*   **Fallback Integrity:** If a fetch fails completely and all retries are exhausted, the connector serves the last cached valid reading from disk/local state, marking the telemetry metadata flag as `stale/degraded` to preserve data flow continuity.

---

## 6. Watchdog and Telemetry Output

### A. Real-Time Telemetry Watchdog
A background monitor tracks the overall execution times of connectors:
*   **Timeout Guard:** If a connector remains in-flight for longer than its configured `timeoutMs` (default: 30000ms), the Watchdog issues an abort signal to the fetch controller, records a `TIMEOUT_EXCEEDED` error, and transitions the connector to a clean failure state.
*   **Memory Leak Guard:** Limits cached payloads to serialized string lengths of 10MB per connector execution.

### B. Security and Audit Logging
Every success, failure, retry, or suspension triggers a structured trace sent to the master server log:
`[CONNECTOR_AUDIT] [Timestamp] Connector: YOUTUBE_ANALYTICS | Sync: SUCCESS | Records: 25 | Latency: 1240ms`
`[CONNECTOR_WARNING] [Timestamp] Connector: GITHUB_COMMITS | Sync: RETRY | Attempt: 2 | Code: 502`
`[CONNECTOR_ALERT] [Timestamp] Connector: GOOGLE_CALENDAR | Sync: FAILURE | Code: AUTH_REFRESH_EXPIRED`
No secrets, raw keys, or user-personal emails are ever emitted in these logging traces.
