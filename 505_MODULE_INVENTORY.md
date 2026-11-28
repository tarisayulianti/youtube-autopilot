# Module Inventory Report (505)

The server architecture of the Autonomous CEO Platform is completely modular, residing in `/server/modules/`. This report documents every server-side module folder, its primary business scope, database schemas (in-memory or file-based), and exposed endpoints.

---

## Directory Modules Registry

| Module Directory | Subsystem Scope & Purpose | Schema / Data Persistence Model | Core Endpoints |
| :--- | :--- | :--- | :--- |
| `admin-platform` | System diagnostics, announcement bulletins & maintenance logs | `db.json` -> `admin` | `/api/admin/*` |
| `agent-orchestrator`| C7.5 AI Agent registry and active thread message brokers | `db.json` -> `agents` | `/api/agents` |
| `api-platform` | Developer SDK endpoints & Developer API keys manager | `db.json` -> `api_keys` | `/api/platform` |
| `autonomous-experimentation` | Module 28 Experiment variant setups & A/B performance logs | `db.json` -> `experiments` | `/api/experiments` |
| `autonomous-planner`| Module 25 Multi-objective roadmap & milestone engines | `db.json` -> `planner` | `/api/planner` |
| `billing` | Subscription lifecycle, quotas, seats & invoicing platform | `db.json` -> `billing` | `/api/billing/*`, `/api/subscriptions` |
| `business-intelligence` | High-level analytics, trend scores & ROI matrices | `db.json` -> `business` | `/api/business` |
| `causal-intelligence`| Module 24 reasoning graphs, node causal mapping matrices | `db.json` -> `causal` | `/api/causal` |
| `ceo-certification` | Certifications logs & autonomy verification signatures | `db.json` -> `certifications`| `/api/certification` |
| `ceo-readiness` | System checkups, readiness sweep validators | `db.json` -> `readiness` | `/api/ceo-readiness` |
| `channel-twin` | Prompts builder, voice synthesizers & custom personas | `db.json` -> `twins` | `/api/channel-twin` |
| `channels` | Contextual multi-channel isolation maps | `db.json` -> `channels` | `/api/channels` |
| `cloud-platform` | Cloud builds deployment registers, regions latency configs | `db.json` -> `deployments` | `/api/cloud` |
| `collaboration` | Team rosters, shared workspaces & approvals checklists | `db.json` -> `organization` | `/api/organization` |
| `company-brain` | Module 30 central state synchronization loop buffers | `db.json` -> `company_brain` | `/api/company-brain` |
| `content-factory` | AI script generation prompts, templates, storyboards | `db.json` -> `scripts` | `/api/content-factory` |
| `customer-portal` | User profiles management, organization configuration forms | `db.json` -> `customers` | `/api/customer/*` |
| `decision-engine` | High-level decision matrix and executive voting registries | `db.json` -> `decisions` | `/api/decision` |
| `evolution` | Models genetic tuning histories, hyperparameter values | `db.json` -> `evolution` | `/api/evolution` |
| `execution` | Isolated command execution runners | `db.json` -> `execution_runs` | `/api/execution` |
| `execution-engine` | C7.8 Active background task buffers and worker queues | `db.json` -> `execution` | `/api/execution` |
| `executive` | Historical trends models & periodic status monitors | `db.json` -> `executive` | `/api/executive`, `/api/history` |
| `executive-council` | Board resolution proposals, voter logs & signature trails | `db.json` -> `council` | `/api/executive` |
| `executive-memory` | Vector database indices, context logs | `db.json` -> `executive_memory`| `/api/executive-memory` |
| `goal-discovery` | Strategic simulation objectives & reward curves | `db.json` -> `goals` | `/api/goals` |
| `identity` | SAML keys registers, active SSO configuration forms | `db.json` -> `identity` | `/api/identity` |
| `knowledge-graph` | Relational node clusters, graph edges registers | `db.json` -> `graph` | `/api/graph` |
| `learning-brain` | Custom weight matrices configs, buffer logs | `db.json` -> `brain` | `/api/brain` |
| `media-assets` | Video libraries, background track schemas | `db.json` -> `assets` | `/api/media-assets` |
| `memory` | Long-term memory indices, summaries blocks | `db.json` -> `memory` | `/api/memory` |
| `operations` | Daemon recovery registers, status charts | `db.json` -> `operations` | `/api/operations` |
| `operations-center` | SLA logs, active threshold alarms | `db.json` -> `ops_center` | `/api/operations-center`|
| `optimization` | Model hyperparameter configs, evaluation reports | `db.json` -> `optimization` | `/api/optimization` |
| `planning` | Task roadmap configurations, milestones lists | `db.json` -> `planning` | `/api/planning` |
| `production-certification`| Verification checklist results, compliance gates | `db.json` -> `certification` | `/api/certification` |
| `reality-validation` | Feedback error tolerances, causal drift counters | `db.json` -> `reality` | `/api/reality` |
| `release` | Sprint C10 GO/NO GO release validation reports | `db.json` -> `releases` | `/api/release` |
| `render-engine` | Rendering timelines index, ffmpeg tasks logs | `db.json` -> `renders` | `/api/render-engine` |
| `research` | Deep search queries trackers, scraped knowledge pages | `db.json` -> `research` | `/api/research` |
| `revenue-intelligence` | Investment capital profiles, treasury allocations | `db.json` -> `revenue` | `/api/revenue/*` |
| `revenue-readiness-audit`| Pre-29 audit metrics, rules checkup arrays | `db.json` -> `revenue_audit` | `/api/revenue-audit` |
| `saas` | Workspace partitions, quota assignments | `db.json` -> `saas` | `/api/saas/*`, `/api/quota` |
| `self-learning` | Predictions error charts, retraining triggers | `db.json` -> `self_learning` | `/api/self-learning` |
| `self-optimization` | Blueprints specifications, sandbox modification checklists| `db.json` -> `self_opt` | `/api/self-optimization` |
| `strategic-intelligence`| Doctrine weighting metrics, system policies checks | `db.json` -> `doctrine` | `/api/doctrine`, `/api/policy`|
| `system-audit` | Ping verification maps, synchronization checks | `db.json` -> `system_audit` | `/api/system-audit` |
| `tenant-onboarding` | Step records, profile verifications checklist | `db.json` -> `onboarding` | `/api/onboarding` |
| `workflow` | State machines builder schemas | `db.json` -> `workflows` | `/api/workflows` |
| `workspaces` | Context-isolation logs | `db.json` -> `workspaces` | `/api/workspaces` |
| `youtube` | Real video channels metadata and schedule queues | `db.json` -> `videos` | `/api/youtube` |
