# DATA_FLOW.md
## Enterprise Autonomous Intelligence Platform — Data Flow Diagrams

---

### Overview
This document illustrates the end-to-end data flow pipelines across the Enterprise Autonomous Intelligence Platform using Mermaid sequence and flow diagrams.

---

### 1. Primary Google Workspace Data Pipeline

```mermaid
sequenceDiagram
    autonumber
    actor User as Executive User
    participant UI as Google Connection Dashboard
    participant OAuth as Google OAuth Provider
    participant Route as Express API Routes (/api/connectors/google)
    participant Conn as Google Identity Connector
    participant WS as Google Workspace Service
    participant API as Google REST APIs (Drive, Calendar, Gmail, Sheets)
    participant Bus as Telemetry Bus
    participant Val as Telemetry Validator
    participant Sync as Enterprise State Sync
    participant State as Enterprise State Store
    participant Intel as Intelligence Orchestrator
    participant ExecUI as Autonomous CEO Dashboard

    User->>UI: Click "Connect Google Identity"
    UI->>Route: GET /api/connectors/google/connect
    Route->>OAuth: Generate Auth URL (PKCE S256 + Workspace Scopes)
    OAuth-->>User: Redirect to Google OAuth Consent Page
    User->>OAuth: Grant Workspace Permissions
    OAuth-->>Route: Callback with Auth Code
    Route->>OAuth: Exchange Code for Access/Refresh Tokens
    OAuth-->>Route: Return Encrypted Tokens & Profile
    Route->>Conn: Trigger Background Sync
    Conn->>WS: fetchTelemetry(AccessToken, Profile)
    par Concurrent Fetch
        WS->>API: GET Drive Quota & Files (drive.readonly)
        WS->>API: GET Calendar List & Events (calendar.readonly)
        WS->>API: GET Gmail Profile & Inbox Metrics (gmail.readonly)
        WS->>API: GET Spreadsheet Files (spreadsheets.readonly)
    end
    API-->>WS: Return Live REST JSON Data
    WS-->>Conn: GoogleWorkspaceTelemetry Payload
    Conn->>Conn: Normalize payload to StandardNormalizedEntity
    Conn->>Bus: Publish TelemetryEnvelope
    Bus->>Val: Validate Envelope Structure & Schema
    Val-->>Bus: Validation Passed (isValid: true)
    Bus->>Sync: Dispatch Envelope to Subscriber
    Sync->>Sync: Merge into state.google (EnterpriseStateAdapter)
    Sync->>State: Store Atomic State Snapshot
    State-->>Intel: Trigger State Change Event
    Intel->>Intel: Recalculate Corporate Health Scores & Briefs
    Intel-->>ExecUI: Serve Updated Executive Intelligence Report
    ExecUI-->>User: Render Live Workspace Metrics & AI Insights
```

---

### 2. YouTube Data Pipeline

```mermaid
flowchart TD
    A[User Grants YouTube OAuth Scope] --> B[YouTube Connector Engine]
    B --> C[Fetch Channel Statistics via YouTube Data API v3]
    C --> D[Fetch YouTube Analytics 30-Day Metrics]
    D --> E[Normalize Payload to StandardNormalizedEntity]
    E --> F[Publish to Telemetry Bus]
    F --> G[Telemetry Validator Checks Envelope]
    G --> H[Enterprise State Sync Merges into state.youtube]
    H --> I[Executive Intelligence Evaluates Social Media & Content KPIs]
    I --> J[Dashboard Renders Live YouTube Channel Performance]
```

---

### 3. Telemetry Event Flow & Replay Mechanism

```mermaid
flowchart LR
    subgraph Connectors
        C1[Google Connector]
        C2[YouTube Connector]
        C3[GA4 Connector]
        C4[GitHub Connector]
        C5[Stripe Connector]
    end

    subgraph Telemetry Bus Pipeline
        TB[Telemetry Bus]
        TV[Telemetry Validator]
        TR[Circular Replay Ledger]
        TD[Telemetry Dispatcher]
    end

    subgraph State & Watchdogs
        ESS[Enterprise State Sync]
        TW[Telemetry Watchdog]
        EI[Executive Intelligence]
    end

    C1 & C2 & C3 & C4 & C5 -->|Publish Envelope| TB
    TB --> TV
    TV -->|Valid| TR
    TV -->|Valid| TD
    TV -->|Invalid| TW
    TD -->|Dispatch Topic| ESS
    ESS --> EI
```

---

### 4. AI & Gemini Reasoning Integration Flow

```mermaid
sequenceDiagram
    autonumber
    participant State as Enterprise State Store
    participant Intel as Intelligence Orchestrator
    participant Narr as Narrative Engine
    participant Risk as Risk Engine
    participant Opp as Opportunity Engine
    participant Rec as Recommendation Engine
    participant Gemini as @google/genai SDK (Gemini API)
    participant UI as Executive Dashboard

    State->>Intel: Read Current Canonical State Snapshot
    Intel->>Narr: Compile Narrative Briefing
    Narr->>Gemini: Request Executive Briefing Synthesis (Server-Side Secret Key)
    Gemini-->>Narr: Return Structured Narrative JSON
    Intel->>Risk: Assess Cross-Domain Risks
    Risk->>Gemini: Analyze State Anomaly Patterns
    Gemini-->>Risk: Return Risk Matrix & Impact Ratings
    Intel->>Opp: Synthesize Strategic Growth Opportunities
    Opp->>Gemini: Evaluate Efficiency Gains
    Gemini-->>Opp: Return Opportunity List with Impact Scores
    Intel->>Rec: Formulate Executive Recommendations
    Rec->>Gemini: Generate Actionable Steps
    Gemini-->>Rec: Return Confidence-Ranked Action Plan
    Intel->>UI: Serve Consolidated Executive Intelligence Report
```

