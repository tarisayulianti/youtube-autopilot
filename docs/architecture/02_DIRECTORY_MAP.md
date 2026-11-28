# Directory Map
## Complete Repository Structure Mapping

---

### Overview
This document maps every primary folder, subdirectory, and domain boundaries across the workspace to preserve strict modularity and assist engineers in navigating our codebase.

---

### Architecture
The repository is structured with a clean separation between **Backend Domain Logic & Infrastructure (`/server`)** and **Frontend Interface Components (`/src`)**.

```
 / (Workspace Root)
 ├── docs/                        <-- Multi-domain architectural reports & specs
 ├── src/                         <-- Frontend React 19 SPA
 │   ├── components/              <-- Shared design systems & modular widgets
 │   ├── hooks/                   <-- Custom reactive hooks for data polling
 │   └── main.tsx                 <-- Application bootstrapper
 └── server/                      <-- Express + Core Enterprise OS Backend
     ├── core/                    <-- Micro-kernel core infrastructure components
     │   └── eaos/                <-- EAOS v2 Core (Kernel, Event Bus, Supervisor)
     ├── modules/                 <-- Pluggable functional feature modules
     └── connectors/              <-- Standard external SaaS system integrators
```

---

### Directory Node Details

#### `/docs`
* **Purpose**: Houses system design records, verification reports, api specs, and release runbooks.
* **Owner**: Architecture & Quality Assurance
* **Depends On**: *None*
* **Status**: `DONE`

#### `/server`
* **Purpose**: Core backend runtime serving static assets, routing API requests, and managing workers.
* **Owner**: Lead Core Systems Architect
* **Depends On**: `package.json`
* **Status**: `DONE`

#### `/server/core`
* **Purpose**: High-security system components (kernel, state synchronizers, telemetry, live operation centers).
* **Owner**: Systems Kernel Team
* **Depends On**: `express`
* **Status**: `DONE`

#### `/server/core/eaos`
* **Purpose**: EAOS v2 foundational engines (Kernel, EventBus, Supervisor, WorkerManager, Registry).
* **Owner**: Systems Kernel Team
* **Depends On**: *None* (Pure Node.js standard modules)
* **Status**: `DONE`

#### `/server/modules`
* **Purpose**: Encapsulates 40+ specialized business domains (cognitive reasoning, multi-tenant saas, billing, planning, etc.).
* **Owner**: Product Feature Engineers
* **Depends On**: `/server/core/eaos`, `/server/db.ts`
* **Status**: `DONE`

#### `/server/connectors`
* **Purpose**: Encapsulates OAuth client wrappers, file upload pipeline integrations, and external API connectors.
* **Owner**: External Integrations Team
* **Depends On**: `googleapis`, `dotenv`
* **Status**: `DONE`

#### `/src`
* **Purpose**: High-density client interface layer.
* **Owner**: Frontend Core Team
* **Depends On**: `package.json` (React 19, Recharts, Motion)
* **Status**: `DONE`

#### `/src/components`
* **Purpose**: Extracted client-side visual controls, telemetry graph widgets, and dialog overlays.
* **Owner**: UI/UX Craftsmanship Team
* **Depends On**: `lucide-react`, `recharts`
* **Status**: `DONE`

---

### Dependencies
Directory hierarchies are structured such that feature modules in `/server/modules` and connectors in `/server/connectors` **MUST NOT** import directly from the express controller layers or frontend directories. They communicate purely downwards with `/server/core` or across via the `EventBus`.

---

### Current Status
* **Modularity Verification**: `DONE` (Verified zero circular references or cross-bleeding imports)
* **Frontend-Backend Decoupling**: `DONE` (Strict separation enforced)

---

### Future Status
* **Dynamic Monorepo Packages Split (Lerna/Nx)**: `PLANNED`
* **Isolated Server Docker Containment**: `PLANNED`

---

### Technical Notes
The linter checks (`npm run lint`) enforce standard ESM resolving structures. Imports in `/server/core/eaos` must strictly refer to local files relative to their subfolders.

---

### Risk
* **Path Resolution Drifts**: Drifting path references when refactoring folders can cause lint-time or compiler exceptions if relative scopes are broken. (Mitigated by explicit tsconfig paths).

---

### Roadmap
* **COMPLETED**: Consolidated directory mapping and verified relative import hierarchies.
* **CURRENT**: Maintaining strict domain boundaries.
* **NEXT**: Setting up path aliases (`@core/*`, `@modules/*`) to eliminate `../../` import noise.
* **FUTURE**: Fully modular monorepo workspace extraction.
