/**
 * @file operations-health.ts
 * @description Operations Health Aggregator endpoint helper for GET /api/operations/health.
 */

import { healthSupervisor } from "./health-supervisor";
import { maintenanceEngine } from "./maintenance-engine";
import { repairEngine } from "./repair-engine";
import { optimizationEngine } from "./optimization-engine";
import { incidentEngine } from "./incident-engine";
import { capacityEngine } from "./capacity-engine";

export async function getOperationsHealthSummary() {
  const supervisor = await healthSupervisor.superviseAllSubsystems();
  const maintenance = maintenanceEngine.getMaintenanceJobs();
  const repairs = repairEngine.getRepairHistory();
  const optimizations = optimizationEngine.getOptimizationHistory();
  const incidents = incidentEngine.getIncidents();
  const capacity = capacityEngine.getCapacityForecasts();

  return {
    timestamp: new Date().toISOString(),
    overallHealthStatus: supervisor.overallStatus,
    globalOperationsScore: supervisor.globalScore,
    supervisorStatus: {
      totalMonitored: supervisor.totalSubsystems,
      healthy: supervisor.healthyCount,
      degraded: supervisor.degradedCount,
      failed: supervisor.failedCount
    },
    maintenanceStatus: {
      totalJobs: maintenance.length,
      lastCompleted: maintenance[0]?.lastRun || null,
      totalFreedMb: maintenance.reduce((acc, m) => acc + (m.freedMb ?? 0), 0)
    },
    repairStatus: {
      totalRepairs: repairs.length,
      lastRepair: repairs[0] || null,
      // HONESTY (Worker 8): success rate dihitung dari riwayat nyata; dulu hardcode 100.
      // Tanpa riwayat repair, nilainya null ("Belum terukur").
      successRatePercentage: repairs.length === 0
        ? null
        : Math.round((repairs.filter(r => r.status === "SUCCESS").length / repairs.length) * 100)
    },
    optimizationStatus: {
      totalOptimizations: optimizations.length,
      lastOptimization: optimizations[0] || null
    },
    incidentStatus: {
      totalIncidents: incidents.length,
      openIncidents: incidents.filter(i => i.status === "OPEN" || i.status === "INVESTIGATING").length,
      lastIncident: incidents[0] || null
    },
    capacityStatus: {
      metricsTracked: capacity.length,
      // HONESTY (Worker 7): tanpa forecast terukur, level risiko tidak bisa dinilai.
      riskLevel: null
    },
    automationEngine: {
      // HONESTY (Worker 8): tidak ada bukti pengukuran bahwa automation engine
      // berjalan (dulu hardcode "ACTIVE" / "ZERO_TOUCH_CONTINUOUS").
      status: null,
      mode: null
    }
  };
}
