/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Database & State Management Registry
 */

export interface ValidationScore {
  // score null + status NOT_MEASURED = belum ada pengukuran nyata.
  // JANGAN isi angka karangan (dulu: 95–100 + PASS hardcode tanpa
  // memeriksa apa pun). Lihat tiap validator untuk sumber ukurannya.
  score: number | null;
  status: "PASS" | "FAIL" | "NOT_MEASURED";
  details: string;
  timestamp: string;
}

export interface PerfMetrics {
  startupTimeMs: number | null; // null bila durasi boot tidak terukur
  memoryUsageMb: number | null; // diukur dari process.memoryUsage()
  cpuUsagePct: number | null; // rata-rata sejak proses start (process.cpuUsage)
  apiLatencyMs: number | null;
  queueThroughputRps: number | null;
  workflowThroughputRps: number | null;
  researchThroughputRps: number | null;
  executionThroughputRps: number | null;
  companyBrainLatencyMs: number | null;
  knowledgeSearchLatencyMs: number | null;
}

export type SecurityCheckState = "VERIFIED" | "FAILED" | "NOT_MEASURED";

export interface SecurityStatus {
  // NOT_MEASURED = belum ada pemeriksaan nyata yang membuktikannya.
  // "VERIFIED" hanya boleh diisi oleh validator yang benar-benar
  // memeriksa (bukan hardcode PASS). Lihat final-certification.ts.
  authentication: SecurityCheckState;
  authorization: SecurityCheckState;
  identityFederation: SecurityCheckState;
  zeroTrust: SecurityCheckState;
  rbac: SecurityCheckState;
  abac: SecurityCheckState;
  pbac: SecurityCheckState;
  auditTrail: SecurityCheckState;
  encryption: SecurityCheckState;
  tenantIsolation: SecurityCheckState;
  sessionSecurity: SecurityCheckState;
}

export interface ReliabilityStatus {
  // Semua null = belum terukur. DULU: availabilityPct 99.99,
  // mtbfHours 720, slaCompliant/sloCompliant true, errorBudgetBurnRate
  // 0.45, backupRecoveryTimeSec 8, failoverSuccess true,
  // highAvailabilityStatus "ACTIVE_ACTIVE" — semuanya karangan tanpa
  // satu pun pengukuran uptime/insiden/failover.
  availabilityPct: number | null;
  mttrMinutes: number | null; // null bila belum ada insiden terukur
  mtbfHours: number | null;
  slaCompliant: boolean | null;
  sloCompliant: boolean | null;
  errorBudgetBurnRate: number | null;
  backupRecoveryTimeSec: number | null;
  failoverSuccess: boolean | null;
  highAvailabilityStatus: string | null;
}

export interface CertificationReport {
  id: string;
  timestamp: string;
  // overallScore null + status NOT_MEASURED = belum ada kategori yang
  // terukur (mis. DB kosong / semua validator NOT_MEASURED). Dulu
  // overallScore 0 + FAIL di reset, lalu mesin menambalnya dengan
  // fallback 95–100 + PASS — skor tanpa data. Jangan kembalikan itu.
  overallScore: number | null;
  status: "PASS" | "FAIL" | "NOT_MEASURED";
  scores: {
    architecture: number | null;
    security: number | null;
    performance: number | null;
    scalability: number | null;
    reliability: number | null;
    documentation: number | null;
    maintainability: number | null;
  };
  validations: Record<string, ValidationScore>;
  metrics: PerfMetrics;
  securityState: SecurityStatus;
  reliabilityState: ReliabilityStatus;
  risks: Array<{
    id: string;
    title: string;
    severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
    description: string;
    remediation: string;
    // HONESTY (butir 5): "NOT_MEASURED" = risiko ini hipotetis, belum
    // pernah diukur (tidak ada data scraping Prometheus / cold start
    // multi-region). Jangan tampilkan sebagai fakta terukur.
    measurementStatus?: "NOT_MEASURED";
  }>;
}

class CertificationDatabase {
  private activeReport: CertificationReport | null = null;
  private history: CertificationReport[] = [];

  constructor() {
    this.resetReport();
  }

  public getActiveReport(): CertificationReport {
    if (!this.activeReport) {
      this.resetReport();
    }
    return this.activeReport!;
  }

  public updateActiveReport(report: CertificationReport): void {
    this.activeReport = report;
    this.history.unshift({ ...report });
    if (this.history.length > 50) {
      this.history.pop();
    }
  }

  public getHistory(): CertificationReport[] {
    return this.history;
  }

  public resetReport(): void {
    this.activeReport = {
      id: `CERT-${Date.now()}`,
      timestamp: new Date().toISOString(),
      overallScore: null,
      status: "NOT_MEASURED",
      scores: {
        architecture: null,
        security: null,
        performance: null,
        scalability: null,
        reliability: null,
        documentation: null,
        maintainability: null
      },
      validations: {},
      metrics: {
        startupTimeMs: null,
        memoryUsageMb: null,
        cpuUsagePct: null,
        apiLatencyMs: null,
        queueThroughputRps: null,
        workflowThroughputRps: null,
        researchThroughputRps: null,
        executionThroughputRps: null,
        companyBrainLatencyMs: null,
        knowledgeSearchLatencyMs: null
      },
      securityState: {
        authentication: "NOT_MEASURED",
        authorization: "NOT_MEASURED",
        identityFederation: "NOT_MEASURED",
        zeroTrust: "NOT_MEASURED",
        rbac: "NOT_MEASURED",
        abac: "NOT_MEASURED",
        pbac: "NOT_MEASURED",
        auditTrail: "NOT_MEASURED",
        encryption: "NOT_MEASURED",
        tenantIsolation: "NOT_MEASURED",
        sessionSecurity: "NOT_MEASURED"
      },
      reliabilityState: {
        availabilityPct: null,
        mttrMinutes: null,
        mtbfHours: null,
        slaCompliant: null,
        sloCompliant: null,
        errorBudgetBurnRate: null,
        backupRecoveryTimeSec: null,
        failoverSuccess: null,
        highAvailabilityStatus: null
      },
      risks: []
    };
  }
}

export const certificationDb = new CertificationDatabase();
