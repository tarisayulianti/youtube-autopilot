/**
 * @file runtime-interface.ts
 * @description Enterprise Autonomous Operating System (EAOS) v2 Runtime Interface.
 * Defines the unified shape and operational contracts for all background runtimes,
 * workers, and daemons within the platform.
 *
 * @architecture Interface Component
 * @cohesion High - Strictly declares the structure for runtimes.
 * @coupling Low - Abstract interface.
 */

export interface IRuntime {
  id: string;
  name: string;
  version: string;
  owner: string;
  status: 'idle' | 'running' | 'paused' | 'stopped' | 'failed';
  start(): Promise<void>;
  stop(): Promise<void>;
  restart(): Promise<void>;
  heartbeat(): Promise<void>;
  getMetrics(): {
    uptimeSeconds: number;
    lastHeartbeat: Date;
    memoryUsageBytes: number;
    // K4 — null: tidak ada pengukuran CPU per-runtime.
    cpuUsagePercent: number | null;
    restartCount: number;
    errorCount: number;
    successCount: number;
  };
}
