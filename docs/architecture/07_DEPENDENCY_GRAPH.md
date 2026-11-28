# Dependency Graph
## Architectural Layers and Package-Level Dependency Model

---

### Overview
This document specifies the unidirectional dependency graph of the platform, outlining constraints between the client browser, API gateways, kernel systems, domain feature modules, and infrastructure.

---

### High-Level Dependency Hierarchy

```
 ┌────────────────────────────────────────────────────────┐
 │                      Presentation                      │
 │                 React 19 / Tailwind CSS                │
 └───────────────────────────┬────────────────────────────┘
                             │
                             ▼ (Communicates via REST)
 ┌────────────────────────────────────────────────────────┐
 │                      API Gateway                       │
 │                    Express / Routes                    │
 └───────────────────────────┬────────────────────────────┘
                             │
                             ▼ (Uses)
 ┌────────────────────────────────────────────────────────┐
 │                     Feature Modules                    │
 │               (YouTube, Agents, SaaS, etc.)            │
 └───────────────────────────┬────────────────────────────┘
                             │
                             ▼ (Orchestrated by / Relies on)
 ┌────────────────────────────────────────────────────────┐
 │                  EAOS v2 Core Kernel                   │
 │     (Supervisor, EventBus, Registry, WorkerManager)    │
 └───────────────────────────┬────────────────────────────┘
                             │
                             ▼ (Interacts with)
 ┌────────────────────────────────────────────────────────┐
 │                    Storage & Drivers                   │
 │                     db.ts / JSON DB                    │
 └────────────────────────────────────────────────────────┘
```

---

### Component Dependency Catalog

#### 1. Core Platform Services (EAOS v2 Core)
* **`CompanyBrainKernel`**
  - **Dependencies**: `EventBus`, `RuntimeSupervisor`, `RuntimeRegistry`, `WorkerManager`, `/server/db.ts`
* **`RuntimeSupervisor`**
  - **Dependencies**: `RuntimeRegistry`, `EventBus`
* **`RuntimeRegistry`**
  - **Dependencies**: *None* (pure memory data-store)
* **`EventBus`**
  - **Dependencies**: *None*
* **`WorkerManager`**
  - **Dependencies**: `EventBus`

#### 2. Backend Modules & Controllers
* **`monitoringRouter`** (`monitoring-routes.ts`)
  - **Dependencies**: `RuntimeRegistry`, `RuntimeSupervisor`, `Express`
* **`server.ts`**
  - **Dependencies**: `Express`, `Vite`, `dotenv`, `monitoringRouter`, `CompanyBrainKernel`, `LegacyRuntimeAdapter`

#### 3. Client Frontend Stack
* **`App.tsx`**
  - **Dependencies**: `react`, `motion/react`, `recharts`, `lucide-react`, Custom Hook widgets
* **Custom UI widgets** (e.g. `SystemStatusWidget`)
  - **Dependencies**: `lucide-react`, Standard API endpoints

---

### Structural Rules & Constraints
1. **Unidirectional Control Flow**: Lower layers (like the `EventBus` or `RuntimeRegistry`) are strictly forbidden from importing modules from higher layers (like the feature controllers or routers).
2. **Circular Dependency Prevention**: The linter is configured with `tsc --noEmit` and strict modules resolving. All components must import interfaces rather than concrete implementations where possible to avoid cycle blocks.
3. **Frontend Isolation**: No file in `/src` may import any file from the `/server` directory under any circumstances. Communication must proceed exclusively over HTTP REST.

---

### Current Status
* **Core Strict Hierarchy Enforcement**: `DONE`
* **Circular Reference Audit**: `DONE` (Verified 100% clean imports graph)

---

### Future Status
* **TypeScript Path Aliasing (`@eaos/*`, `@connectors/*`)**: `PLANNED`
* **Compilation Boundaries Enforced via ESLint Rules**: `PLANNED`

---

### Technical Notes
The compilation script bundles the Express server using `esbuild` with `--packages=external`. This ensures that native extensions or external system libraries (like `express`, `dotenv`, `googleapis`) are resolving cleanly at runtime from the system `node_modules` without duplication.

---

### Risk
* **Implicit Coupling**: If developers use global variables or modify global prototypes, boundaries can be bypassed silently. (Prevented by strict TypeScript typing rules and linter verification).

---

### Roadmap
* **COMPLETED**: Mapped exact dependency layers and audited code path integrity.
* **CURRENT**: Sustaining complete unidirectional clean architecture rules.
* **NEXT**: Configuring custom Esbuild warning levels during builds.
* **FUTURE**: Moving modules into isolated packages via workspace systems.
