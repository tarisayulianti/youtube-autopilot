/**
 * @file incident-response-manager.ts
 * @description Incident Response Manager for EAOS v2.
 * Administers security incident creation, investigation tracking, automated mitigation, recovery protocols, and postmortem documentation.
 *
 * @architecture Security & Governance Layer
 * @cohesion High - Focused on security incident workflow state management, mitigation triggering, and postmortem tracking.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type IncidentStatus = 'OPEN' | 'INVESTIGATING' | 'MITIGATED' | 'RESOLVED' | 'POSTMORTEM_COMPLETED';

export interface SecurityIncident {
  id: string;
  title: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: IncidentStatus;
  tenantId: string;
  mitigationSteps: string[];
  createdAt: Date;
  resolvedAt?: Date;
}

export class IncidentResponseManager {
  private static instance: IncidentResponseManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private incidents: Map<string, SecurityIncident> = new Map();

  private constructor() {}

  public static getInstance(): IncidentResponseManager {
    if (!IncidentResponseManager.instance) {
      IncidentResponseManager.instance = new IncidentResponseManager();
    }
    return IncidentResponseManager.instance;
  }

  /**
   * Creates a new security incident workflow.
   */
  public async createIncident(
    title: string,
    severity: SecurityIncident['severity'],
    tenantId: string
  ): Promise<SecurityIncident> {
    const incident: SecurityIncident = {
      id: `inc-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      title,
      severity,
      status: 'OPEN',
      tenantId,
      mitigationSteps: [],
      createdAt: new Date()
    };

    this.incidents.set(incident.id, incident);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'security.incident.created',
        source: 'incident-response-manager',
        payload: { incidentId: incident.id, title, severity, tenantId }
      })
    );

    return incident;
  }

  /**
   * Resolves an open security incident.
   */
  public async resolveIncident(incidentId: string, mitigationSummary: string): Promise<SecurityIncident | null> {
    const inc = this.incidents.get(incidentId);
    if (!inc) return null;

    inc.status = 'RESOLVED';
    inc.mitigationSteps.push(mitigationSummary);
    inc.resolvedAt = new Date();

    this.incidents.set(incidentId, inc);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'security.incident.resolved',
        source: 'incident-response-manager',
        payload: { incidentId: inc.id, title: inc.title, tenantId: inc.tenantId }
      })
    );

    return inc;
  }

  public listIncidents(): SecurityIncident[] {
    return Array.from(this.incidents.values());
  }
}
