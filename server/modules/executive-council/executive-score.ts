import { ExecutiveCouncilDB, ExecutiveScore } from './executive-types';

/**
 * K4 — TIDAK ADA skor karangan di file ini.
 *
 * DULU: pada DB kosong (atau sub-input kosong) fungsi ini mengarang
 * angka tinggi: conflictResolutionRate 100, executiveConfidence 95.8,
 * executiveReliability 98.5, decisionAccuracy 95.0, executiveDrift
 * 4.2, executiveStability ~92.6 — sehingga dewan yang belum pernah
 * bersidang tampak sehat sempurna.
 *
 * SEKARANG: tiap skor = null bila tidak ada data yang benar-benar
 * mengukurnya (null = "belum ada data", bukan 0):
 * - conflictResolutionRate: null bila tidak ada konflik sama sekali.
 * - executiveConfidence: null bila tidak ada satu pun vote.
 * - executiveReliability: null bila DB eksekutif sepenuhnya kosong
 *   (tanpa keputusan/konflik/outcome/alert). Bila ada data, rubrik
 *   tetap 98.5 dikurangi penalti konflik aktif & alert belum selesai
 *   ("tidak ada masalah aktif" adalah hasil ukur, bukan default).
 * - decisionAccuracy: null bila tidak ada outcome DAN tidak ada
 *   keputusan yang dieksekusi. Bila hanya ada outcome (tanpa
 *   eksekusi tercatat), dipakai rata-rata outcome saja — dulu 30%
 *   bobotnya memakai baseline karangan 95.0.
 * - executiveDrift: null bila keputusan < 2 (butuh dua paruh untuk
 *   mengukur pergeseran konsensus).
 * - executiveStability: null bila drift-nya null (stabilitas
 *   didefinisikan memakai drift) atau DB kosong.
 * - governanceScore / overallCeoScore (komposit): null bila salah
 *   satu komponen langsungnya null — tidak ada renormalisasi diam-
 *   diam yang mengubah bobot.
 */
