# Project Structure Report (500)

## Physical Project Layout
The Autonomous CEO Platform is a full-stack Enterprise SaaS suite organized with strict boundary separation and structured file layout.

```
├── .env.example
├── .gitignore
├── index.html
├── metadata.json
├── package.json
├── server.ts
├── tsconfig.json
├── vite.config.ts
├── server/
│   ├── connectors/
│   ├── core/
│   │   ├── health/
│   │   ├── observability/
│   │   ├── runtime/
│   │   └── security/
│   ├── db.ts
│   ├── gemini.ts
│   ├── intelligence/
│   ├── modules/
│   │   ├── admin-platform/
│   │   ├── agent-orchestrator/
│   │   ├── api-platform/
│   │   ├── autonomous-experimentation/
│   │   ├── autonomous-planner/
│   │   ├── billing/
│   │   ├── business-intelligence/
│   │   ├── causal-intelligence/
│   │   ├── ceo-certification/
│   │   ├── ceo-readiness/
│   │   ├── channel-twin/
│   │   ├── channels/
│   │   ├── cloud-platform/
│   │   ├── collaboration/
│   │   ├── company-brain/
│   │   ├── content-factory/
│   │   ├── customer-portal/
│   │   ├── decision-engine/
│   │   ├── evolution/
│   │   ├── execution/
│   │   ├── execution-engine/
│   │   ├── executive/
│   │   ├── executive-council/
│   │   ├── executive-memory/
│   │   ├── goal-discovery/
│   │   ├── identity/
│   │   ├── knowledge-graph/
│   │   ├── learning-brain/
│   │   ├── media-assets/
│   │   ├── memory/
│   │   ├── operations/
│   │   ├── operations-center/
│   │   ├── optimization/
│   │   ├── planning/
│   │   ├── production-certification/
│   │   ├── reality-validation/
│   │   ├── release/
│   │   ├── render-engine/
│   │   ├── research/
│   │   ├── revenue-intelligence/
│   │   ├── revenue-readiness-audit/
│   │   ├── saas/
│   │   ├── self-learning/
│   │   ├── self-optimization/
│   │   ├── strategic-intelligence/
│   │   ├── system-audit/
│   │   ├── tenant-onboarding/
│   │   ├── workflow/
│   │   ├── workspaces/
│   │   └── youtube/
│   └── security.ts
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── types.ts
    ├── components/
    └── utils/
```

---

## Architectural Layer Division

The platform's code design reflects a clean separation of concerns, dividing components, controllers, runtimes, and services into four distinct logical layers:

### 1. Presentation Layer (Frontend React & Styles)
Located entirely within `/src` and `/src/components`. It defines the user interfaces using React functional components, standardizes layout utilizing Tailwind CSS, and uses Lucide React for consistent modern vector iconography. 
- **Routing & Navigation Hub**: Managed by `Sidebar.tsx` (the menu model) and integrated in `App.tsx` (the conditional rendering hub).
- **Widgets and Dashboards**: Modularity is maintained by separating individual tabs/dashboards into self-contained components under `/src/components/` (e.g. `ProductionReleaseDashboard.tsx`).

### 2. Application Layer (Runtimes, Orchestration, & Middlewares)
Located in `/server/core` and the controller/runtime segments of `/server/modules`. This layer is responsible for translating user interactions into system workflows and driving the background operations of the platform.
- **Background Runtimes / Daemons**: Orchestrated via startup hooks inside `server.ts` that initialize specialized background tickers (e.g., `ReleaseRuntime` ticking every 60 seconds).
- **Express Middleware Pipeline**: Employs security mechanisms (rate-limiting, prototype pollution guards, input sanitization) and observability collectors inside `server.ts`.

### 3. Domain Layer (Business Logic & Decision Models)
Defined inside `/server/modules` files (e.g., `release-engine.ts`, `rollback-validator.ts`, reasoning models, strategy engines).
- **Validation Mechanics**: Aggregates criteria and business rules (e.g., security, compliance, performance validators) to produce structured system decisions (such as a GO/NO GO release decision).
- **Cognitive Loop Engines**: Modules that govern agent behaviors, goals simulations, planning models, and optimization blueprints.

### 4. Infrastructure Layer (Database & Connector Clients)
Located in `/server/core/security`, `/server/db.ts`, and directory structures like `/server/connectors`.
- **Durable Local Persistence Engine**: `server/db.ts` exposes standard, robust JSON file-based storage with auto-sync and transaction boundaries.
- **Third-Party Integrations**: Client proxy configurations to interface safely with external platforms (YouTube API, Google Workspace, Google Identity, GA4, GSC, GitHub, Stripe, Supabase).
