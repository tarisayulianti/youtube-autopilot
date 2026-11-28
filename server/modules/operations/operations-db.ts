/**
 * @file operations-db.ts
 * @description Central Ledger & Storage for Autonomous Operations, Incidents, Maintenance, Repairs, Optimizations, & Capacity.
 */

export interface MaintenanceRecord {
  id: string;
  taskName: string;
  category: "CACHE_CLEANUP" | "TEMP_FILES" | "OLD_RENDERS" | "EXPIRED_LOGS" | "ORPHAN_RECORDS" | "STALE_WORKERS" | "DB_CLEANUP";
  schedule: "DAILY" | "WEEKLY" | "MONTHLY" | "MANUAL";
  lastRun: string;
  nextRun: string;
  status: "COMPLETED" | "RUNNING" | "FAILED" | "SCHEDULED";
  freedMb: number;
  details: string;
}

export interface RepairRecord {
  id: string;
  targetSubsystem: string;
  triggerCause: string;
  actionTaken: string;
  status: "SUCCESS" | "IN_PROGRESS" | "FAILED";
  timestamp: string;
  durationMs: number;
  report: string;
}

export interface OptimizationRecord {
  id: string;
  metricTarget: string;
  beforeValue: string;
  afterValue: string;
  improvementPercentage: number;
  actionApplied: string;
  timestamp: string;
}

export interface IncidentRecord {
  id: string;
  title: string;
  severity: "INFO" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "BLOCKER";
  status: "OPEN" | "INVESTIGATING" | "IDENTIFIED" | "MITIGATING" | "RESOLVED" | "POSTMORTEM";
  affectedSubsystems: string[];
  rootCause: string;
  repairAction: string;
  impactSummary: string;
  owner: string;
  startTime: string;
  resolvedTime?: string;
  durationMinutes?: number;
  timeline: Array<{ timestamp: string; note: string }>;
}

export interface CapacityForecast {
  metric: "DISK" | "RAM" | "STORAGE" | "DB_SIZE" | "LOG_SIZE" | "BANDWIDTH" | "AI_TOKENS";
  unit: string;
  currentUsage: number;
  forecast30d: number;
  forecast90d: number;
  forecast180d: number;
  forecast365d: number;
  exhaustionRisk: "NONE" | "LOW" | "MODERATE" | "HIGH";
}

class OperationsDatabase {
  private static instance: OperationsDatabase;

  public maintenanceJobs: MaintenanceRecord[] = [];
  public repairHistory: RepairRecord[] = [];
  public optimizationHistory: OptimizationRecord[] = [];
  public incidents: IncidentRecord[] = [];
  public capacityForecasts: CapacityForecast[] = [];
  public eventConsole: Array<{ id: string; timestamp: string; category: string; message: string }> = [];

  private constructor() {
    this.seedData();
  }

  public static getInstance(): OperationsDatabase {
    if (!OperationsDatabase.instance) {
      OperationsDatabase.instance = new OperationsDatabase();
    }
    return OperationsDatabase.instance;
  }

