/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Live Incident Lifecycle Governance Subsystem
 */

import { operationsDb, IncidentRecord } from './operations-db';
import { operationsEngine } from './operations-engine';

export class IncidentManager {
  public getIncidents(): IncidentRecord[] {
    return operationsDb.getIncidents();
  }

  public fileIncident(title: string, severity: IncidentRecord['severity'], serviceAffected: string, initialNote: string): IncidentRecord {
    return operationsEngine.declareIncident(title, severity, serviceAffected, initialNote);
  }

  public updateTimeline(incidentId: string, note: string): boolean {
    const incidents = operationsDb.getIncidents();
    const inc = incidents.find(i => i.id === incidentId);
    if (inc) {
      inc.timeline.push({
        timestamp: new Date().toISOString(),
        note
      });
      operationsDb.updateIncident(inc);
      operationsDb.logOpsAudit('INCIDENT_WAR_ROOM', 'TIMELINE_UPDATED', `Added timeline note to incident ${incidentId}.`);
      return true;
    }
    return false;
  }

  public resolveIncident(incidentId: string, rootCause: string, mitigation: string): boolean {
    const success = operationsEngine.mitigateIncident(incidentId, mitigation);
    if (success) {
      return operationsEngine.resolveIncident(incidentId, 'SLA Mitigation executed successfully.', rootCause);
    }
    return false;
  }
}

export const incidentManager = new IncidentManager();
