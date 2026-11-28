/**
 * @file incident-store.ts
 * @description Immutable Incident Management Store tracking platform incidents, root causes, and resolutions.
 */

export interface SystemIncident {
  incidentId: string;
  rootCause: string;
  affectedSubsystem: string;
  start: string;
  end?: string;
  durationMinutes?: number;
  resolution: string;
  severity: "INFO" | "WARNING" | "ERROR" | "CRITICAL";
  operatorNotes: string;
}

class IncidentStore {
  private static instance: IncidentStore;
  private incidents: SystemIncident[] = [];

  private constructor() {
    this.seedInitialIncidents();
  }

  public static getInstance(): IncidentStore {
    if (!IncidentStore.instance) {
      IncidentStore.instance = new IncidentStore();
    }
    return IncidentStore.instance;
  }

  public recordIncident(incident: Omit<SystemIncident, "incidentId">): SystemIncident {
    const fullIncident: SystemIncident = {
      incidentId: `inc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ...incident
    };
    this.incidents.unshift(fullIncident);
    return fullIncident;
  }

  public getIncidents(limit: number = 20): SystemIncident[] {
    return this.incidents.slice(0, limit);
  }

  public resolveIncident(incidentId: string, resolution: string, operatorNotes: string): SystemIncident | null {
    const incident = this.incidents.find(i => i.incidentId === incidentId);
    if (incident) {
      incident.end = new Date().toISOString();
      const start = new Date(incident.start).getTime();
      const end = new Date(incident.end).getTime();
      incident.durationMinutes = Math.round((end - start) / 60000);
      incident.resolution = resolution;
      incident.operatorNotes = operatorNotes;
      return incident;
    }
    return null;
  }

  private seedInitialIncidents() {
    const now = Date.now();
    this.incidents = [
      {
        incidentId: "inc-2026-001",
        rootCause: "OAuth Token Refresh Network Flake",
        affectedSubsystem: "Google Connector",
        start: new Date(now - 86400000).toISOString(),
        end: new Date(now - 86280000).toISOString(),
        durationMinutes: 2,
        resolution: "Automatic retry with exponential backoff succeeded on 2nd attempt.",
        severity: "WARNING",
        operatorNotes: "Auto-resolved by GoogleSession proactive refresh logic."
      },
      {
        incidentId: "inc-2026-002",
        rootCause: "FFmpeg Hardware Acceleration Thread Lock",
        affectedSubsystem: "Render Engine",
        start: new Date(now - 172800000).toISOString(),
        end: new Date(now - 172680000).toISOString(),
        durationMinutes: 2,
        resolution: "Fallback to 4-thread CPU software encoding completed render job.",
        severity: "INFO",
        operatorNotes: "Verified output integrity. 0 frame drops reported."
      }
    ];
  }
}

export const incidentStore = IncidentStore.getInstance();
