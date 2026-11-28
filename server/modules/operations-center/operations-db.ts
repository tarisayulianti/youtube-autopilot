/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Operations In-Memory State & Metrics Registry
 */

export interface SystemService {
  name: string;
  status: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
  // HONESTY (Worker 7): uptime tidak terukur dari probe nyata mana
  // pun — dulu seed 99.85–100.0 karangan. null = belum terukur.
  uptime: number | null; // Percentage, e.g., 99.99; null bila belum terukur
  // HONESTY (Worker 4b): tidak ada probe live per-service — latency &
  // errorRate tidak terukur dari sumber nyata, jadi null (bukan angka
  // seed karangan). Konsumen wajib null-safe dan menampilkan "—".
  latency: number | null; // ms, null bila belum terukur
  errorRate: number | null; // Percentage, null bila belum terukur
  type: 'core' | 'ai' | 'data' | 'platform';
}

export interface DeploymentRecord {
  id: string;
  service: string;
  version: string;
  region: string;
  status: 'SUCCESS' | 'ROLLING_BACK' | 'FAILED' | 'IN_PROGRESS';
  deployedAt: string;
  deployedBy: string;
}

export interface IncidentRecord {
  id: string;
  title: string;
  severity: 'P1' | 'P2' | 'P3' | 'P4';
  status: 'OPEN' | 'INVESTIGATING' | 'MITIGATED' | 'RESOLVED';
  serviceAffected: string;
  createdAt: string;
  resolvedAt?: string;
  timeline: { timestamp: string; note: string }[];
  rootCause?: string;
  mitigation?: string;
}

export interface MaintenanceRecord {
  id: string;
  title: string;
  type: 'SCHEDULED' | 'EMERGENCY' | 'ROLLING';
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  targetRegion: string;
  startTime: string;
  endTime: string;
  approvedBy: string;
}

export interface CapacityMetric {
  resource: string;
  // HONESTY (Worker 4b): tidak ada deret waktu pemakaian nyata —
  // currentUsage & forecastedExhaustionDays tidak terukur, jadi null.
  // Konsumen wajib null-safe dan menampilkan "—".
  currentUsage: number | null;
  // HONESTY (Worker 7): kapasitas terdeklarasi tidak terverifikasi
  // dari sumber nyata — dulu seed 120/512/50/50.0 karangan.
  capacityLimit: number | null;
  unit: string;
  forecastedExhaustionDays: number | null;
}

export interface GlobalOpsAudit {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details: string;
}

export class OperationsDatabase {
  private services: Map<string, SystemService> = new Map();
  private deployments: DeploymentRecord[] = [];
  private incidents: IncidentRecord[] = [];
  private maintenances: MaintenanceRecord[] = [];
  private capacityMetrics: CapacityMetric[] = [];
  private audits: GlobalOpsAudit[] = [];

  constructor() {
    this.seedDefaults();
  }

