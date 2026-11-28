/**
 * @file incident-engine.ts
 * @description Incident Lifecycle Engine tracking incidents from open through mitigation, resolution, & postmortem.
 */

import { operationsDb, IncidentRecord } from "./operations-db";

class IncidentEngine {
  private static instance: IncidentEngine;

  private constructor() {}

  public static getInstance(): IncidentEngine {
    if (!IncidentEngine.instance) {
      IncidentEngine.instance = new IncidentEngine();
    }
    return IncidentEngine.instance;
  }

  public createIncident(
    title: string,
    severity: IncidentRecord["severity"],
    affectedSubsystems: string[],
    rootCause: string
  ): IncidentRecord {
    const now = new Date().toISOString();
    const id = `inc-ops-${Date.now().toString().slice(-4)}`;

    const newIncident: IncidentRecord = {
      id,
      title,
      severity,
      status: "OPEN",
      affectedSubsystems,
      rootCause,
      repairAction: "Autonomously assessing mitigation path...",
      impactSummary: "Monitored automatically by Autonomous Repair Engine.",
      owner: "AUTONOMOUS_OPERATIONS_PLATFORM",
      startTime: now,
      timeline: [
        { timestamp: now, note: "Incident detected and logged by Health Supervisor." }
      ]
    };

    operationsDb.incidents.unshift(newIncident);
    operationsDb.logConsoleEvent("INCIDENT_OPENED", `[${severity}] ${title} (ID: ${id})`);

    return newIncident;
  }

  public resolveIncident(id: string, repairAction: string): IncidentRecord | null {
    const incident = operationsDb.incidents.find(i => i.id === id);
    if (!incident) return null;

    const now = new Date();
    const start = new Date(incident.startTime);
    const durationMinutes = Math.max(0.1, Math.round(((now.getTime() - start.getTime()) / 60000) * 10) / 10);

    incident.status = "RESOLVED";
    incident.resolvedTime = now.toISOString();
    incident.durationMinutes = durationMinutes;
    incident.repairAction = repairAction;
    incident.timeline.push({
      timestamp: now.toISOString(),
      note: `Autonomously resolved in ${durationMinutes} minutes: ${repairAction}`
    });

    operationsDb.logConsoleEvent("INCIDENT_RESOLVED", `Resolved ${incident.id} in ${durationMinutes}m.`);

    return incident;
  }

  public getIncidents(): IncidentRecord[] {
    return operationsDb.incidents;
  }
}

export const incidentEngine = IncidentEngine.getInstance();
