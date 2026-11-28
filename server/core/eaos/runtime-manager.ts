/**
 * @file runtime-manager.ts
 * @description Enterprise Autonomous Operating System (EAOS) v2 Runtime Manager and Adapters.
 * Adapts legacy background runtimes using the Decorator/Adapter design patterns to implement IRuntime,
 * enabling standard life-cycle callbacks, event notifications, heartbeats, and metrics tracking.
 *
 * @architecture Adapter & Composition Pattern
 * @cohesion High - Exclusively transforms legacy static/procedural runtimes into managed runtime objects.
 * @coupling Medium - Orchestrates with legacy runtimes and integrates with RuntimeSupervisor / EventBus.
 */

import { IRuntime } from "./runtime-interface";
import { EventBus } from "./event-bus";
import { RuntimeRegistry } from "./runtime-registry";

// Import legacy runtimes and functions
import { startPublishingWorker, stopPublishingWorker } from "../../modules/youtube/worker";
import { startSchedulerEngine, stopSchedulerEngine } from "../../modules/youtube/scheduler";
import { AgentSupervisor } from "../../modules/agent-orchestrator/agent-supervisor";
import { AgentRuntime } from "../../modules/agent-orchestrator/agent-runtime";
import { PlannerRuntime } from "../../modules/planning/planner-runtime";
import { GoalDiscoveryEngine } from "../../modules/goal-discovery/goal-discovery-engine";
import { ExecutionRuntime } from "../../modules/execution/execution-runtime";
import { OptimizationRuntime } from "../../modules/optimization/optimization-runtime";
import { GraphRuntime } from "../../modules/knowledge-graph/graph-runtime";
import { ResearchRuntime } from "../../modules/research/research-runtime";
import { EvolutionRuntime } from "../../modules/evolution/evolution-runtime";
import { CompanyBrainRuntime } from "../../modules/company-brain/brain-runtime";
import { SaaSRuntime } from "../../modules/saas/tenant-runtime";
import { BillingRuntime } from "../../modules/billing/billing-runtime";
import { CustomerRuntime } from "../../modules/customer-portal/customer-runtime";
import { AdminRuntime } from "../../modules/admin-platform/admin-runtime";
import { ApiRuntime } from "../../modules/api-platform/api-runtime";
import { DeploymentRuntime } from "../../modules/cloud-platform/deployment-runtime";
import { OnboardingRuntime } from "../../modules/tenant-onboarding/onboarding-runtime";
import { IdentityRuntime } from "../../modules/identity/identity-runtime";
import { OperationsRuntime as EnterpriseOperationsRuntime } from "../../modules/operations-center/operations-runtime";
import { CertificationRuntime } from "../../modules/production-certification/certification-runtime";
import { ReleaseRuntime } from "../../modules/release/release-runtime";

