import { AuditScoreMatrix } from './certification-types.js';
import { getExecutionDB } from '../execution-engine/execution-db.js';
import { getReadinessDB } from '../ceo-readiness/readiness-db.js';
import { getRealityDB } from '../reality-validation/reality-db.js';
import { getCausalDB } from '../causal-intelligence/causal-db.js';
import { getPlannerDB } from '../autonomous-planner/planner-db.js';
import { getExecutiveDB } from '../executive-council/executive-db.js';
import { calculateExecutiveScores } from '../executive-council/executive-score.js';
import { getDoctrineDB } from '../executive-council/strategic-doctrine/doctrine-db.js';
import { calculateDoctrineScores } from '../executive-council/strategic-doctrine/doctrine-score.js';
import { getPolicyDB } from '../executive-council/strategic-policy/policy-db.js';
import { calculatePolicyScores } from '../executive-council/strategic-policy/policy-score.js';
import { getPortfolioDB } from '../executive-council/strategic-portfolio/portfolio-db.js';
import { calculatePortfolioScores } from '../executive-council/strategic-portfolio/portfolio-score.js';
import { getMemoryDB } from '../executive-memory/memory-db.js';
import { calculateExecutiveMemoryScores } from '../executive-memory/memory-score.js';
import { getDB } from '../../db.js';

/**
 * K4 — TIDAK ADA baseline karangan di file ini.
 *
 * DULU: setiap kategori A–P diawali angka karangan (94/89/91/92/93/95/
 * 90/88/91/93/94/95/95/95/95/95) lalu dikurangi penalti kecil, plus
 * "drift wiggle" Math.random() ±1 di akhir — sehingga audit selalu
 * tampak lolos tinggi tanpa bukti.
 *
 * SEKARANG:
 * - Kategori A–I bertipe `number | null` di AuditScoreMatrix (SISA 2c):
 *   null = "belum ada data" (DULU: 0, sehingga 0 tampil sebagai nilai
 *   terukur). Bila ada bukti di DB, skor = 100 dikurangi penalti yang
 *   didefinisikan per kategori (rubrik, bukan karangan).
 *   certification-score.ts hanya merata-ratakan kategori yang terukur.
 * - Kategori J–P sudah opsional di AuditScoreMatrix: bila modul
 *   sumbernya tidak punya data, nilainya `undefined` (dulu: 93–95).
 * - Math.random() dihapus: skor yang dikembalikan persis hasil hitung.
 * - Dua bug ikut diperbaiki: (1) Kategori H membaca kunci
 *   `readiness_history` yang tidak pernah ada (kunci benar:
 *   `ceo_readiness_history`), jadi H selalu jatuh ke baseline 88;
 *   (2) Kategori C membaca `p.confidence` padahal data tersimpan
 *   memakai `confidenceScore` 0–1, jadi penalti tidak pernah jalan.
 *
 * CATATAN PROVENANCE (jujur): skor J–P dan sebagian A–I dihitung dari
 * isi DB modul masing-masing. Sebagian isi itu adalah seed 18 Jun /
 * 26 Nov 2026 (mis. causal_db.json, planner_db.json, executive_db.json
 * dan kawan-kawan) yang bercampur dengan baris yang ditulis watchdog.
 * Validator ini tidak lagi MENGARANG angka, dan fungsi skor modul
 * (executive/doctrine/policy/portfolio/memory-score.ts) kini juga
 * mengembalikan null bila tidak ada data yang mengukurnya — jadi
 * "tanpa data" tidak lagi tampak sebagai skor tinggi. Yang masih
 * SISA: pembersihan seed di DB itu sendiri (bukan di file ini).
 * A–I kini `number | null` (SISA 2c, selesai): null = belum ada data.
 */
