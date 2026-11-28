/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Master Operations Engine
 */

import { operationsDb, SystemService, IncidentRecord, MaintenanceRecord, DeploymentRecord } from './operations-db';

export class OperationsEngine {
  public triggerServiceMetricsRefresh(): SystemService[] {
    // Dynamically simulate minor real-world variations for live metrics feel
    const services = operationsDb.getServices();
    services.forEach(s => {
      const deltaLatency = Math.floor((Math.random() - 0.5) * 4);
      s.latency = Math.max(5, s.latency + deltaLatency);
      
      const deltaError = (Math.random() - 0.5) * 0.02;
      s.errorRate = Math.max(0.0, parseFloat((s.errorRate + deltaError).toFixed(4)));

      operationsDb.updateService(s);
    });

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
