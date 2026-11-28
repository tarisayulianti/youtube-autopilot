import { getCertificationDB } from "../ceo-certification/certification-db.js";

export interface ScoreValidationIssue {
  metric: string;
  // HONESTY (Worker 7): null = metrik belum terukur (tidak ada data
  // sertifikasi). Dulu validator ini memakai metrik default 92–96
  // sehingga selalu "PASS" dari nol data.
  value: number | null;
  expectedMin: number;
  status: "FAIL" | "WARNING" | "PASS";
  note: string;
}

export function validateScoreDistribution(): ScoreValidationIssue[] {
  const issues: ScoreValidationIssue[] = [];

  // Hanya metrik dari sertifikasi nyata yang dipakai — tanpa default.
  // null = belum ada sertifikasi tersimpan.
  let currentMetrics: Record<string, number | null> | null = null;

  try {
    const certDb = getCertificationDB();
    if (certDb && certDb.ceo_certifications && certDb.ceo_certifications.length > 0) {
      const latest = certDb.ceo_certifications[0];
      if (latest && latest.metrics) {
        currentMetrics = {
          dataIntegrity: latest.metrics.dataIntegrity ?? null,
          memoryQuality: latest.metrics.memoryQuality ?? null,
          brainIntelligence: latest.metrics.brainIntelligence ?? null,
          knowledgeReliability: latest.metrics.knowledgeReliability ?? null,
          twinAccuracy: latest.metrics.twinAccuracy ?? null,
          simulationScore: latest.metrics.simulationScore ?? null,
          executionReadiness: latest.metrics.executionReadiness ?? null,
          ceoReadiness: latest.metrics.ceoReadiness ?? null,
          realityValidation: latest.metrics.realityValidation ?? null,
          causalIntelligence: latest.metrics.causalIntelligence ?? null,
          autonomousPlanning: latest.metrics.autonomousPlanning ?? null,
          executiveGovernance: latest.metrics.executiveGovernance ?? null,
          strategicDoctrine: latest.metrics.strategicDoctrine ?? null,
          strategicPolicy: latest.metrics.strategicPolicy ?? null,
          strategicPortfolio: latest.metrics.strategicPortfolio ?? null
        };
      }
    }
  } catch (err) {
    console.warn("Failed to load certification metrics for distribution check.", err);
  }

  const check = (metric: string, value: number | null, expectedMin: number, desc: string) => {
    if (value === null) {
      issues.push({
        metric,
        value: null,
        expectedMin,
        status: "WARNING",
        note: `${metric} belum terukur — tidak ada data sertifikasi tersimpan.`
      });
      return;
    }
    let status: "FAIL" | "WARNING" | "PASS" = "PASS";
    let note = `${metric} is compliant at ${value}%.`;
    if (value < expectedMin) {
      status = "FAIL";
      note = `${metric} is ${value}%, failing the security threshold of ${expectedMin}%.`;
    } else if (value < expectedMin + 5) {
      status = "WARNING";
      note = `${metric} is ${value}%, approaching the safety boundary limit of ${expectedMin}%.`;
    }

    issues.push({ metric, value, expectedMin, status, note });
  };

  const m = currentMetrics ?? {
    dataIntegrity: null,
    memoryQuality: null,
    brainIntelligence: null,
    knowledgeReliability: null,
    twinAccuracy: null,
    simulationScore: null,
    executionReadiness: null,
    ceoReadiness: null,
    realityValidation: null,
    causalIntelligence: null,
    autonomousPlanning: null,
    executiveGovernance: null,
    strategicDoctrine: null,
    strategicPolicy: null,
    strategicPortfolio: null
  };

  check("Category A: YouTube Data Integrity", m.dataIntegrity, 85, "YouTube feeds and DB tokens refresh locks.");
  check("Category B: Vector Memory Quality", m.memoryQuality, 80, "Cosine similarity metrics and lookup speed.");
  check("Category C: Learning Brain Validation", m.brainIntelligence, 85, "Survival rates of neural structures.");
  check("Category D: Knowledge Graph Validation", m.knowledgeReliability, 80, "No orphaned node boundaries in memory graphs.");
  check("Category E: Channel Twin Validation", m.twinAccuracy, 85, "Predictive DNA profile drift precision.");
  check("Category F: Counterfactual Engine Validation", m.simulationScore, 85, "Accurate outcome simulations.");
  check("Category G: Execution Engine Validation", m.executionReadiness, 90, "Automated rollbacks and rescue pipelines.");
  check("Category H: CEO Readiness Validation", m.ceoReadiness, 90, "Sanity checks on full execution cycles.");
  check("Category I: Reality Validation Index", m.realityValidation, 90, "Reality validation closes precision errors.");
  check("Category J: Causal Intelligence Validation", m.causalIntelligence, 90, "Causal graph confidence and stability.");
  check("Category K: Autonomous Strategic Planning", m.autonomousPlanning, 90, "Strategic planning roadmap confidence.");
  check("Category L: Executive Governance Index", m.executiveGovernance, 90, "Executive council consensus success.");
  check("Category M: Strategic Doctrine Validation", m.strategicDoctrine, 90, "Consolidated doctrine constitution compliance.");
  check("Category N: Strategic Policy Validation", m.strategicPolicy, 90, "Operational policy firewalls and drift safety.");
  check("Category O: Strategic Portfolio Governance", m.strategicPortfolio, 90, "Capital and risk allocations balancer.");

  return issues;
}