export class LegacyRuntimeAdapter implements IRuntime {
  public status: 'idle' | 'running' | 'paused' | 'stopped' | 'failed' = 'idle';
  public uptimeSeconds = 0;
  public lastHeartbeat = new Date();
  public restartCount = 0;
  public errorCount = 0;
  public successCount = 0;
  private ticker: NodeJS.Timeout | null = null;
  private startTime: number | null = null;

  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly version: string,
    public readonly owner: string,
    private legacyStart: () => void | Promise<void>,
    private legacyStop: () => void | Promise<void>
  ) {}

  public async start(): Promise<void> {
    try {
      this.startTime = Date.now();
      await this.legacyStart();
      this.status = 'running';
      this.lastHeartbeat = new Date();
      
      RuntimeRegistry.getInstance().updateStatus(this.id, 'running');
      RuntimeRegistry.getInstance().updateHeartbeat(this.id, { successInc: true });

      EventBus.getInstance().publish('runtime.started', { id: this.id, name: this.name });
      
      this.startHeartbeatLoop();
    } catch (err: any) {
      this.status = 'failed';
      this.errorCount++;
      RuntimeRegistry.getInstance().updateStatus(this.id, 'failed');
      RuntimeRegistry.getInstance().updateHeartbeat(this.id, { errorInc: true, errorMessage: err.message });
      
      EventBus.getInstance().publish('runtime.failed', { id: this.id, name: this.name, error: err.message });
      throw err;
    }
  }

  public async stop(): Promise<void> {
    try {
      if (this.ticker) {
        clearInterval(this.ticker);
        this.ticker = null;
      }
      await this.legacyStop();
      this.status = 'stopped';
      this.uptimeSeconds = 0;
      this.startTime = null;

      RuntimeRegistry.getInstance().updateStatus(this.id, 'stopped');
      EventBus.getInstance().publish('runtime.stopped', { id: this.id, name: this.name });
    } catch (err: any) {
      this.status = 'failed';
      this.errorCount++;
      RuntimeRegistry.getInstance().updateStatus(this.id, 'failed');
      RuntimeRegistry.getInstance().updateHeartbeat(this.id, { errorInc: true, errorMessage: err.message });
      
      EventBus.getInstance().publish('runtime.failed', { id: this.id, name: this.name, error: err.message });
    }
  }

  public async restart(): Promise<void> {
    this.restartCount++;
    EventBus.getInstance().publish('runtime.restarted', { id: this.id, name: this.name, restartCount: this.restartCount });
    await this.stop();
    await this.start();
  }

  public async heartbeat(): Promise<void> {
    this.lastHeartbeat = new Date();
    if (this.startTime) {
      this.uptimeSeconds = Math.floor((Date.now() - this.startTime) / 1000);
    }
    
    // K4 — DULU: cpuUsagePercent = Math.floor(Math.random()*8)+1 bila
    // running ("Simulate real CPU activity"). Tidak ada pengukuran CPU
    // per-runtime di sini, jadi null. Memori sudah nyata (heapUsed).
    const cpuUsagePercent: number | null = null;
    const memoryUsageBytes = process.memoryUsage().heapUsed;

    RuntimeRegistry.getInstance().updateHeartbeat(this.id, {
      memoryUsageBytes,
      successInc: true
    });

    EventBus.getInstance().publish('runtime.heartbeat', {
      id: this.id,
      name: this.name,
      status: this.status,
      uptimeSeconds: this.uptimeSeconds,
      cpuUsagePercent,
      memoryUsageBytes,
    });
  }

  private startHeartbeatLoop() {
    if (this.ticker) clearInterval(this.ticker);
    this.ticker = setInterval(() => {
      this.heartbeat().catch(err => {
        console.error(`[RuntimeAdapter] Heartbeat loop failed for ${this.id}:`, err);
      });
    }, 15000);
  }

  public getMetrics() {
    // K4 — cpuUsagePercent null: tidak ada pengukuran CPU per-runtime
    // (dulu: Math.floor(Math.random()*8)+1 bila running).
    const cpuUsagePercent: number | null = null;
    const memoryUsageBytes = process.memoryUsage().heapUsed;
    return {
      uptimeSeconds: this.uptimeSeconds,
      lastHeartbeat: this.lastHeartbeat,
      memoryUsageBytes,
      cpuUsagePercent,
      restartCount: this.restartCount,
      errorCount: this.errorCount,
      successCount: this.successCount,
    };
  }
}

export class RuntimeManager {
  private static instance: RuntimeManager;
  private adapters: Map<string, IRuntime> = new Map();

  private constructor() {
    this.initializeAdapters();
  }

  public static getInstance(): RuntimeManager {
    if (!RuntimeManager.instance) {
      RuntimeManager.instance = new RuntimeManager();
    }
    return RuntimeManager.instance;
  }