---

### 5. Strategic Recommendation & Opportunity Generation Flow

```mermaid
flowchart TD
    A[Enterprise State Snapshot] --> B[Risk Engine]
    A --> C[Opportunity Engine]
    B -->|Active Risks| D[Recommendation Engine]
    C -->|Growth Drivers| D
    D --> E[Calculate Confidence Score & Priority Rank]
    E --> F[Format Structured Executive Recommendation]
    F --> G[Publish to Executive Approval Gate Dashboard]
```

---

### 6. Prediction & Causal Analysis Pipeline

```mermaid
flowchart LR
    A[Historical State Series] --> B[Causal Intelligence Engine]
    B --> C[Identify Cross-Metric Lead/Lag Correlations]
    C --> D[Run Digital Twin Counterfactual Simulations]
    D --> E[Predict Revenue & Operational Trajectory]
    E --> F[Display Causal Graphs on Decision Intelligence Dashboard]
```

---

### 7. Governance & Decision Approval Gate Flow

```mermaid
sequenceDiagram
    autonumber
    actor Exec as Executive Officer
    participant UI as Executive Approval Gate
    participant Gov as Governance Stream Module
    participant Risk as Risk Boundary Evaluator
    participant ExecEngine as Execution Center Engine
    participant Log as Audit Memory Ledger

    Exec->>UI: Select Proposed Strategic Initiative
    UI->>Gov: Fetch Initiative Details & Risk Exposure
    Gov->>Risk: Check Boundary Thresholds (Budget / FTE / Risk Cap)
    Risk-->>Gov: Risk Compliance Verification PASS
    Exec->>UI: Click "Approve & Authorize Execution"
    UI->>Gov: POST /api/governance/approve
    Gov->>ExecEngine: Dispatch Execution Order
    Gov->>Log: Write Immutably to Governance Audit Ledger
    ExecEngine-->>UI: Confirm Initiative Status -> EXECUTING
```

---

### 8. Self-Optimization & Experimentation Flow

```mermaid
flowchart TD
    A[Autonomous Experimentation Engine] --> B[Generate Candidate Optimization Hypotheses]
    B --> C[Simulate Impact in Digital Twin Sandbox]
    C --> D[Evaluate Multi-Objective Optimization Matrix]
    D --> E[Is Simulated ROI > Risk Threshold?]
    E -- Yes --> F[Queue Candidate for Executive Approval Gate]
    E -- No --> G[Log Rejected Hypothesis in Learning Brain]
```

---

### 9. Watchdog & Reliability Recovery Flow

```mermaid
sequenceDiagram
    autonumber
    participant Connector as Google Identity Connector
    participant Watchdog as Google Watchdog
    participant TokenStore as Google Token Store
    participant Audit as Security Audit Log

    Connector->>Watchdog: Check Session Health & Clock Drift
    Watchdog->>Watchdog: Calculate Server vs Token Clock Skew
    alt Access Token Expired
        Watchdog->>TokenStore: Request Token Rotation
        TokenStore->>TokenStore: Refresh Access Token using Refresh Token
        TokenStore-->>Connector: Return Rotated Access Token
        Watchdog->>Audit: Log Audit Event: TOKEN_REFRESH_SUCCESS
    else Invalid Credentials or Revoked Scope
        Watchdog->>Audit: Log Audit Event: OAUTH_REVOKED_CRITICAL
        Watchdog->>Connector: Flag Session Degradation
    end
```

---

### 10. Narrative Engine Synthesis Flow

```mermaid
flowchart TD
    A[Current Enterprise State] --> C[Narrative Engine]
    B[Previous State Snapshot] --> C
    C --> D[Compute Operational Diffs & Metric Delta%]
    D --> E[Construct Structured Context Prompt]
    E --> F[Invoke Gemini Generative API]
    F --> G[Parse & Sanitize Narrative Markdown/JSON]
    G --> H[Output Executive Brief to CEO Dashboard]

---

### 11. Observability & Health Monitoring Telemetry Flow

```mermaid
flowchart TD
    A[Node Process / Express Router / Connectors] --> B[Runtime Health Collectors]
    B --> C[Heartbeat Service - 30s Cycle]
    B --> D[ApiMetricsTracker Middleware]
    B --> E[ConnectorHealthMonitor]
    B --> F[ErrorClassifier - 10 Domains]
    C --> G[RuntimeHealthRegistry]
    D --> G
    E --> G
    F --> G
    G --> H[Alert Engine Rules Evaluator]
    H --> I{Threshold Breached?}
    I -- Yes --> J[Trigger System Alert: Warning / Critical / Fatal]
    I -- No --> K[Maintain Healthy Subsystem SLA]
    G --> L[Observability API Gateway /api/runtime/*]
    L --> M[Executive Observability Dashboards]
```

```