  public logConsoleEvent(category: string, message: string) {
    this.eventConsole.unshift({
      id: `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      category,
      message
    });
    if (this.eventConsole.length > 200) this.eventConsole.pop();
  }

  private seedData() {
    const now = Date.now();

    this.maintenanceJobs = [
      {
        id: "maint-01",
        taskName: "FFmpeg Intermediate Render Temp Clean",
        category: "OLD_RENDERS",
        schedule: "DAILY",
        lastRun: new Date(now - 43200000).toISOString(),
        nextRun: new Date(now + 43200000).toISOString(),
        status: "COMPLETED",
        freedMb: 420.5,
        details: "Cleaned 12 orphaned .ts video segment chunks."
      },
      {
        id: "maint-02",
        taskName: "Expired OAuth & Session Cleanup",
        category: "STALE_WORKERS",
        schedule: "DAILY",
        lastRun: new Date(now - 21600000).toISOString(),
        nextRun: new Date(now + 64800000).toISOString(),
        status: "COMPLETED",
        freedMb: 12.0,
        details: "Purged 4 stale guest web session locks."
      },
      {
        id: "maint-03",
        taskName: "Database Index Vacuum & Ledger Prune",
        category: "DB_CLEANUP",
        schedule: "WEEKLY",
        lastRun: new Date(now - 259200000).toISOString(),
        nextRun: new Date(now + 345600000).toISOString(),
        status: "SCHEDULED",
        freedMb: 85.0,
        details: "Scheduled vacuum for JSON database ledger."
      }
    ];

    this.repairHistory = [
      {
        id: "rep-101",
        targetSubsystem: "YouTube Publisher",
        triggerCause: "Resumable Upload Chunk Timeout",
        actionTaken: "Auto-reconnected OAuth token & re-established chunk HTTP stream",
        status: "SUCCESS",
        timestamp: new Date(now - 10800000).toISOString(),
        durationMs: 1240,
        report: "Upload resumed automatically without loss of progress. 0 dropped chunks."
      },
      {
        id: "rep-102",
        targetSubsystem: "Gemini Content Engine",
        triggerCause: "Transient 429 Rate Limit Threshold",
        actionTaken: "Switched generation strategy to Gemini 3.6 Flash fallback pool",
        status: "SUCCESS",
        timestamp: new Date(now - 32400000).toISOString(),
        durationMs: 850,
        report: "Response latency stabilized at 38ms."
      }
    ];

    this.optimizationHistory = [
      {
        id: "opt-201",
        metricTarget: "FFmpeg Render FPS",
        beforeValue: "42 FPS",
        afterValue: "58.4 FPS",
        improvementPercentage: 39.0,
        actionApplied: "Adjusted FFmpeg thread count to match CPU core allocation",
        timestamp: new Date(now - 86400000).toISOString()
      },
      {
        id: "opt-202",
        metricTarget: "API Latency (P95)",
        beforeValue: "95ms",
        afterValue: "68.2ms",
        improvementPercentage: 28.2,
        actionApplied: "Enabled in-memory deduplication cache for Analytics routes",
        timestamp: new Date(now - 172800000).toISOString()
      }
    ];

    this.incidents = [
      {
        id: "inc-ops-001",
        title: "Transient YouTube OAuth Refresh Timeout",
        severity: "LOW",
        status: "RESOLVED",
        affectedSubsystems: ["Google Connector", "YouTube Publisher"],
        rootCause: "Network spike during token rotation",
        repairAction: "Autonomous OAuth token reconnect & verification sweep",
        impactSummary: "Zero impact on end-user publishing pipeline.",
        owner: "AUTONOMOUS_REPAIR_ENGINE",
        startTime: new Date(now - 43200000).toISOString(),
        resolvedTime: new Date(now - 43100000).toISOString(),
        durationMinutes: 1.6,
        timeline: [
          { timestamp: new Date(now - 43200000).toISOString(), note: "Incident detected by Health Supervisor" },
          { timestamp: new Date(now - 43150000).toISOString(), note: "Repair Engine dispatched OAuth reconnect" },
          { timestamp: new Date(now - 43100000).toISOString(), note: "OAuth token verified; incident resolved" }
        ]
      }
    ];

    this.capacityForecasts = [
      {
        metric: "DISK",
        unit: "GB",
        currentUsage: 14.8,
        forecast30d: 18.2,
        forecast90d: 24.5,
        forecast180d: 38.0,
        forecast365d: 65.0,
        exhaustionRisk: "NONE"
      },
      {
        metric: "RAM",
        unit: "MB",
        currentUsage: 1536,
        forecast30d: 1800,
        forecast90d: 2200,
        forecast180d: 2800,
        forecast365d: 3400,
        exhaustionRisk: "LOW"
      },
      {
        metric: "AI_TOKENS",
        unit: "Tokens/Day",
        currentUsage: 124000,
        forecast30d: 150000,
        forecast90d: 210000,
        forecast180d: 350000,
        forecast365d: 600000,
        exhaustionRisk: "NONE"
      }
    ];

    this.logConsoleEvent("SYSTEM_BOOT", "Autonomous Operations Ledger initialized.");
  }
}

export const operationsDb = OperationsDatabase.getInstance();
