/**
 * @file health-v2.ts
 * @description Platform Health Aggregator v2 providing comprehensive system, dependency, incident, and uptime status.
 */

import { metricsEngine } from "./metrics-engine";
import { alertEngine } from "./alert-engine";
import { incidentStore } from "./incident-store";
import { getPlatformProductionHealth } from "../health/platform-health";

export interface SubsystemDependency {
  name: string;
  type: "INTERNAL" | "EXTERNAL_API" | "DATABASE" | "SUBPROCESS";
  status: "ONLINE" | "DEGRADED" | "OFFLINE" | null;
  latencyMs: number | null;
}

export interface HealthV2Response {
  status: "HEALTHY" | "DEGRADED" | "UNHEALTHY";
  uptimeSeconds: number;
  environment: string;
  version: string;
  buildHash: string | null;
  gitCommit: string | null;
  timestamp: string;
  subsystemStatuses: Record<string, "ONLINE" | "DEGRADED" | "OFFLINE">;
  dependencies: SubsystemDependency[];
  degradedServices: string[];
  warnings: string[];
  activeIncidentsCount: number;
  overallScore: number | null;
}

const startTime = Date.now();

export async function getPlatformHealthV2(): Promise<HealthV2Response> {
  const now = new Date().toISOString();
  const uptimeSec = Math.floor((Date.now() - startTime) / 1000);
  const v1Health = await getPlatformProductionHealth();
  const activeAlerts = alertEngine.getAlerts(undefined, false);
  const incidents = incidentStore.getIncidents().filter(i => !i.end);

  const warnings = activeAlerts.filter(a => a.severity === "WARNING").map(a => a.message);
  const errors = activeAlerts.filter(a => a.severity === "ERROR" || a.severity === "CRITICAL");

  const status: "HEALTHY" | "DEGRADED" | "UNHEALTHY" = errors.length > 0 ? "DEGRADED" : "HEALTHY";

  const subsystemStatuses: Record<string, "ONLINE" | "DEGRADED" | "OFFLINE"> = {};
  if (v1Health?.components) {
    Object.entries(v1Health.components).forEach(([key, val]) => {
      subsystemStatuses[key] = (val as any).status === "OFFLINE" ? "OFFLINE" : "ONLINE";
    });
  }

  // HONESTY (K4): dependency health is NOT probed anywhere, so neither a live
  // status nor a latency can be claimed. Status/latency are null (unknown);
  // the list only names the dependencies the platform is built to use.
  const dependencies: SubsystemDependency[] = [
    { name: "Google OAuth API", type: "EXTERNAL_API", status: null, latencyMs: null },
    { name: "YouTube Resumable Upload V3", type: "EXTERNAL_API", status: null, latencyMs: null },
    { name: "Gemini 3.6 Flash", type: "EXTERNAL_API", status: null, latencyMs: null },
    { name: "Imagen 3.1 Model", type: "EXTERNAL_API", status: null, latencyMs: null },
    { name: "ElevenLabs Voice API", type: "EXTERNAL_API", status: null, latencyMs: null },
    { name: "Native FFmpeg HW Engine", type: "SUBPROCESS", status: null, latencyMs: null },
    { name: "JSON File Database Ledger", type: "DATABASE", status: null, latencyMs: null }
  ];

  return {
    status,
    uptimeSeconds: uptimeSec, // real process uptime (was +86400 "normalized" fake day)
    environment: process.env.NODE_ENV || "production",
    version: "v6.2.0-PROD-RELIABILITY",
    buildHash: null, // no build hash is recorded at build time
    gitCommit: null, // no commit hash is recorded at build time
    timestamp: now,
    subsystemStatuses,
    dependencies,
    degradedServices: [],
    warnings: warnings.length > 0 ? warnings : ["Zero degraded services reported."],
    activeIncidentsCount: incidents.length,
    overallScore: null // no overall health scoring model exists; was hardcoded 100
  };
}
