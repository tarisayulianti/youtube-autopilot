/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Master Operations Engine
 */

import { operationsDb, SystemService, IncidentRecord, MaintenanceRecord, DeploymentRecord } from './operations-db';

export class OperationsEngine {
  public triggerServiceMetricsRefresh(): SystemService[] {
    // HONESTY: tidak ada probe live per-service (tidak ada health-check /
    // pengukuran latensi & error-rate per layanan). DULU: latency dan
    // errorRate tiap service digoyang dengan Math.random tiap refresh
    // ("live metrics feel") — angka karangan yang seolah-olah terukur.
    // Sekarang: kembalikan state tersimpan apa adanya, tanpa digoyang.
    // CATATAN (Worker 4b): nilai latency/errorRate tersimpan kini null
    // (seed karangan di operations-db.ts sudah dikosongkan); jangan
    // tampilkan sebagai pengukuran live.
    return operationsDb.getServices();
  }

  public declareIncident(
    title: string,
    severity: IncidentRecord['severity'],
    serviceAffected: string,
    initialNote: string
  ): IncidentRecord {
    const inc: IncidentRecord = {
      id: `inc-${Date.now().toString(36)}`,
      title,
      severity,
      status: 'OPEN',
      serviceAffected,
      createdAt: new Date().toISOString(),
      timeline: [
        { timestamp: new Date().toISOString(), note: `Incident declared. ${initialNote}` }
      ]
    };

    operationsDb.addIncident(inc);
    operationsDb.logOpsAudit('SYSTEM_MONITOR', 'INCIDENT_DECLARED', `Declared ${severity} Incident ${inc.id} on ${serviceAffected}.`);

    // Flag service status as DEGRADED or UNHEALTHY depending on severity
    const services = operationsDb.getServices();
    const s = services.find(x => x.name === serviceAffected);
    if (s) {
      s.status = severity === 'P1' ? 'UNHEALTHY' : 'DEGRADED';
      operationsDb.updateService(s);
    }

    return inc;
  }

  public mitigateIncident(id: string, note: string): boolean {
    const incidents = operationsDb.getIncidents();
    const inc = incidents.find(i => i.id === id);
    if (inc) {
      inc.status = 'MITIGATED';
      inc.timeline.push({ timestamp: new Date().toISOString(), note: `Incident Mitigated: ${note}` });
      inc.mitigation = note;
      operationsDb.updateIncident(inc);

      // Restore service back to HEALTHY/DEGRADED
      const services = operationsDb.getServices();
      const s = services.find(x => x.name === inc.serviceAffected);
      if (s) {
        s.status = 'HEALTHY';
        operationsDb.updateService(s);
      }
      return true;
    }
    return false;
  }

  public resolveIncident(id: string, postmortem: string, rootCause: string): boolean {
    const incidents = operationsDb.getIncidents();
    const inc = incidents.find(i => i.id === id);
    if (inc) {
      inc.status = 'RESOLVED';
      inc.resolvedAt = new Date().toISOString();
      inc.timeline.push({ timestamp: new Date().toISOString(), note: `Incident Resolved. Root Cause: ${rootCause}` });
      inc.rootCause = rootCause;
      operationsDb.updateIncident(inc);
      return true;
    }
    return false;
  }

  public scheduleMaintenance(
    title: string,
    type: MaintenanceRecord['type'],
    targetRegion: string,
    startTime: string,
    endTime: string,
    approvedBy: string
  ): MaintenanceRecord {
    const maint: MaintenanceRecord = {
      id: `maint-${Date.now().toString(36)}`,
      title,
      type,
      status: 'PENDING',
      targetRegion,
      startTime,
      endTime,
      approvedBy
    };

    operationsDb.addMaintenance(maint);
    operationsDb.logOpsAudit('CHANGE_MANAGER', 'MAINTENANCE_SCHEDULED', `Scheduled ${type} maintenance: ${title} in ${targetRegion}`);
    return maint;
  }
}

export const operationsEngine = new OperationsEngine();
