# 22_RUNTIME_DEPENDENCIES.md
## Enterprise Subsystem Dependency & Coupling Matrix

---

### Executive Summary
This document maps runtime dependencies, invocation hierarchies, and fault domain boundaries across all 25 architecture layers to ensure cascading failures are strictly prevented through fault isolation wrappers.

---

### Subsystem Dependency Topology

```
[ Frontend Executive Dashboards ]
           │ (HTTP / REST)
           ▼
[ Express REST API Gateway ] ───> [ ApiMetricsTracker ]
           │
           ├──> [ Executive Intelligence Engine ] ───> [ @google/genai SDK ]
           ├──> [ TelemetryBus ] ───> [ TelemetryMonitor ]
           ├──> [ EnterpriseStateStore ] ───> [ StateMonitor ]
           └──> [ ConnectorRegistry ] ───> [ ConnectorHealthMonitor ]
                     │
                     ├──> Google Workspace
                     ├──> YouTube Data API
                     └──> Enterprise SDKs (GA4, GSC, GitHub, Cloudflare, Stripe, Supabase)
```

---

### Fault Isolation & Circuit Breakers
1. **Connector Isolation**: Each connector runs inside a `.catch()` exception handler. A failure in Stripe or GitHub does NOT impact Google or YouTube sync.
2. **Telemetry Queue Isolation**: Overflowing telemetry events are safely discarded without throwing unhandled rejections or blocking Express HTTP request loops.
3. **AI Engine Fallback**: AI API timeouts automatically fall back to cached historical recommendations or rule-based deterministic models.
