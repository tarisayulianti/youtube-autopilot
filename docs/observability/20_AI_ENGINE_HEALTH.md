# 20_AI_ENGINE_HEALTH.md
## Enterprise AI Engine Performance, Token Tracking & Cost Monitoring

---

### Executive Summary
This document establishes the observability framework for all AI intelligence engines powered by `@google/genai` (Gemini 1.5 Flash). The AI Monitor tracks execution requests, latency, token consumption, cost estimation, errors, timeouts, and fallback occurrences.

---

### Monitored AI Engine Metrics

| Metric | Target / SLA | Monitoring Logic |
|---|---|---|
| **Total Requests** | N/A | Total API invocations across all AI engines |
| **Success Rate** | > 95% | `(Successful Requests / Total Requests) * 100` |
| **Average Latency** | < 1,500 ms | Total execution time divided by request count |
| **Prompt Tokens Total** | Cumulative tracking | Sum of prompt tokens returned in API usage metadata |
| **Completion Tokens Total** | Cumulative tracking | Sum of generated completion tokens |
| **Estimated Cost (USD)** | Budget compliant | Calculated based on Gemini pricing rates ($0.075/1M input, $0.30/1M output) |
| **Timeout Count** | 0 timeouts | Invocations exceeding 15,000ms SLA limit |
| **Fallback Count** | Near 0 | Model fallbacks triggered due to rate limits or transient errors |

---

### Integrated AI Engines
1. `ExecutiveIntelligenceEngine`: Generates strategic insights and decision recommendations.
2. `CausalReasoningEngine`: Computes causal inference models and root cause analysis.
3. `AutonomousPlannerEngine`: Synthesizes execution plans and action items.
4. `ChannelTwinEngine`: Simulates channel performance and predictions.
5. `LearningBrainEngine`: Aggregates historical feedback and adaptive strategies.

---

### API Endpoint
`GET /api/runtime/metrics` and `GET /api/runtime/health` include AI engine execution stats.