export function validateSubsystems(): AuditScoreMatrix {
  const rootDb = getDB() as any;
  const execDb = getExecutionDB();
  const readinessDb = getReadinessDB() as any;
  const realityDb = getRealityDB();

  // --- Category A: YouTube Data Integrity ---
  // null = belum ada akun YouTube tersimpan sama sekali.
  // Bila ada akun: 100 dikurangi penalti atas cacat yang ditemukan
  // (tanpa token, tanpa riwayat sync, ada duplikat video).
  let dataIntegrity: number | null = null;
  if (rootDb.youtube_account) {
    dataIntegrity = 100;
    const acc = rootDb.youtube_account;
    const hasToken = !!acc.refreshToken || !!acc.accessToken;
    const hasSyncHistory = Array.isArray(acc.sync_history) && acc.sync_history.length > 0;

    // Penalize if missing token refreshes
    if (!hasToken) {
      dataIntegrity -= 30;
    }
    if (!hasSyncHistory) {
      dataIntegrity -= 15;
    }
    // Check for potential duplicates manually if we have lists
    const videos = rootDb.videos || [];
    const videoIds = videos.map((v: any) => v.id);
    const uniqueIds = new Set(videoIds);
    if (videos.length > uniqueIds.size) {
      dataIntegrity -= 10; // duplication panel penalty
    }
  }

  // --- Category B: Vector Memory Quality ---
  // null = tidak ada memori semantik tersimpan. Bila ada: 100 dikurangi
  // penalti (node < 5, tidak ada embedding).
  let memoryQuality: number | null = null;
  const semanticMemory = rootDb.semantic_memory || rootDb.memory || {};
  if (semanticMemory.nodes) {
    memoryQuality = 100;
    const nodeCount = Array.isArray(semanticMemory.nodes) ? semanticMemory.nodes.length : 0;
    if (nodeCount < 5) memoryQuality -= 10;
    const hasEmbeddings = Array.isArray(semanticMemory.embeddings) && semanticMemory.embeddings.length > 0;
    if (!hasEmbeddings) memoryQuality -= 8;
  }

  // --- Category C: Learning Brain Validation ---
  // null = tidak ada pola otak / tidak ada pola yang membawa confidence
  // yang bisa dinilai. Bila ada: 100 dikurangi proporsi pola
  // ber-confidence rendah. Field confidence di data tersimpan bernama
  // `confidenceScore` (0–1); `confidence` (0–100) juga diterima.
  let brainIntelligence: number | null = null;
  const brainPatterns = rootDb.brain_patterns || rootDb.patterns || [];
  if (brainPatterns.length > 0) {
    const confidences = brainPatterns
      .map((p: any) =>
        typeof p.confidence === 'number'
          ? p.confidence
          : typeof p.confidenceScore === 'number'
            ? p.confidenceScore * 100
            : undefined
      )
      .filter((c: number | undefined): c is number => typeof c === 'number');
    if (confidences.length > 0) {
      const lowConfPatterns = confidences.filter((c) => c < 70);
      const lowConfPct = (lowConfPatterns.length / confidences.length) * 100;
      brainIntelligence = 100 - Math.floor(lowConfPct * 0.4);
    }
  }

  // --- Category D: Knowledge Graph Validation ---
  // null = tidak ada knowledge graph tersimpan (atau graf kosong).
  // Bila ada node: 100 dikurangi penalti bila graf jarang terhubung
  // (density < 0.5).
  let knowledgeReliability: number | null = null;
  const knowledgeGraph = rootDb.knowledge_graph || {};
  if (knowledgeGraph.nodes && Array.isArray(knowledgeGraph.nodes) && knowledgeGraph.nodes.length > 0) {
    knowledgeReliability = 100;
    const totalNodes = knowledgeGraph.nodes.length;
    const totalEdges = Array.isArray(knowledgeGraph.edges) ? knowledgeGraph.edges.length : 0;
    if (totalNodes > 0) {
      const graphDensity = totalEdges / totalNodes;
      if (graphDensity < 0.5) {
        knowledgeReliability -= 12; // sparsely connected graph penalty
      }
    }
  }

  // --- Category E: Channel Twin Validation ---
  // null = tidak ada profil twin tersimpan. Bila ada preferensi: 100
  // dikurangi penalti bila preferensi < 3.
  let twinAccuracy: number | null = null;
  const twinProfile = rootDb.channel_twin || rootDb.twin_profile || {};
  if (twinProfile.preferences) {
    twinAccuracy = 100;
    const prefCount = Object.keys(twinProfile.preferences).length;
    if (prefCount < 3) twinAccuracy -= 10;
  }

  // --- Category F: Counterfactual Engine Validation ---
  // null = belum ada simulasi tersimpan. Bila ada: 100 dikurangi penalti
  // atas simulasi bermargin error tinggi (> 20).
  let simulationScore: number | null = null;
  const simulations = rootDb.simulations || [];
  if (simulations.length > 0) {
    simulationScore = 100;
    const highErrorCount = simulations.filter((s: any) => s.errorMargin && s.errorMargin > 20).length;
    simulationScore -= Math.min(25, highErrorCount * 5);
  }

  // --- Category G: Execution Engine Validation ---
  // null = tidak ada metrik eksekusi tersimpan (atau reliability-nya null).
  // Nilai yang dipakai adalah executionReliabilityScore dari modul
  // eksekusi — modul itu sendiri sudah K4 (null bila belum terhitung).
  // PROVENANCE (29 Nov 2026, diverifikasi): nilai tersimpan lama (98,
  // successRate 100, approvalRate 100, accuracy 94, totalCompleted 1,
  // totalPending 4, lastUpdated 2026-11-26T08:27:02Z) adalah SEED
  // KARANGAN — execution_actions / execution_runs / execution_queue /
  // execution_approvals semuanya KOSONG di data/app_db.json maupun di
  // kedua backup 28 Nov 2026, jadi tidak ada satu pun action nyata yang
  // bisa menghasilkan angka itu. Seed itu sudah DIHAPUS (execution_metrics
  // kini null di app_db.json). Penjaga di bawah ini mencegah skor
  // "terukur" dari metrik tersimpan yang tidak punya bukti: metrik hanya
  // dipakai bila ada minimal satu execution_action yang mendasarinya
  // (updateRunningMetrics menghitung ulang dari action itu; tanpa action,
  // semua komponennya null).
  let executionReadiness: number | null = null;
  const hasExecutionEvidence =
    Array.isArray((execDb as any).execution_actions) &&
    (execDb as any).execution_actions.length > 0;
  if (
    hasExecutionEvidence &&
    execDb && execDb.execution_metrics && typeof execDb.execution_metrics.executionReliabilityScore === 'number'
  ) {
    executionReadiness = execDb.execution_metrics.executionReliabilityScore;
  }

  // --- Category H: CEO Readiness Validation ---
  // null = belum ada riwayat readiness. Kunci yang dibaca adalah
  // `ceo_readiness_history` (dulu salah: `readiness_history`, yang
  // tidak pernah ada sehingga H selalu 88 karangan).
  let ceoReadiness: number | null = null;
  const readinessHistory = (readinessDb && (readinessDb.ceo_readiness_history || readinessDb.readiness_history)) || [];
  if (readinessHistory.length > 0) {
    const lastRun = readinessHistory[0];
    if (lastRun && typeof lastRun.overallScore === 'number') {
      ceoReadiness = lastRun.overallScore;
    }
  }

  // --- Category I: Reality Validation (Module 23 Patch G) ---
  // null = belum ada audit realita tersimpan.
  let realityValidation: number | null = null;
  if (realityDb && realityDb.reality_audits && realityDb.reality_audits.length > 0) {
    const idx = realityDb.reality_audits[0].overallRealityIndex;
    realityValidation = typeof idx === 'number' ? idx : null;
  }

  // --- Category J: Causal Intelligence (Module 24) ---
  // undefined = belum ada skor kausal tersimpan.
  let causalIntelligence: number | undefined;
  try {
    const causalDb = getCausalDB();
    if (causalDb && causalDb.causal_scores && causalDb.causal_scores.length > 0) {
      causalIntelligence = causalDb.causal_scores[0].overallCausalConfidence ?? undefined;
    }
  } catch (err) {
    console.warn("Failed to load causal DB in validator, no score.", err);
  }

  // --- Category K: Autonomous Strategic Planning (Module 25) ---
  // undefined = belum ada skor planner tersimpan.
  let autonomousPlanning: number | undefined;
  try {
    const plannerDb = getPlannerDB();
    if (plannerDb && plannerDb.planner_scores && plannerDb.planner_scores.length > 0) {
      autonomousPlanning = plannerDb.planner_scores[0].overallRoadmapConfidence ?? undefined;
    }
  } catch (err) {
    console.warn("Failed to load planner DB in validator, no score.", err);
  }

  // --- Category L: Executive Governance (Module 26) ---
  // undefined = belum ada keputusan/konflik/outcome/alert eksekutif
  // tersimpan. calculateExecutiveScores kini mengembalikan null (bukan
  // 95–100 karangan) bila skornya tidak terukur, jadi governanceScore
  // yang null TIDAK boleh diubah jadi 0 — tetap undefined.
  let executiveGovernance: number | undefined;
  try {
    const execDb = getExecutiveDB() as any;
    const hasData =
      (Array.isArray(execDb.executive_decisions) && execDb.executive_decisions.length > 0) ||
      (Array.isArray(execDb.executive_conflicts) && execDb.executive_conflicts.length > 0) ||
      (Array.isArray(execDb.executive_outcomes) && execDb.executive_outcomes.length > 0) ||
      (Array.isArray(execDb.governance_alerts) && execDb.governance_alerts.length > 0);
    if (hasData) {
      const scores = calculateExecutiveScores(execDb);
      if (scores.governanceScore !== null) {
        executiveGovernance = scores.governanceScore;
      }
    }
  } catch (err) {
    console.warn("Failed to load executive DB in validator, no score.", err);
  }

  // --- Category M: Strategic Doctrine Validation (Module 26 Patch B) ---
  // undefined = belum ada doktrin tersimpan. calculateDoctrineScores
  // kini mengembalikan null (bukan 95/100) pada daftar kosong.
  let strategicDoctrine: number | undefined;
  try {
    const docDb = getDoctrineDB();
    if (docDb.strategic_doctrines && docDb.strategic_doctrines.length > 0) {
      const docScores = calculateDoctrineScores(docDb.strategic_doctrines, docDb.doctrine_conflicts);
      if (docScores.overallDoctrineHealth !== null) {
        strategicDoctrine = docScores.overallDoctrineHealth;
      }
    }
  } catch (err) {
    console.warn("Failed to load strategic doctrine DB in validator, no score.", err);
  }

  // --- Category N: Strategic Policy Validation (Module 26 Patch C) ---
  // undefined = belum ada policy tersimpan. calculatePolicyScores
  // kini mengembalikan null (bukan 95/96/100) pada daftar kosong, dan
  // sub-skornya masing-masing bisa null — jadi rata-rata hanya memakai
  // komponen yang benar-benar terukur (drift null TIDAK boleh dihitung
  // sebagai drift-safety 100). Bila tidak satu pun terukur -> undefined.
  let strategicPolicy: number | undefined;
  try {
    const polDb = getPolicyDB();
    if (polDb.strategic_policies && polDb.strategic_policies.length > 0) {
      const polScores = calculatePolicyScores(polDb.strategic_policies, polDb.policy_conflicts, polDb.policy_violations);
      const measuredComponents: number[] = [polScores.policyAccuracy];
      if (polScores.policyEnforcementReliability !== null) {
        measuredComponents.push(polScores.policyEnforcementReliability);
      }
      if (polScores.policyDriftRate !== null) {
        measuredComponents.push(100 - polScores.policyDriftRate);
      }
      if (polScores.policyConflictAccuracy !== null) {
        measuredComponents.push(polScores.policyConflictAccuracy);
      }
      if (measuredComponents.length > 0) {
        strategicPolicy = Math.round(
          measuredComponents.reduce((sum, v) => sum + v, 0) / measuredComponents.length
        );
      }
    }
  } catch (err) {
    console.warn("Failed to load strategic policy DB in validator, no score.", err);
  }

  // --- Category O: Strategic Portfolio Governance (Module 26 Patch D) ---
  // undefined = belum ada risiko portofolio tersimpan.
  // K4 — DULU: bila tidak ada risiko, dipakai objek karangan
  // (portfolioRiskIndex 10, diversificationScore 90, dst). Sekarang:
  // hitung hanya bila ada risiko nyata; skor komposit yang null
  // (tanpa inisiatif/performance) TIDAK boleh diubah jadi 0.
  let strategicPortfolio: number | undefined;
  try {
    const portDb = getPortfolioDB();
    if (portDb.portfolio_risks && portDb.portfolio_risks.length > 0) {
      const portScore = calculatePortfolioScores(
        portDb.strategic_portfolios,
        portDb.portfolio_allocations,
        portDb.portfolio_risks[0],
        portDb.portfolio_performance
      );
      if (portScore.overallGovernanceScore !== null) {
        strategicPortfolio = portScore.overallGovernanceScore;
      }
    }
  } catch (err) {
    console.warn("Failed to load strategic portfolio DB in validator, no score.", err);
  }

  // --- Category P: Executive Memory (Module 27) ---
  // undefined = belum ada riwayat keputusan/pelajaran/pengetahuan
  // tersimpan. calculateExecutiveMemoryScores kini mengembalikan null
  // (bukan 94–98 karangan) bila skornya tidak terukur, jadi overall
  // yang null TIDAK boleh diubah jadi 0 — tetap undefined.
  let executiveMemory: number | undefined;
  try {
    const memDb = getMemoryDB() as any;
    const hasData =
      (Array.isArray(memDb.decision_history) && memDb.decision_history.length > 0) ||
      (Array.isArray(memDb.lessons_learned) && memDb.lessons_learned.length > 0) ||
      (Array.isArray(memDb.institutional_knowledge) && memDb.institutional_knowledge.length > 0);
    if (hasData) {
      const memScores = calculateExecutiveMemoryScores();
      if (memScores.overallScore !== null) {
        executiveMemory = memScores.overallScore;
      }
    }
  } catch (err) {
    console.warn("Failed to load executive memory score in validator, no score.", err);
  }

  // SISA 2c — DULU: tiap skor digoyang Math.random() ±1 ("drift wiggle").
  // Sekarang skor dikembalikan persis apa adanya: tanpa bukti = null
  // (A–I) atau undefined (J–P), dan tanpa angka acak apa pun.
  // Penjaga `!= null` (bukan `!== undefined`): skor komposit modul
  // kini bisa null, dan null TIDAK boleh lolos ke Math.max(0, null)
  // yang diam-diam mengubahnya jadi 0.
  const clamp = (v: number | null): number | null =>
    v == null ? null : Math.min(100, Math.max(0, v));
  return {
    dataIntegrity: clamp(dataIntegrity),
    memoryQuality: clamp(memoryQuality),
    brainIntelligence: clamp(brainIntelligence),
    knowledgeReliability: clamp(knowledgeReliability),
    twinAccuracy: clamp(twinAccuracy),
    simulationScore: clamp(simulationScore),
    executionReadiness: clamp(executionReadiness),
    ceoReadiness: clamp(ceoReadiness),
    realityValidation: clamp(realityValidation),
    causalIntelligence: causalIntelligence != null ? Math.min(100, Math.max(0, causalIntelligence)) : undefined,
    autonomousPlanning: autonomousPlanning != null ? Math.min(100, Math.max(0, autonomousPlanning)) : undefined,
    executiveGovernance: executiveGovernance != null ? Math.min(100, Math.max(0, executiveGovernance)) : undefined,
    strategicDoctrine: strategicDoctrine != null ? Math.min(100, Math.max(0, strategicDoctrine)) : undefined,
    strategicPolicy: strategicPolicy != null ? Math.min(100, Math.max(0, strategicPolicy)) : undefined,
    strategicPortfolio: strategicPortfolio != null ? Math.min(100, Math.max(0, strategicPortfolio)) : undefined,
    executiveMemory: executiveMemory != null ? Math.min(100, Math.max(0, executiveMemory)) : undefined
  };
}
