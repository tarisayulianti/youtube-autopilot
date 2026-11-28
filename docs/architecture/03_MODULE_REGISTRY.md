# Module Registry
## Comprehensive Backend Domain Module Directory

---

### Overview
The platform represents an enterprise-grade ecosystem divided into functional, highly-cohesive modules. Each module is self-contained under `/server/modules/` and exposes abstract boundaries to prevent coupling.

---

### Core Module Schema & Definitions

```
                     +──────────────────────────────────────+
                     |         Unified Event Bus            |
                     +──────────────────────────────────────+
                                        ▲
                                        │ (Decoupled events)
                                        ▼
                     +──────────────────────────────────────+
                     |           Module Boundary            |
                     |  ┌────────────────────────────────┐  |
                     |  │       Public REST API          │  |
                     |  └───────────────┬────────────────┘  |
                     |                  ▼                   |
                     |  ┌────────────────────────────────┐  |
                     |  │       Business Domain          │  |
                     |  └───────────────┬────────────────┘  |
                     |                  ▼                   |
                     |  ┌────────────────────────────────┐  |
                     |  │        Background Runtime      │  |
                     |  └────────────────────────────────┘  |
                     +──────────────────────────────────────+
```

---

### Registered Domain Modules

#### 1. YouTube & Automation Core (`/server/modules/youtube`)
* **Purpose**: Coordinates content publishing schedules, render workers, and direct YouTube Data API integrations.
* **Responsibilities**: Video pipeline management, resumable chunked uploads, and scheduler execution loops.
* **Public API**: `POST /api/youtube/upload`, `GET /api/youtube/schedule`
* **Internal Dependencies**: `db.ts` (JSON Store)
* **External Dependencies**: `googleapis` (YouTube v3 API)
* **Runtime**: `publishing-worker`, `scheduler-engine` (Managed via EAOS v2 Adapter)
* **Owner**: Video Automation Team
* **Status**: `DONE`
* **Risk Level**: `High` (Highly reliant on external API tokens and YouTube upload quotas)

#### 2. Agent Orchestration (`/server/modules/agent-orchestrator`)
* **Purpose**: Manages lifecycle, roles, and instructions of specialized autonomous agent teams.
* **Responsibilities**: Initializing sub-agents, handling agent task queues, and logging conversational traces.
* **Public API**: `/api/agents/*`
* **Internal Dependencies**: `EventBus`, `/server/gemini.ts`
* **External Dependencies**: `@google/genai`
* **Runtime**: `agent-supervisor`, `agent-runtime` (Managed via EAOS v2 Adapter)
* **Owner**: AI Core Engineering Team
* **Status**: `DONE`
* **Risk Level**: `Medium` (Heavy rely on Gemini latency and token window costs)

#### 3. Planning & Reasoning Engine (`/server/modules/planning`)
* **Purpose**: Generates long-term, multi-step tactical plans for resolving enterprise directives.
* **Responsibilities**: Plan synthesis, causal logic validation, and failure-path replanning.
* **Public API**: `/api/planner/*`
* **Internal Dependencies**: `EventBus`, `Agent Orchestrator`
* **External Dependencies**: Gemini Pro Model
* **Runtime**: `planner-runtime`
* **Owner**: Strategic Intelligence Team
* **Status**: `DONE`
* **Risk Level**: `Low`

#### 4. Goal Discovery & Strategic Simulation (`/server/modules/goal-discovery`)
* **Purpose**: Models alternative scenarios and discovers high-yield vectors for enterprise growth.
* **Responsibilities**: Simulating business decisions and evaluating probability scorecards.
* **Public API**: `/api/goal-discovery/*`
* **Internal Dependencies**: `Planning Module`
* **External Dependencies**: *None*
* **Runtime**: `goal-discovery` (Goal Discovery Engine)
* **Owner**: Decision Intelligence Team
* **Status**: `DONE`
* **Risk Level**: `Low`

#### 5. Company Brain Cognitive Loop (`/server/modules/company-brain`)
* **Purpose**: Central cognitive controller mapping telemetry to strategic plans.
* **Responsibilities**: Consolidating metrics feeds, firing state validation alarms, and trigger planning loops.
* **Public API**: `/api/company-brain/*`
* **Internal Dependencies**: `RuntimeSupervisor`, `EventBus`, `Repository`
* **External Dependencies**: Gemini API
* **Runtime**: `company-brain`
* **Owner**: Systems Kernel Team
* **Status**: `DONE`
* **Risk Level**: `Medium`

#### 6. Multi-Tenant SaaS Engine (`/server/modules/saas`)
* **Purpose**: Enforces hard resource isolation, subscription quotas, and feature flags.
* **Responsibilities**: Tracking per-tenant storage utilization and checking API feature access.
* **Public API**: `/api/saas/*`
* **Internal Dependencies**: `db.ts`
* **External Dependencies**: *None*
* **Runtime**: `saas-runtime`
* **Owner**: Multi-Tenancy Core Team
* **Status**: `DONE`
* **Risk Level**: `Low`

#### 7. Billing & Subscriptions (`/server/modules/billing`)
* **Purpose**: Handles invoice processing, billing cycles, and merchant integration.
* **Responsibilities**: Direct Stripe webhooks processing and subscription renewals.
* **Public API**: `/api/billing/*`
* **Internal Dependencies**: `saas` (Tenant state checks)
* **External Dependencies**: Stripe SDK (Future)
* **Runtime**: `billing-runtime`
* **Owner**: Finance Operations Team
* **Status**: `DONE`
* **Risk Level**: `High` (Requires PCI compliance and real financial transactional guarantees)

#### 8. Customer Support Portal Backend (`/server/modules/customer-portal`)
* **Purpose**: Serves consumer telemetry, tickets, and user preferences.
* **Responsibilities**: Gathering user support metrics and routing client issues to agent support.
* **Public API**: `/api/customer/*`
* **Internal Dependencies**: `db.ts`
* **External Dependencies**: *None*
* **Runtime**: `customer-runtime`
* **Owner**: Customer Experience Team
* **Status**: `DONE`
* **Risk Level**: `Low`

#### 9. Platform Admin Portal (`/server/modules/admin-platform`)
* **Purpose**: Back-office platform management system.
* **Responsibilities**: Exposing raw database backups, memory status, and runtime toggles.
* **Public API**: `/api/admin/*`
* **Internal Dependencies**: `RuntimeRegistry`, `RuntimeSupervisor`
* **External Dependencies**: *None*
* **Runtime**: `admin-runtime`
* **Owner**: Systems Operations Team
* **Status**: `DONE`
* **Risk Level**: `High` (Administrative access requires absolute access control)

#### 10. Developer API Platform (`/server/modules/api-platform`)
* **Purpose**: Developer hub and custom API key gateway.
* **Responsibilities**: API token validation, rate-throttling, and logging external developer requests.
* **Public API**: `/api/v1/*` (External routes)
* **Internal Dependencies**: `db.ts`, `EventBus`
* **External Dependencies**: *None*
* **Runtime**: `api-runtime`
* **Owner**: Ecosystem DevRel Team
* **Status**: `DONE`
* **Risk Level**: `Medium`

---

### Future Roadmap
Each registered module has been adapted to cleanly separate its background process from server-boot cycles.
The future target is to decouple modules with particularly high risk levels (e.g., YouTube uploading and LLM processing) into separate Micro-containers hosted on Cloud Run.
