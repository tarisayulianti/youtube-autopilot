/**
 * @file operations-manager.ts
 * @description Enterprise Operations Manager for EAOS v2.
 * Oversees company daily execution, operational workflows, KPI stability, and operational incident lifecycles.
 *
 * @architecture Enterprise Business Operating Layer
 * @cohesion High - Focused on operational execution, incidents management, SLA resolution, and operational telemetry.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type IncidentSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface OperationalIncident {
  id: string;
  title: string;
  severity: IncidentSeverity;
  affectedSubsystem: string;
  resolved: boolean;
  createdAt: Date;
  resolvedAt?: Date;
}

export class OperationsManager {
  private static instance: OperationsManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private incidents: Map<string, OperationalIncident> = new Map();

  private constructor() {
    this.seedDefaultIncidents();
  }

  public static getInstance(): OperationsManager {
    if (!OperationsManager.instance) {
      OperationsManager.instance = new OperationsManager();
    }
    return OperationsManager.instance;
  }

  private seedDefaultIncidents(): void {
    // Zero active default incidents to reflect high reliability
  }

  /**
   * Logs an operational incident across business execution layers.
   */
  public async logIncident(title: string, affectedSubsystem: string, severity: IncidentSeverity): Promise<OperationalIncident> {
    const incident: OperationalIncident = {
      id: `inc-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      title,
      severity,
      affectedSubsystem,
      resolved: false,
      createdAt: new Date()
    };

    this.incidents.set(incident.id, incident);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'operations.incident.created',
        source: 'operations-manager',
        payload: { incidentId: incident.id, title: incident.title, severity: incident.severity, affectedSubsystem }
      })
    );

    return incident;
  }

  /**
   * Resolves an active operational incident.
   */
  public async resolveIncident(incidentId: string): Promise<boolean> {
    const inc = this.incidents.get(incidentId);
    if (!inc) return false;

    inc.resolved = true;
    inc.resolvedAt = new Date();
    this.incidents.set(incidentId, inc);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'operations.incident.resolved',
        source: 'operations-manager',
        payload: { incidentId, title: inc.title, affectedSubsystem: inc.affectedSubsystem }
      })
    );

    return true;
  }

  public getIncident(id: string): OperationalIncident | null {
    return this.incidents.get(id) || null;
  }

  public listIncidents(): OperationalIncident[] {
    return Array.from(this.incidents.values());
  }

  public getActiveIncidentCount(): number {
    return Array.from(this.incidents.values()).filter(i => !i.resolved).length;
  }
}