export function calculateExecutiveScores(db: ExecutiveCouncilDB): ExecutiveScore {
  const decisions = db.executive_decisions;
  const conflicts = db.executive_conflicts;
  const outcomes = db.executive_outcomes;

  const hasAnyExecutiveData =
    decisions.length > 0 ||
    conflicts.length > 0 ||
    outcomes.length > 0 ||
    db.governance_alerts.length > 0;

  // 1. Conflict Resolution Rate — null bila belum ada konflik yang bisa diselesaikan
  const totalConflicts = conflicts.length;
  const resolvedConflicts = conflicts.filter(c => c.resolved).length;
  const conflictResolutionRate: number | null = totalConflicts > 0
    ? Math.round((resolvedConflicts / totalConflicts) * 100)
    : null;

  // 2. Executive Confidence — null bila belum ada satu pun vote
  // HONESTY (Worker 8): vote tanpa confidence terukur tidak dihitung
  // (dulu null ikut terhitung sebagai 0 dan merendahkan rata-rata).
  let totalVoteConf = 0;
  let totalVotesCount = 0;
  decisions.forEach(dec => {
    dec.votes.forEach(vt => {
      if (vt.confidence !== null && vt.confidence !== undefined) {
        totalVoteConf += vt.confidence;
        totalVotesCount++;
      }
    });
  });
  const executiveConfidence: number | null = totalVotesCount > 0
    ? Math.round((totalVoteConf / totalVotesCount) * 10) / 10
    : null;

  // 3. Executive Reliability — null bila DB eksekutif sepenuhnya kosong
  // Rubrik (bila ada data): mulai 98.5, dikurangi penalti konflik aktif
  // CRITICAL/HIGH dan alert yang belum selesai.
  const activeCriticalConflicts = conflicts.filter(c => !c.resolved && c.severity === 'CRITICAL').length;
  const activeHighConflicts = conflicts.filter(c => !c.resolved && c.severity === 'HIGH').length;
  const activeAlerts = db.governance_alerts.filter(a => !a.resolved).length;

  const reliabilityPenalty = (activeCriticalConflicts * 8) + (activeHighConflicts * 4) + (activeAlerts * 3);
  const executiveReliability: number | null = hasAnyExecutiveData
    ? Math.max(50, Math.min(100, Math.round((98.5 - reliabilityPenalty) * 10) / 10))
    : null;

  // 4. Decision Accuracy — null bila tidak ada outcome DAN tidak ada eksekusi
  let accuracySum = 0;
  let outcomeCount = 0;
  outcomes.forEach(out => {
    // If variance is positive or zero, actual met or exceeded projected. If negative, penalize
    const accuracy = out.variancePct >= 0
      ? 100
      : Math.max(0, 100 + out.variancePct);
    accuracySum += accuracy;
    outcomeCount++;
  });
  // Also account for success/failures
  const totalExecuted = decisions.filter(d => d.executed).length;
  const successfulDecisions = decisions.filter(d => d.executed && d.outcomeStatus === 'SUCCESS').length;
  const executionAccuracyBase: number | null = totalExecuted > 0
    ? (successfulDecisions / totalExecuted) * 100
    : null;

  let decisionAccuracy: number | null = null;
  if (outcomeCount > 0 && executionAccuracyBase !== null) {
    decisionAccuracy = Math.round(((accuracySum / outcomeCount) * 0.7 + executionAccuracyBase * 0.3) * 10) / 10;
  } else if (outcomeCount > 0) {
    decisionAccuracy = Math.round((accuracySum / outcomeCount) * 10) / 10;
  } else if (executionAccuracyBase !== null) {
    decisionAccuracy = Math.round(executionAccuracyBase * 10) / 10;
  }

  // 5. Executive Drift — null bila keputusan < 2
  // Measured based on statistical shift of consensus score variance among decisions
  let driftValue: number | null = null;
  if (decisions.length >= 2) {
    const sorted = [...decisions].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    const firstHalf = sorted.slice(0, Math.floor(sorted.length / 2));
    const secondHalf = sorted.slice(Math.floor(sorted.length / 2));
    const avg1 = firstHalf.reduce((sum, d) => sum + d.consensusScore, 0) / firstHalf.length;
    const avg2 = secondHalf.reduce((sum, d) => sum + d.consensusScore, 0) / secondHalf.length;
    driftValue = Math.min(30, Math.max(2.0, Math.round(Math.abs(avg1 - avg2) * 10) / 10));
  }

  // 6. Executive Stability — null bila drift tidak terukur atau DB kosong
  // Highly stable means low drift and few active critical conflicts
  const executiveStability: number | null = (driftValue !== null && hasAnyExecutiveData)
    ? Math.max(40, Math.min(100, Math.round((99.0 - ((driftValue * 1.5) + (activeCriticalConflicts * 10) + (activeHighConflicts * 5))) * 10) / 10))
    : null;

  // 7. Executive Governance Score — null bila salah satu komponennya null
  const governanceScore: number | null = (
    executiveReliability !== null &&
    executiveStability !== null &&
    conflictResolutionRate !== null &&
    executiveConfidence !== null
  ) ? Math.max(0, Math.min(100, Math.round(
    (executiveReliability * 0.35) +
    (executiveStability * 0.25) +
    (conflictResolutionRate * 0.20) +
    (executiveConfidence * 0.20)
  ))) : null;

  // 8. Overall AI CEO Score — null bila salah satu komponennya null
  const overallCeoScore: number | null = (
    governanceScore !== null &&
    decisionAccuracy !== null &&
    executiveReliability !== null
  ) ? Math.max(0, Math.min(100, Math.round(
    (governanceScore * 0.4) +
    (decisionAccuracy * 0.4) +
    (executiveReliability * 0.2)
  ))) : null;

  return {
    id: `exec-sc-${Date.now()}`,
    overallCeoScore,
    executiveConfidence: executiveConfidence !== null ? Math.min(100, executiveConfidence) : null,
    executiveReliability,
    executiveStability,
    executiveDrift: driftValue,
    conflictResolutionRate,
    decisionAccuracy,
    governanceScore,
    timestamp: new Date().toISOString()
  };
}
