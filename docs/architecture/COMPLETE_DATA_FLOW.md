# COMPLETE_DATA_FLOW.md

## Executive Overview
This document defines the complete data pipelines operating across the platform after Sprint A3 stabilization. Each end-to-end data flow specifies source inputs, intermediary transformations, normalization contracts, event routing, AI processing steps, and presentation outputs.

---

## 1. Google OAuth & YouTube Synchronizer Pipeline

```mermaid
graph TD
    UserOAuth[Google OAuth Consent] --> TokenStorage[Encrypted Refresh Tokens]
    TokenStorage --> YTConnector[Google / YouTube Connector]
    YTConnector --> Normalizer[Universal Normalization Layer]
    Normalizer --> EnterpriseState[Unified Enterprise State]
    EnterpriseState --> TelemetryBus[TelemetryBus Event Envelope]
    TelemetryBus --> GeminiPredictor[Gemini 3.5 CTR Predictor]
    GeminiPredictor --> PredictionDB[In-Memory Twin Database]
    PredictionDB --> DashboardUI[OverviewTab / Twin Dashboard]
```

### Flow Breakdown
1. **OAuth Initiation**: User authorizes YouTube Data API v3 read/write scopes.
2. **Data Extraction**: Connector polls channel stats (subscribers, view count, video list, CTR histories).
3. **Normalization**: `GoogleNormalizer` maps raw YouTube metadata into uniform `EnterpriseEntity` format.
4. **State Hydration**: Updates central `EnterpriseState` snapshot.
5. **Event Dispatch**: Emits `YOUTUBE_SYNC_COMPLETED` envelope to `TelemetryBus`.
6. **AI Analysis**: Gemini AI processes updated channel numbers to compute forecasted view velocity and growth recommendations.
7. **UI Delivery**: `dedupedFetch("/api/channel")` delivers hydrated state to React presentation layers.

---

## 2. GA4 & Google Search Console Web Intelligence Pipeline

```mermaid
graph TD
    GA4API[GA4 Analytics API] --> GA4Connector[GA4 Connector]
    GSCAPI[Google Search Console] --> GSCConnector[GSC Connector]
    GA4Connector --> Scheduler[Scheduler Interval Timer]
    GSCConnector --> Scheduler
    Scheduler --> Normalizer[Data Normalization Layer]
    Normalizer --> StateAdapter[Enterprise State Adapter]
    StateAdapter --> TelemetryBus[TelemetryBus Publish]
    TelemetryBus --> AuditLogger[Memory Audit Logger]
    AuditLogger --> ConnectorUI[Enterprise Connector Center]
```

### Flow Breakdown
1. **Scheduled Retrieval**: Task Scheduler executes GA4 and GSC fetches on configured intervals ($30\text{s}$).
2. **Raw Metrics Processing**: GA4 pageviews and GSC search impressions/CTR are parsed.
3. **Data Quality Validation**: Rejects malformed payload rows (negative pageviews or invalid CTR values).
4. **Bus Ingestion**: Emits `GA4_TELEMETRY_UPDATED` and `GSC_TELEMETRY_UPDATED` events to `TelemetryBus`.
5. **UI Subscription**: `EnterpriseConnectorCenter` updates throughput and connector health metrics.

---

## 3. Stripe Financial & Capital Revenue Pipeline

```mermaid
graph TD
    StripeWebhook[Stripe API / Webhook] --> StripeService[Stripe Connector Service]
    StripeService --> StripeNormalizer[Stripe Normalizer]
    StripeNormalizer --> RevenueEngine[Revenue Intelligence Engine]
    RevenueEngine --> ConsensusBridge[Capital Consensus Bridge]
    ConsensusBridge --> CEOCouncil[Autonomous CEO Council]
    CEOCouncil --> AlertStream[TelemetryBus Alert Stream]
    AlertStream --> ExecDashboard[Executive Operating System]
```

### Flow Breakdown
1. **Transaction Event**: Payouts, churn events, or MRR changes arrive from Stripe.
2. **Financial Normalization**: Converts currency fields to USD floats and calculates churn velocity.
3. **Capital Consensus**: `RevenueIntelligenceModule` assesses financial runway impact against target allocation models.
4. **Council Voting**: Executive agents vote on proposal thresholds (e.g. ad spend re-allocation).
5. **Alert Emission**: Unfavorable churn velocity triggers a high-priority `CAPITAL_DRIFT_ALERT` on the bus.

---

## 4. GitHub CI/CD Watchdog & Alert Pipeline

