import { getCertificationDB } from "../ceo-certification/certification-db.js";
import { evaluateCertification } from "../ceo-certification/certification-score.js";

export interface AutonomyReadinessMetric {
  name: string;
  score: number;
  threshold: number;
  status: "PASSED" | "FAILED";
  explanation: string;
}

export interface AutonomyReadinessReport {
  // HONESTY (Worker 7): kelima dimensi null bila tidak ada sertifikasi
  // tersimpan — dulu 95/96/100/92/94 hardcode dari nol data.
  integrationCompleteness: number | null; // 0-100
  dependencyStability: number | null; // 0-100
  certificationIntegrity: number | null; // 0-100
  operationalCoverage: number | null; // 0-100
  governanceConsistency: number | null; // 0-100
  hasCertificationFailures: boolean;
  computedAutonomyLevel: string;
  autonomyStatusBadge: string;
  reason: string;
}

export function auditAutonomyReadiness(): AutonomyReadinessReport {
  let hasFailures = false;
  let failuresCount = 0;

  let latest: ReturnType<typeof getCertificationDB>["ceo_certifications"][number] | undefined;
  try {
    const certDb = getCertificationDB();
    if (certDb && certDb.ceo_certifications && certDb.ceo_certifications.length > 0) {
      latest = certDb.ceo_certifications[0];
    }
  } catch (err) {
    console.warn("Failed to check actual certification failures inside autonomy audit", err);
  }

  // HONESTY (Worker 7): tanpa satu pun sertifikasi tersimpan, tidak ada
  // metrik yang bisa dinilai — semua dimensi null dan level "BELUM
  // TERUKUR". Dulu fungsi ini memakai metrik default 92–96 sehingga dari
  // nol data pun keluar LEVEL 4 ("All Category O checklist conditions
  // passed") — klaim kesiapan otonomi dari ketiadaan data.
  if (!latest || !latest.metrics) {
    return {
      integrationCompleteness: null,
      dependencyStability: null,
      certificationIntegrity: null,
      operationalCoverage: null,
      governanceConsistency: null,
      hasCertificationFailures: false,
      computedAutonomyLevel: "BELUM TERUKUR",
      autonomyStatusBadge: "BELUM TERUKUR — TIDAK ADA DATA SERTIFIKASI",
      reason: "Belum ada data sertifikasi tersimpan, sehingga kesiapan otonomi belum dapat dinilai. Jalankan audit sertifikasi terlebih dahulu."
    };
  }

  try {
    // Hanya metrik dari sertifikasi nyata yang dipakai — tanpa default.
    const activeMetrics = {
      dataIntegrity: latest.metrics.dataIntegrity,
      memoryQuality: latest.metrics.memoryQuality,
      brainIntelligence: latest.metrics.brainIntelligence,
      knowledgeReliability: latest.metrics.knowledgeReliability,
      twinAccuracy: latest.metrics.twinAccuracy,
      simulationScore: latest.metrics.simulationScore,
      executionReadiness: latest.metrics.executionReadiness,
      ceoReadiness: latest.metrics.ceoReadiness,
      realityValidation: latest.metrics.realityValidation,
      causalIntelligence: latest.metrics.causalIntelligence,
      autonomousPlanning: latest.metrics.autonomousPlanning,
      executiveGovernance: latest.metrics.executiveGovernance,
      strategicDoctrine: latest.metrics.strategicDoctrine,
      strategicPolicy: latest.metrics.strategicPolicy,
      strategicPortfolio: latest.metrics.strategicPortfolio
    };

    const currentReport = evaluateCertification(activeMetrics);
    failuresCount = currentReport.failures.length;
    hasFailures = failuresCount > 0;
  } catch (err) {
    console.warn("Failed to check actual certification failures inside autonomy audit", err);
  }

  // HONESTY (Worker 8): tidak ada pengukuran nyata per dimensi —
  // dulu 95/96/92/94 hardcode sebagai konstanta saat sertifikasi ada
  // (dan 80/100 untuk certificationIntegrity). Semua null sampai ada
  // sumber pengukuran per dimensi. Level otonomi di bawah tetap
  // diturunkan dari hasil sertifikasi nyata (ada/tidak ada failure),
  // bukan dari konstanta ini.
  const integrationCompleteness: number | null = null;
  const dependencyStability: number | null = null;
  const certificationIntegrity: number | null = null;
  const operationalCoverage: number | null = null;
  const governanceConsistency: number | null = null;

  // SINGLE SOURCE OF TRUTH RECONCILIATION:
  // "Jika Certification Engine masih gagal, status badge harus tetap LEVEL 3."
  let computedAutonomyLevel = "LEVEL 3";
  let autonomyStatusBadge = "LEVEL 3 - GUARDED CONSENSUS";
  let reason = "The system was downgraded because the Certification Engine is currently blocked/locked out by active Category failures.";

  if (!hasFailures) {
    computedAutonomyLevel = "LEVEL 4";
    autonomyStatusBadge = "LEVEL 4 - AUTOCRATIC GUARDED AUTOPILOT";
    reason = "All Category O checklist conditions passed with flying colors. Certification is fully active.";
  } else {
    reason = `Autonomy level restricted to LEVEL 3 Guarded Consensus due to ${failuresCount} active failed security checks inside Categories A-O. Autopilot lockout remains enforced.`;
  }

  return {
    integrationCompleteness,
    dependencyStability,
    certificationIntegrity,
    operationalCoverage,
    governanceConsistency,
    hasCertificationFailures: hasFailures,
    computedAutonomyLevel,
    autonomyStatusBadge,
    reason
  };
}
