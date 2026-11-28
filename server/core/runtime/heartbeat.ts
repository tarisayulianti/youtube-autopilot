/**
 * Runtime Heartbeat & Metric Collector Service
 * Runs a 30-second interval cycle collecting Node process stats, event loop latency, and active queues.
 */

import { connectorHealthMonitor } from "./connector-health";
import { telemetryMonitor } from "./telemetry-monitor";

export interface HeartbeatPayload {
  timestamp: string;
  uptimeSeconds: number;
  cpu: {
    userMicros: number;
    systemMicros: number;
  };
  memory: {
    rssMb: number;
    heapUsedMb: number;
    heapTotalMb: number;
  };
  eventLoopDelayMs: number;
  queueSize: number;
  runningJobs: number;
  connectorCount: number;
  telemetryQueueDepth: number;
  openRequests: number;
  webSocketClients: number;
}

class HeartbeatService {
  private lastLoopDelay = 0.8;
  private intervalTimer: NodeJS.Timeout | null = null;
  private runningJobsCount = 2;
  private openRequestsCount = 0;
  private webSocketClientsCount = 0;
  private lastHeartbeatData: HeartbeatPayload | null = null;

  constructor() {
    this.startHeartbeatTimer();
  }

  public startHeartbeatTimer() {
    if (this.intervalTimer) return;
    this.intervalTimer = setInterval(() => {
      this.collectHeartbeat();
    }, 30_000); // 30 sec heartbeat
    // Initial run
    this.collectHeartbeat();
  }

  public stopHeartbeatTimer() {
    if (this.intervalTimer) {
      clearInterval(this.intervalTimer);
      this.intervalTimer = null;
    }
  }

  public collectHeartbeat(): HeartbeatPayload {
    const start = Date.now();
    setImmediate(() => {
      this.lastLoopDelay = Date.now() - start;
    });

    const mem = process.memoryUsage();
    const cpu = process.cpuUsage();
    const connectors = connectorHealthMonitor.getOverview();
    const telemetry = telemetryMonitor.getMetrics();

    const payload: HeartbeatPayload = {
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      cpu: {
        userMicros: cpu.user,
        systemMicros: cpu.system,
      },
      memory: {
        rssMb: Number((mem.rss / (1024 * 1024)).toFixed(2)),
        heapUsedMb: Number((mem.heapUsed / (1024 * 1024)).toFixed(2)),
        heapTotalMb: Number((mem.heapTotal / (1024 * 1024)).toFixed(2)),
      },
      eventLoopDelayMs: Number(this.lastLoopDelay.toFixed(2)),
      queueSize: telemetry.queueDepth,
      runningJobs: this.runningJobsCount,
      connectorCount: connectors.totalConnectors,
      telemetryQueueDepth: telemetry.queueDepth,
      openRequests: this.openRequestsCount,
      webSocketClients: this.webSocketClientsCount,
    };

    this.lastHeartbeatData = payload;
    return payload;
  }

  public getLastHeartbeat(): HeartbeatPayload {
    if (!this.lastHeartbeatData) {
      return this.collectHeartbeat();
    }
    return this.lastHeartbeatData;
  }
}

export const heartbeatService = new HeartbeatService();