```mermaid
graph TD
    GitHubAPI[GitHub Actions API] --> GHService[GitHub Connector Service]
    GHService --> GHWatchdog[GitHub Watchdog Engine]
    GHWatchdog --> ThresholdCheck{Workflow Pass Rate < 90%?}
    ThresholdCheck -- Yes --> AlertGenerator[Generate Security/Build Alert]
    ThresholdCheck -- No --> NormalState[Record Operational Status]
    AlertGenerator --> TelemetryBus[Publish High-Priority Event]
    TelemetryBus --> EventStreamer[WebSocket Real-Time Streamer]
    EventStreamer --> AppUI[Client Push Banner & Alerts]
```

### Flow Breakdown
1. **CI/CD Status Pull**: `GitHubService` fetches recent workflow execution results.
2. **Watchdog Analysis**: `GitHubWatchdog` evaluates if `workflowsSuccessRate < 90.0%`.
3. **Breach Handling**: Instantiates a structured `SYSTEM_ALERT` object detailing failure cause.
4. **Real-time Push**: `TelemetryBus` routes event to WebSocket clients (`wsClient`) for instant push banners in `App.tsx`.

---

## 5. Channel Twin Simulation & Prediction Pipeline

```mermaid
graph TD
    UserInput[Video Title / Hook / Niche] --> TwinRequest[POST /api/channel-twin/predict]
    TwinRequest --> GeminiTwin[Gemini 3.5 Prediction Prompt]
    GeminiTwin --> ProbModel[Probabilistic Distribution Curve Engine]
    ProbModel --> SimulationHistory[Store in Twin Simulation Memory]
    SimulationHistory --> RechartsUI[Render LineChart in Twin Dashboard]
```

### Flow Breakdown
1. **Simulation Trigger**: User enters candidate video title, hook pattern, and category.
2. **Prompt Formulation**: `server/gemini.ts` constructs calibrated context including channel baseline sub count.
3. **Model Inference**: Gemini predicts CTR score ($1.0\% - 15.0\%$), retention half-life, and forecasted 30-day views.
4. **Curve Mapping**: `ChannelTwinService` translates output into a 30-day view progression timeline array.
5. **Stabilized Render**: Rendered in `<ResponsiveContainer minWidth={0} minHeight={0}>`.

---

## 6. Asynchronous Real-Time Event Stream Pipeline

```mermaid
graph TD
    Subsystem[Backend Subsystem Event] --> BusPublish[TelemetryBus.publish()]
    BusPublish --> RingBuffer[1000-Item Circular Ring Buffer]
    BusPublish --> WSStreamer[Runtime WebSocket / SSE Streamer]
    WSStreamer --> WSClient[Client ResilientWebSocketClient]
    WSClient --> ClientBus[ClientEventStreamBus.emit()]
    ClientBus --> ComponentSub[React Component useEffect Listener]
    ComponentSub --> UIState[React State Update]
```

### Flow Breakdown
1. **Event Publication**: Any backend service calls `TelemetryBus.getInstance().publish(envelope)`.
2. **Ring Buffer Storage**: Event is archived in ring buffer for historical replay.
3. **Network Transport**: Serialized frame is transmitted over active WebSocket socket or SSE stream.
4. **Client Reception**: `ResilientWebSocketClient` parses JSON and passes payload to `ClientEventStreamBus`.
5. **Component Reaction**: Subscribed React components receive updated payload and trigger localized state re-render.

---

## 7. Deduplicated Request Pipeline (`dedupedFetch`)

```mermaid
graph TD
    ComponentMount[Component Mount / useEffect] --> FetchCall[dedupedFetch('/api/endpoint')]
    FetchCall --> CacheCheck{Cached within 2.5s?}
    CacheCheck -- Yes --> ReturnCache[Return Cached Response]
    CacheCheck -- No --> InFlightCheck{Request already in-flight?}
    InFlightCheck -- Yes --> ReturnPromise[Return Existing In-Flight Promise]
    InFlightCheck -- No --> ExecuteFetch[Dispatch Network GET Request]
    ExecuteFetch --> UpdateCache[Store in Cache & In-Flight Map]
    UpdateCache --> ResolvePromise[Resolve Promise to All Callers]
```

### Flow Breakdown
1. **Mount Dispatch**: Multiple components or React 18 double-mounts execute `dedupedFetch()`.
2. **Lock Verification**: Checks `inFlightMap`. If present, locks onto existing network Promise.
3. **Cache Hit**: If executed within $2500\text{ms}$ window, returns instant memory response.
4. **Single Wire Execution**: Only one actual HTTP GET request touches the Express backend.
