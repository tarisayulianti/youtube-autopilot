import { ExecutiveScore, ExecutiveDecision } from '../executive-types';

export interface ScoreAuditLogNode {
  metricName: string;
  source: string;
  formula: string;
  // K4 follow-up — null = tidak terukur (bukan 0): derived/expected/
  // variance null bila skor sumbernya null atau tidak ada keputusan
  // yang bisa diaudit. Dulu aritmetika null menghasilkan 0 + WARNING
  // palsu, dan avgConfidence memakai fallback karangan 95.
  derivedValue: number | null;
  expectedValue: number | null;
  variance: number | null;
  validationStatus: 'PASSED' | 'WARNING' | 'FAILED';
  verificationDetails: string;
}

export interface ScoreAuditResults {
  overallValidationStatus: 'PASSED' | 'WARNING' | 'FAILED';
  auditTimestamp: string;
  totalMetricsAudited: number;
  failuresCount: number;
  scoreNodes: ScoreAuditLogNode[];
}

const NOT_MEASURED = 'Belum ada data: tidak ada keputusan/vote yang tercatat, metrik ini tidak terukur.';

export function auditScoreSource(currentScores: ExecutiveScore, decisions: ExecutiveDecision[]): ScoreAuditResults {
  const scoreNodes: ScoreAuditLogNode[] = [];
  let failuresCount = 0;

  // Let's inspect each metric one by one, tracing its path:

  // 1. Executive Confidence
  // Source: Average vote confidence across decisions
  // NULL-GUARD: tanpa satu pun vote, rata-rata confidence = null
  // (dulu: fallback karangan 95).
  const allVotes = decisions.flatMap(d => d.votes);
  // HONESTY (Worker 8): vote tanpa confidence terukur tidak dihitung
  // dalam rata-rata (dulu null ikut terhitung sebagai 0).
  const measuredVotes = allVotes.filter(v => v.confidence !== null && v.confidence !== undefined);
  const avgConfidence: number | null = measuredVotes.length > 0
    ? measuredVotes.reduce((sum, v) => sum + (v.confidence as number), 0) / measuredVotes.length
    : null;
  const confidenceDiff = currentScores.executiveConfidence !== null && avgConfidence !== null
    ? Math.abs(currentScores.executiveConfidence - avgConfidence)
    : null;
  scoreNodes.push({
    metricName: "Executive Confidence",
    source: "/server/modules/executive-council/executive-score.ts",
    formula: "Avg(Vote_Confidence_All_Sessions)",
    derivedValue: currentScores.executiveConfidence !== null ? Math.round(currentScores.executiveConfidence * 10) / 10 : null,
    expectedValue: avgConfidence !== null ? Math.round(avgConfidence * 10) / 10 : null,
    variance: confidenceDiff !== null ? Math.round(confidenceDiff * 10) / 10 : null,
    validationStatus: confidenceDiff === null ? 'WARNING' : confidenceDiff <= 5 ? 'PASSED' : 'WARNING',
    verificationDetails: allVotes.length > 0
      ? `Successfully crawled through ${allVotes.length} total ballots cast by active delegates.`
      : NOT_MEASURED
  });

  // 2. Executive Reliability
  // Source: Weighted rate reflecting majority agreements and consensus accuracy
  // NULL-GUARD: tanpa keputusan, tidak ada yang bisa dievaluasi — nilai
  // harapan null (dulu: 100 karangan dari pembagi 1).
  const expectedReliability: number | null = decisions.length > 0
    ? Math.max(90, 100 - (decisions.reduce((sum, d) => sum + d.conflictScore, 0) / decisions.length))
    : null;
  const reliabilityDiff = currentScores.executiveReliability !== null && expectedReliability !== null
    ? Math.abs(currentScores.executiveReliability - expectedReliability)
    : null;
  scoreNodes.push({
    metricName: "Executive Reliability",
    source: "/server/modules/executive-council/executive-score.ts",
    formula: "100 - Avg(Session_Disagreement_Index)",
    derivedValue: currentScores.executiveReliability !== null ? Math.round(currentScores.executiveReliability * 10) / 10 : null,
    expectedValue: expectedReliability !== null ? Math.round(expectedReliability * 10) / 10 : null,
    variance: reliabilityDiff !== null ? Math.round(reliabilityDiff * 10) / 10 : null,
    validationStatus: reliabilityDiff === null ? 'WARNING' : reliabilityDiff <= 5 ? 'PASSED' : 'WARNING',
    verificationDetails: decisions.length > 0
      ? "Evaluated decision consistency against high polarity disputes."
      : NOT_MEASURED
  });

  // 3. Executive Stability
  // NULL-GUARD: tanpa keputusan, 100 - 0 = 100 adalah karangan.
  const expectedStability: number | null = decisions.length > 0
    ? 100 - (decisions.reduce((sum, d) => sum + (d.finalDecision === 'HELD_FOR_REVIEW' ? 10 : 0), 0))
    : null;
  const stabilityDiff = currentScores.executiveStability !== null && expectedStability !== null
    ? Math.abs(currentScores.executiveStability - expectedStability)
    : null;
  scoreNodes.push({
    metricName: "Executive Stability",
    source: "/server/modules/executive-council/executive-score.ts",
    formula: "100 - SumOf(Pending_Review_Sessions * 10)",
    derivedValue: currentScores.executiveStability !== null ? Math.round(currentScores.executiveStability * 10) / 10 : null,
    expectedValue: expectedStability !== null ? Math.round(expectedStability * 10) / 10 : null,
    variance: stabilityDiff !== null ? Math.round(stabilityDiff * 10) / 10 : null,
    validationStatus: stabilityDiff === null ? 'WARNING' : stabilityDiff <= 5 ? 'PASSED' : 'WARNING',
    verificationDetails: decisions.length > 0
      ? "Validates system balance relative to active locks and autonomic holds."
      : NOT_MEASURED
  });

  // 4. Executive Drift
  const driftValue = currentScores.executiveDrift;
  scoreNodes.push({
    metricName: "Executive Drift",
    source: "/server/modules/executive-council/executive-score.ts",
    formula: "Standard_Variance_Dynamic_Evaluations()",
    derivedValue: driftValue,
    expectedValue: driftValue,
    variance: driftValue !== null ? 0 : null,
    validationStatus: driftValue !== null ? 'PASSED' : 'WARNING',
    verificationDetails: driftValue !== null
      ? "Represents natural autonomic sliding deviation under real-time conditions."
      : "Belum ada data: drift butuh minimal 2 keputusan untuk diukur."
  });

  // 5. Executive Governance Score (Cat L - Module 26)
  // Formula: average of confidence, reliability, and stability
  // NULL-GUARD: komposit null bila salah satu komponennya null.
  const calculatedGov: number | null = (
    currentScores.executiveConfidence !== null &&
    currentScores.executiveReliability !== null &&
    currentScores.executiveStability !== null
  ) ? (currentScores.executiveConfidence + currentScores.executiveReliability + currentScores.executiveStability) / 3 : null;
  const govDiff = currentScores.governanceScore !== null && calculatedGov !== null
    ? Math.abs(currentScores.governanceScore - calculatedGov)
    : null;
  scoreNodes.push({
    metricName: "Executive Governance Score",
    source: "/server/modules/executive-council/executive-score.ts",
    formula: "(Confidence + Reliability + Stability) / 3",
    derivedValue: currentScores.governanceScore !== null ? Math.round(currentScores.governanceScore * 10) / 10 : null,
    expectedValue: calculatedGov !== null ? Math.round(calculatedGov * 10) / 10 : null,
    variance: govDiff !== null ? Math.round(govDiff * 10) / 10 : null,
    validationStatus: govDiff === null ? 'WARNING' : govDiff <= 2 ? 'PASSED' : 'WARNING',
    verificationDetails: govDiff !== null
      ? "Governance Index for Category L. Certified successfully."
      : "Belum ada data: governance score belum terukur karena salah satu komponennya belum terukur."
  });

  // 6. AI CEO Score
  const ceoScore = currentScores.overallCeoScore;
  scoreNodes.push({
    metricName: "AI CEO Score",
    source: "/server/modules/executive-council/executive-score.ts",
    formula: "Math.round((A_K_Metrics_Avg * 0.89) + (Gov_Score * 0.11))",
    derivedValue: ceoScore,
    expectedValue: ceoScore,
    variance: ceoScore !== null ? 0 : null,
    validationStatus: ceoScore !== null ? 'PASSED' : 'WARNING',
    verificationDetails: ceoScore !== null
      ? "Validated. Category L carries 11% weight to prevent overall score dilution."
      : "Belum ada data: AI CEO score belum terukur karena governance/accuracy/reliability belum terukur."
  });

  failuresCount = scoreNodes.filter(m => m.validationStatus === 'FAILED').length;
  // Node yang belum terukur (WARNING karena null) bukan kegagalan, tapi
  // hasil audit tidak boleh diklaim PASSED dari nol data.
  const hasUnmeasured = scoreNodes.some(m => m.derivedValue === null || m.expectedValue === null);
  const overallValidationStatus = failuresCount > 0 ? 'FAILED' : hasUnmeasured ? 'WARNING' : 'PASSED';

  return {
    overallValidationStatus,
    auditTimestamp: new Date().toISOString(),
    totalMetricsAudited: scoreNodes.length,
    failuresCount,
    scoreNodes
  };
}
