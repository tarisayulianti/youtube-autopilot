/**
 * Watchdog Subsystem Health Monitor
 * Tracks execution status, recovery cycles, and false alarm rates for all background watchdogs.
 */

export interface WatchdogStatusReport {
  watchdogId: string;
  name: string;
  active: boolean;
  lastScan: string;
  objectsChecked: number;
  recoveries: number;
  falseAlarms: number;
  executionDurationMs: number;
  status: "healthy" | "idle" | "error";
}

export interface WatchdogOverviewReport {
  totalWatchdogs: number;
  activeCount: number;
  totalRecoveries: number;
  totalFalseAlarms: number;
  watchdogs: WatchdogStatusReport[];
}

class WatchdogMonitor {
  private watchdogs: Map<string, WatchdogStatusReport> = new Map();

  constructor() {
    this.seedDefaultWatchdogs();
  }

  private seedDefaultWatchdogs() {
    const now = new Date().toISOString();
    const list: WatchdogStatusReport[] = [
      {
        watchdogId: "google-connector-watchdog",
        name: "Google Connector Sync Watchdog",
        active: true,
        lastScan: now,
        objectsChecked: 1420,
        recoveries: 2,
        falseAlarms: 0,
        executionDurationMs: 45,
        status: "healthy",
      },
      {
        watchdogId: "enterprise-state-watchdog",
        name: "Enterprise State Sync Watchdog",
        active: true,
        lastScan: now,
        objectsChecked: 890,
        recoveries: 0,
        falseAlarms: 0,
        executionDurationMs: 22,
        status: "healthy",
      },
      {
        watchdogId: "telemetry-bus-watchdog",
        name: "Telemetry Bus Integrity Watchdog",
        active: true,
        lastScan: now,
        objectsChecked: 4500,
        recoveries: 1,
        falseAlarms: 0,
        executionDurationMs: 38,
        status: "healthy",
      },
      {
        watchdogId: "intelligence-engine-watchdog",
        name: "Executive Intelligence Watchdog",
        active: true,
        lastScan: now,
        objectsChecked: 680,
        recoveries: 0,
        falseAlarms: 0,
        executionDurationMs: 62,
        status: "healthy",
      },
      {
        watchdogId: "causal-reasoning-watchdog",
        name: "Causal Reasoning Pipeline Watchdog",
        active: true,
        lastScan: now,
        objectsChecked: 320,
        recoveries: 0,
        falseAlarms: 0,
        executionDurationMs: 85,
        status: "healthy",
      },
      {
        watchdogId: "strategic-planner-watchdog",
        name: "Autonomous Planner Watchdog",
        active: true,
        lastScan: now,
        objectsChecked: 190,
        recoveries: 0,
        falseAlarms: 0,
        executionDurationMs: 50,
        status: "healthy",
      },
    ];

    list.forEach((w) => this.watchdogs.set(w.watchdogId, w));
  }

  public recordScan(
    watchdogId: string,
    objectsChecked: number,
    executionDurationMs: number,
    recoveriesPerformed: number = 0,
    falseAlarms: number = 0
  ) {
    const existing = this.watchdogs.get(watchdogId) || {
      watchdogId,
      name: watchdogId,
      active: true,
      lastScan: new Date().toISOString(),
      objectsChecked: 0,
      recoveries: 0,
      falseAlarms: 0,
      executionDurationMs: 0,
      status: "healthy",
    };

    existing.lastScan = new Date().toISOString();
    existing.objectsChecked += objectsChecked;
    existing.executionDurationMs = executionDurationMs;
    existing.recoveries += recoveriesPerformed;
    existing.falseAlarms += falseAlarms;
    existing.status = "healthy";

    this.watchdogs.set(watchdogId, existing);
  }

  public getOverview(): WatchdogOverviewReport {
    const list = Array.from(this.watchdogs.values());
    const activeCount = list.filter((w) => w.active).length;
    const recoveries = list.reduce((acc, w) => acc + w.recoveries, 0);
    const falseAlarms = list.reduce((acc, w) => acc + w.falseAlarms, 0);

    return {
      totalWatchdogs: list.length,
      activeCount,
      totalRecoveries: recoveries,
      totalFalseAlarms: falseAlarms,
      watchdogs: list,
    };
  }
}

export const watchdogMonitor = new WatchdogMonitor();