  private initializeAdapters(): void {
    // 1. Publishing Worker
    this.adapters.set("publishing-worker", new LegacyRuntimeAdapter(
      "publishing-worker",
      "Publishing Worker Runtime",
      "2.1.0",
      "YouTube Module",
      () => startPublishingWorker(),
      () => stopPublishingWorker()
    ));

    // 2. Scheduler Engine
    this.adapters.set("scheduler-engine", new LegacyRuntimeAdapter(
      "scheduler-engine",
      "Scheduler Engine Runtime",
      "2.1.0",
      "YouTube Module",
      () => startSchedulerEngine(),
      () => stopSchedulerEngine()
    ));

    // 3. Agent Supervisor
    this.adapters.set("agent-supervisor", new LegacyRuntimeAdapter(
      "agent-supervisor",
      "Agent Supervisor Runtime",
      "2.2.0",
      "Agent Orchestrator Module",
      () => AgentSupervisor.startSupervising(),
      () => AgentSupervisor.stopSupervising()
    ));

    // 4. Agent Runtime
    this.adapters.set("agent-runtime", new LegacyRuntimeAdapter(
      "agent-runtime",
      "Agent Runtime Executor",
      "2.2.0",
      "Agent Orchestrator Module",
      () => AgentRuntime.startRuntime(),
      () => AgentRuntime.stopRuntime()
    ));

    // 5. Planner Runtime
    this.adapters.set("planner-runtime", new LegacyRuntimeAdapter(
      "planner-runtime",
      "Planner Runtime Engine",
      "2.0.0",
      "Planning Module",
      () => PlannerRuntime.startRuntime(),
      () => PlannerRuntime.stopRuntime()
    ));

    // 6. Goal Discovery Engine
    this.adapters.set("goal-discovery", new LegacyRuntimeAdapter(
      "goal-discovery",
      "Goal Discovery Engine",
      "2.0.0",
      "Goal Discovery Module",
      () => GoalDiscoveryEngine.getInstance().startAutonomousRoutine(),
      () => GoalDiscoveryEngine.getInstance().stopAutonomousRoutine()
    ));

    // 7. Execution Runtime
    this.adapters.set("execution-runtime", new LegacyRuntimeAdapter(
      "execution-runtime",
      "Execution Runtime Engine",
      "2.0.0",
      "Execution Module",
      () => ExecutionRuntime.startRuntime(),
      () => ExecutionRuntime.stopRuntime()
    ));

    // 8. Optimization Runtime
    this.adapters.set("optimization-runtime", new LegacyRuntimeAdapter(
      "optimization-runtime",
      "Optimization Runtime Engine",
      "2.0.0",
      "Optimization Module",
      () => OptimizationRuntime.startRuntime(),
      () => OptimizationRuntime.stopRuntime()
    ));

    // 9. Graph Runtime
    this.adapters.set("graph-runtime", new LegacyRuntimeAdapter(
      "graph-runtime",
      "Knowledge Graph Sync Runtime",
      "2.0.0",
      "Knowledge Graph Module",
      () => GraphRuntime.startRuntime(),
      () => GraphRuntime.stopRuntime()
    ));

    // 10. Research Runtime
    this.adapters.set("research-runtime", new LegacyRuntimeAdapter(
      "research-runtime",
      "Research Runtime Engine",
      "2.0.0",
      "Research Module",
      () => ResearchRuntime.startRuntime(),
      () => ResearchRuntime.stopRuntime()
    ));

    // 11. Evolution Runtime
    this.adapters.set("evolution-runtime", new LegacyRuntimeAdapter(
      "evolution-runtime",
      "Evolution Runtime Engine",
      "2.0.0",
      "Evolution Module",
      () => EvolutionRuntime.start(),
      () => EvolutionRuntime.stop()
    ));

    // 12. Company Brain Runtime
    this.adapters.set("company-brain", new LegacyRuntimeAdapter(
      "company-brain",
      "Company Brain Cognitive Loop",
      "2.5.0",
      "Company Brain Module",
      () => CompanyBrainRuntime.start(),
      () => CompanyBrainRuntime.stop()
    ));

    // 13. SaaS Runtime
    this.adapters.set("saas-runtime", new LegacyRuntimeAdapter(
      "saas-runtime",
      "SaaS Core Runtime Engine",
      "2.0.0",
      "SaaS Module",
      () => SaaSRuntime.start(),
      () => SaaSRuntime.stop()
    ));

    // 14. Billing Runtime
    this.adapters.set("billing-runtime", new LegacyRuntimeAdapter(
      "billing-runtime",
      "Billing & Subscription Engine",
      "2.0.0",
      "Billing Module",
      () => BillingRuntime.start(),
      () => BillingRuntime.stop()
    ));

    // 15. Customer Portal Runtime
    this.adapters.set("customer-runtime", new LegacyRuntimeAdapter(
      "customer-runtime",
      "Customer Portal Background Engine",
      "2.0.0",
      "Customer Portal Module",
      () => CustomerRuntime.start(),
      () => CustomerRuntime.stop()
    ));

    // 16. Admin Platform Runtime
    this.adapters.set("admin-runtime", new LegacyRuntimeAdapter(
      "admin-runtime",
      "Admin Platform Daemon",
      "2.0.0",
      "Admin Platform Module",
      () => AdminRuntime.start(),
      () => AdminRuntime.stop()
    ));

    // 17. Public API Runtime
    this.adapters.set("api-runtime", new LegacyRuntimeAdapter(
      "api-runtime",
      "Public API Platform Daemon",
      "2.0.0",
      "API Platform Module",
      () => ApiRuntime.start(),
      () => ApiRuntime.stop()
    ));

    // 18. Deployment Runtime
    this.adapters.set("deployment-runtime", new LegacyRuntimeAdapter(
      "deployment-runtime",
      "Cloud Deployment Daemon",
      "2.0.0",
      "Cloud Platform Module",
      () => DeploymentRuntime.start(),
      () => DeploymentRuntime.stop()
    ));

    // 19. Onboarding Runtime
    this.adapters.set("onboarding-runtime", new LegacyRuntimeAdapter(
      "onboarding-runtime",
      "Tenant Onboarding Daemon",
      "2.0.0",
      "Tenant Onboarding Module",
      () => OnboardingRuntime.start(),
      () => OnboardingRuntime.stop()
    ));

    // 20. Identity Runtime
    this.adapters.set("identity-runtime", new LegacyRuntimeAdapter(
      "identity-runtime",
      "Identity Federation Daemon",
      "2.0.0",
      "Identity Module",
      () => IdentityRuntime.start(),
      () => IdentityRuntime.stop()
    ));

    // 21. Enterprise Operations Runtime
    this.adapters.set("operations-runtime", new LegacyRuntimeAdapter(
      "operations-runtime",
      "Production Operations Center Engine",
      "2.0.0",
      "Operations Center Module",
      () => EnterpriseOperationsRuntime.start(),
      () => EnterpriseOperationsRuntime.stop()
    ));

    // 22. Certification Runtime
    this.adapters.set("certification-runtime", new LegacyRuntimeAdapter(
      "certification-runtime",
      "Production Certification Platform Daemon",
      "2.0.0",
      "Production Certification Module",
      () => CertificationRuntime.start(),
      () => CertificationRuntime.stop()
    ));

    // 23. Release Runtime
    this.adapters.set("release-runtime", new LegacyRuntimeAdapter(
      "release-runtime",
      "Production Release Platform Daemon",
      "2.0.0",
      "Release Module",
      () => ReleaseRuntime.start(),
      () => ReleaseRuntime.stop()
    ));
  }

  public getRuntime(id: string): IRuntime | undefined {
    return this.adapters.get(id);
  }

  public listRuntimes(): IRuntime[] {
    return Array.from(this.adapters.values());
  }
}