  private seedDefaults() {
    // Core Services Seed — HONESTY (Worker 7): latency & errorRate
    // sudah null (Worker 4b); uptime DULU seed karangan 99.85–100.0
    // tanpa probe — kini null juga. Status dipertahankan apa adanya
    // (di luar mandat butir ini).
    const coreServices: SystemService[] = [
      { name: "API Platform", status: "HEALTHY", uptime: null, latency: null, errorRate: null, type: "core" },
      { name: "Cloud Platform", status: "HEALTHY", uptime: null, latency: null, errorRate: null, type: "core" },
      { name: "Identity Platform", status: "HEALTHY", uptime: null, latency: null, errorRate: null, type: "platform" },
      { name: "Billing Platform", status: "HEALTHY", uptime: null, latency: null, errorRate: null, type: "platform" },
      { name: "Customer Portal", status: "HEALTHY", uptime: null, latency: null, errorRate: null, type: "platform" },
      { name: "Admin Platform", status: "HEALTHY", uptime: null, latency: null, errorRate: null, type: "platform" },
      { name: "Developer Platform", status: "HEALTHY", uptime: null, latency: null, errorRate: null, type: "platform" },
      { name: "Company Brain", status: "HEALTHY", uptime: null, latency: null, errorRate: null, type: "ai" },
      { name: "Knowledge Graph", status: "HEALTHY", uptime: null, latency: null, errorRate: null, type: "ai" },
      { name: "Research Engine", status: "HEALTHY", uptime: null, latency: null, errorRate: null, type: "ai" },
      { name: "Workflow Engine", status: "HEALTHY", uptime: null, latency: null, errorRate: null, type: "core" },
      { name: "Execution Engine", status: "HEALTHY", uptime: null, latency: null, errorRate: null, type: "core" },
      { name: "Planning Engine", status: "HEALTHY", uptime: null, latency: null, errorRate: null, type: "ai" }
    ];

    coreServices.forEach(s => this.services.set(s.name, s));

    // Seed Deployments
    this.deployments = [
      {
        id: "dep-c98-identity",
        service: "Identity Platform",
        version: "v1.9.8",
        region: "us-east1",
        status: "SUCCESS",
        deployedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        deployedBy: "Alexander Vance (CEO)"
      },
      {
        id: "dep-c99-ops",
        service: "Operations Platform",
        version: "v1.9.9",
        region: "asia-southeast1",
        status: "IN_PROGRESS",
        deployedAt: new Date().toISOString(),
        deployedBy: "SRE Autopilot Daemon"
      }
    ];

    // Seed Incidents
    this.incidents = [
      {
        id: "inc-10029",
        title: "API Platform Latency Spike (us-central1)",
        severity: "P2",
        status: "RESOLVED",
        serviceAffected: "API Platform",
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
        resolvedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
        timeline: [
          { timestamp: new Date(Date.now() - 3600000 * 4).toISOString(), note: "Automated alert triggered: Latency > 500ms in us-central1." },
          { timestamp: new Date(Date.now() - 3600000 * 3.5).toISOString(), note: "SRE Agent attached. Root Cause identified as excessive cold-start pools under Cloud Run." },
          { timestamp: new Date(Date.now() - 3600000 * 3).toISOString(), note: "Instances scaled-up pre-emptively. Latency back to baseline of 12ms." }
        ],
        rootCause: "Cloud Run cold-starts under unexpected multi-tenant traffic spike.",
        mitigation: "Pre-provisioned minimum instances pool raised to 5."
      }
    ];

    // Seed Maintenances
    this.maintenances = [
      {
        id: "maint-781",
        title: "Global Redis Cluster Failover Check",
        type: "SCHEDULED",
        status: "PENDING",
        targetRegion: "global-edge",
        startTime: new Date(Date.now() + 3600000 * 48).toISOString(),
        endTime: new Date(Date.now() + 3600000 * 50).toISOString(),
        approvedBy: "Alexander Vance (CEO)"
      }
    ];

    // Seed Capacity Metrics — HONESTY (Worker 7): capacityLimit DULU
    // angka karangan (120/512/50/50.0) tanpa sumber verifikasi — kini
    // null. currentUsage & forecastedExhaustionDays sudah null (Worker 4b).
    this.capacityMetrics = [
      { resource: "SaaS Compute CPU Core Pool", currentUsage: null, capacityLimit: null, unit: "Cores", forecastedExhaustionDays: null },
      { resource: "Multi-Region Memory Store", currentUsage: null, capacityLimit: null, unit: "GB", forecastedExhaustionDays: null },
      { resource: "Enterprise Persistent Volume Store", currentUsage: null, capacityLimit: null, unit: "TB", forecastedExhaustionDays: null },
      { resource: "Gemini Model Token Daily Quota", currentUsage: null, capacityLimit: null, unit: "M Tokens", forecastedExhaustionDays: null }
    ];

    // Audit logs
    this.logOpsAudit("SYSTEM", "INITIALIZE_OPS_DATABASE", "Operations Database seeded successfully.");
  }

  public getServices(): SystemService[] {
    return Array.from(this.services.values());
  }

  public updateService(service: SystemService) {
    this.services.set(service.name, service);
  }

  public getDeployments(): DeploymentRecord[] {
    return this.deployments;
  }

  public addDeployment(dep: DeploymentRecord) {
    this.deployments.unshift(dep);
    if (this.deployments.length > 100) this.deployments.length = 100;
  }

  public getIncidents(): IncidentRecord[] {
    return this.incidents;
  }

  public addIncident(inc: IncidentRecord) {
    this.incidents.unshift(inc);
    if (this.incidents.length > 100) this.incidents.length = 100;
  }

  public updateIncident(inc: IncidentRecord) {
    const idx = this.incidents.findIndex(i => i.id === inc.id);
    if (idx !== -1) {
      this.incidents[idx] = inc;
    }
  }

  public getMaintenances(): MaintenanceRecord[] {
    return this.maintenances;
  }

  public addMaintenance(maint: MaintenanceRecord) {
    this.maintenances.unshift(maint);
    if (this.maintenances.length > 100) this.maintenances.length = 100;
  }

  public getCapacityMetrics(): CapacityMetric[] {
    return this.capacityMetrics;
  }

  public logOpsAudit(actor: string, action: string, details: string) {
    const audit: GlobalOpsAudit = {
      id: `ops-aud-${Date.now().toString(36)}`,
      timestamp: new Date().toISOString(),
      actor,
      action,
      details
    };
    this.audits.unshift(audit);
    if (this.audits.length > 200) this.audits.length = 200;
    return audit;
  }

  public getOpsAudits(): GlobalOpsAudit[] {
    return this.audits;
  }
}

export const operationsDb = new OperationsDatabase();
