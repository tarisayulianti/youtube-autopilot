# 425 — Master Enterprise API Runtime Flow

## Sequence Flow

```
Third-Party Client / SDK
        │
        ▼
API Gateway Ingress Proxy (`api-gateway.ts`)
        │
        ├── 1. Version Normalization (`api-versioning.ts`)
        ├── 2. Key Validation & Scope Check (`api-key-engine.ts`)
        ├── 3. Rate Limit & Burst Check (`api-rate-limiter.ts`)
        └── 4. Analytics Metric Logging (`api-analytics.ts`)
        │
        ▼
Target Core Service Execution (e.g., Company Brain, Agent Orchestrator, SaaS Core)
        │
        ▼
Event Trigger Published (`api-webhook.ts`)
        │
        ▼
Webhook Dispatch Engine -> Customer Target Endpoint (`https://...`)
```

## Background Daemon (`api-runtime.ts`)
- Executes every 60 seconds.
- Scans active API keys and auto-revokes keys matching `expiresAt < now`.
- Clears failure counters on active webhook subscriptions.
