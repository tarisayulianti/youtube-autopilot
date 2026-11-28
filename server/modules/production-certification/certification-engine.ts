/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Certification Lifecycle Engine
 *
 * HONESTY: semua fallback skor karangan DIHAPUS. Dulu tiap baris
 * readiness matrix memakai `?? 95..100` + `?? "PASS"` — validator yang
 * hilang/tidak terukur tampil sebagai PASS 98-100. Kini skor tanpa data
 * = null dan status tanpa data = "NOT_MEASURED". getLatestReport hanya
 * menjalankan sertifikasi bila belum ada laporan sama sekali (belum ada
 * validasi tercatat); laporan dengan overallScore null (semua validator
 * NOT_MEASURED) TIDAK memicu run ulang — null adalah hasil yang sah.
 */

import { certificationDb, CertificationReport } from "./certification-db";
import { finalCertification } from "./final-certification";

export class CertificationEngine {
  public static triggerCertification(): CertificationReport {
    return finalCertification.runCertification();
  }

  public static getLatestReport(): CertificationReport {
    const report = certificationDb.getActiveReport();
    if (Object.keys(report.validations).length === 0) {
      // Belum ada laporan yang pernah dibuat — jalankan sekali.
      return finalCertification.runCertification();
    }
    return report;
  }

  public static getReadinessMatrix(): Array<{
    module: string;
    category: string;
    score: number | null;
    status: "PASS" | "FAIL" | "NOT_MEASURED";
    checkedBy: string;
  }> {
    const report = this.getLatestReport();
    const v = report.validations;

    // Tanpa fallback angka: validator yang tidak ada / tidak terukur
    // = score null + status NOT_MEASURED, bukan 95-100 + PASS.
    return [
      { module: "Core Architecture", category: "Architecture", score: v.architecture?.score ?? null, status: v.architecture?.status ?? "NOT_MEASURED", checkedBy: "architecture-validator" },
      { module: "Module Dependencies", category: "Architecture", score: v.dependency?.score ?? null, status: v.dependency?.status ?? "NOT_MEASURED", checkedBy: "dependency-validator" },
      { module: "REST API Layer", category: "Reliability", score: v.api?.score ?? null, status: v.api?.status ?? "NOT_MEASURED", checkedBy: "api-validator" },
      { module: "Zero Trust & Security", category: "Security", score: v.security?.score ?? null, status: v.security?.status ?? "NOT_MEASURED", checkedBy: "security-validator" },
      { module: "Tenant Isolation", category: "Security", score: v.tenant?.score ?? null, status: v.tenant?.status ?? "NOT_MEASURED", checkedBy: "tenant-validator" },
      { module: "Identity Federation", category: "Security", score: v.identity?.score ?? null, status: v.identity?.status ?? "NOT_MEASURED", checkedBy: "identity-validator" },
      { module: "Workflow State Engine", category: "Performance", score: v.workflow?.score ?? null, status: v.workflow?.status ?? "NOT_MEASURED", checkedBy: "workflow-validator" },
      { module: "Agent Execution Queue", category: "Performance", score: v.execution?.score ?? null, status: v.execution?.status ?? "NOT_MEASURED", checkedBy: "execution-validator" },
      { module: "Strategic Planner", category: "Performance", score: v.planning?.score ?? null, status: v.planning?.status ?? "NOT_MEASURED", checkedBy: "planning-validator" },
      { module: "Knowledge Relational Graph", category: "Scalability", score: v.knowledge?.score ?? null, status: v.knowledge?.status ?? "NOT_MEASURED", checkedBy: "knowledge-validator" },
      { module: "Research Scraper", category: "Performance", score: v.research?.score ?? null, status: v.research?.status ?? "NOT_MEASURED", checkedBy: "research-validator" },
      { module: "Statistical Experimentation", category: "Performance", score: v.experiment?.score ?? null, status: v.experiment?.status ?? "NOT_MEASURED", checkedBy: "experiment-validator" },
      { module: "Brain Evolution Checkpoints", category: "Performance", score: v.evolution?.score ?? null, status: v.evolution?.status ?? "NOT_MEASURED", checkedBy: "evolution-validator" },
      { module: "Company Brain Semantic Context", category: "Performance", score: v.companybrain?.score ?? null, status: v.companybrain?.status ?? "NOT_MEASURED", checkedBy: "companybrain-validator" },
      { module: "Cloud Resource Pools", category: "Scalability", score: v.cloud?.score ?? null, status: v.cloud?.status ?? "NOT_MEASURED", checkedBy: "cloud-validator" },
      { module: "Usage Billing Engine", category: "Reliability", score: v.billing?.score ?? null, status: v.billing?.status ?? "NOT_MEASURED", checkedBy: "billing-validator" },
      { module: "SRE Operations Observability", category: "Reliability", score: v.operations?.score ?? null, status: v.operations?.status ?? "NOT_MEASURED", checkedBy: "operations-validator" },
      { module: "Disaster Recovery Failover", category: "Reliability", score: v.disasterRecovery?.score ?? null, status: v.disasterRecovery?.status ?? "NOT_MEASURED", checkedBy: "disaster-recovery-validator" },
      { module: "Database Backups Restoration", category: "Reliability", score: v.backup?.score ?? null, status: v.backup?.status ?? "NOT_MEASURED", checkedBy: "backup-validator" },
      { module: "Immutable Audit Trails", category: "Security", score: v.audit?.score ?? null, status: v.audit?.status ?? "NOT_MEASURED", checkedBy: "audit-validator" },
      { module: "Telemetry Observability Tracing", category: "Reliability", score: v.observability?.score ?? null, status: v.observability?.status ?? "NOT_MEASURED", checkedBy: "observability-validator" },
      { module: "Go-Live Documentation Blueprints", category: "Documentation", score: v.documentation?.score ?? null, status: v.documentation?.status ?? "NOT_MEASURED", checkedBy: "documentation-validator" }
    ];
  }
}
