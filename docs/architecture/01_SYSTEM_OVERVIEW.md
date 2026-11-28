# System Overview
## Enterprise Autonomous Intelligence Platform & EAOS v2

---

### Overview
The **Enterprise Autonomous Intelligence Platform** (running on EAOS v2 — Enterprise Autonomous Operating System) is a comprehensive, production-grade operating system designed to aggregate multi-channel enterprise telemetry, execute advanced reasoning models, maintain immutable canonical state, run continuous learning algorithms, and provide automated strategic planning and decision-making capabilities. It bridges raw corporate system APIs (such as Google Workspace, YouTube Data API, GA4, etc.) with advanced digital twins and cognitive agent networks.

---

### Architecture
The platform is designed around an **Asynchronous micro-kernel architecture** consisting of:
1. **The Client Presentation Layer (SPA)**: Rich React 19 dashboards running on Vite and styled with Tailwind CSS, providing high-fidelity visual representations of operational states, simulations, and approvals.
2. **The Backend Orchestration Gateway (Express)**: Exposes secure REST endpoints, handles third-party OAuth 2.0 PKCE handshakes, serves as the secure proxy for AI API keys, and hosts the Vite dev middleware.
3. **The Core Kernel & Event Bus**: Facilitates low-coupling in-memory publish-subscribe messaging and Dependency Injection container registry.
4. **The Runtime Supervisor & Registry**: Discovers, boots, monitors, and automatically self-heals background runtimes and workers.
5. **The Autonomous Intelligence Core**: Coordinates the Agent Orchestrator, Planner, Goal Discovery Engine, and Company Brain Cognitive Loops.

---

### Responsibilities
* **Autonomous Telemetry Ingestion**: Connecting to YouTube, Google Drive, Gmail, Calendar, and Slack via real OAuth APIs (without mock placeholders).
* **Canonical Enterprise State (CES)**: Storing normalized entity structures (`StandardNormalizedEntity`) representing channels, metrics, and workflows.
* **Continuous Self-Supervision**: Verifying system uptime, monitoring memory metrics, and restarting crashed adapters in less than 5000ms.
* **Autonomous Reasoning Loops**: Directing specialized agent personas (CEO, CTO, CFO, CMO) using advanced Gemini SDK pipelines.

---

### Dependencies
* **Core Language/Runtime**: Node.js, TypeScript 5.8+, ES Modules
* **Server Framework**: Express 4.21+ (and tsx runner)
* **Frontend SPA Stack**: React 19, Vite 6, Tailwind CSS 4, Motion React
* **AI & Integration SDKs**: `@google/genai` (Gemini API), Google APIs Client (`googleapis`)
* **Visualization Engine**: Recharts (for dashboards), Lucide React (for iconography)

---

### Current Status
* **Core Kernel and Foundation**: `DONE`
* **Adapter / Runtime Supervisor**: `DONE`
* **93+ Operational Frontend Dashboards**: `DONE`
* **OAuth 2.0 PKCE Flow Integration**: `DONE`
* **Unified Event Bus System**: `DONE`

---

### Future Status
* **Persistent Cloud Database Cutover (Firestore/PostgreSQL)**: `PLANNED`
* **Distributed Multi-Region Failover**: `PLANNED`
* **WebSockets Ingestion Pipeline**: `PLANNED`

---

### Technical Notes
The platform enforces a strict **non-destructive additive policy**. All background procedures have been migrated from procedural server startups directly into the `RuntimeSupervisor` registry using the `LegacyRuntimeAdapter`. This prevents memory leaks and ensures 100% crash recovery and uptime auditing.

---

### Risk
* **System Resource Contention**: Multi-agent loops can consume significant Node.js heap memory under heavy processing.
* **API Rate Limits**: Aggressive YouTube/Google API telemetry scraping might cause transient HTTP 429 throttling blocks.
* **Key Expirations**: Legacy long-running OAuth refresh tokens expiring might cause transient connection pauses.

---

### Roadmap
* **COMPLETED**: EAOS v2 Micro-kernel architecture and runtime adapter integration.
* **CURRENT**: Completing comprehensive master system architectural blueprints and telemetry maps.
* **NEXT**: Initializing Firestore/Cloud SQL enterprise dual-persistence adapter layer.
* **FUTURE**: Real-time collaborative canvas and decentralized multi-workspace node deployment.
