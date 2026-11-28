/**
 * @file executive-score-engine.ts
 * @description Computes granular, explainable executive ratings (0-100) across operational, financial, and product vectors.
 *
 * NULLABLE: tiap skor = `number | null`. null = skor tidak dapat dihitung
 * karena satu atau lebih masukannya belum terukur (tidak ada data nyata).
 * DULU: setiap masukan punya fallback karangan (`YoY || 10`, target
 * `|| 90`, MRR `|| 10000`, margin `|| 70`, runway `|| 12`, coverage
 * `|| 75`, open-rate `|| 25`, uptime `|| 99.9`, crash-free `|| 99.0`,
 * plus poin dasar karangan 15/10 untuk subs/views nol dan lantai skor
 * min 25–30) — sehingga dari NOL data pun keluar skor "sehat" 70–90an
 * dengan narasi seolah berdasar angka nyata. Semua fallback itu dihapus:
 * tanpa data terukur, skor = null dan penjelasannya berkata jujur
 * "Belum ada data". Konsumen (narrative, watchdog, dashboard) menangani
 * null sebagai "—".
 */

import { EnterpriseStateManager } from "../core/state/enterprise-state-manager";

export interface ExecutiveScores {
  // null = tidak dapat dihitung: masukan belum terukur.
  growthScore: number | null;
  revenueScore: number | null;
  operationalScore: number | null;
  audienceScore: number | null;
  stabilityScore: number | null;
  overallHealthScore: number | null;
  explanations: {
    growth: string;
    revenue: string;
    operational: string;
    audience: string;
    stability: string;
  };
}

const NO_DATA = "Belum ada data: masukan belum terukur, skor tidak dapat dihitung.";

export class ExecutiveScoreEngine {
  /**
   * Compiles explainable executive scores.
   * Aturan per seksi: skor hanya dihitung bila SEMUA masukannya terukur;
   * bila ada satu saja yang null, skor seksi itu null (bukan ditebak dari
   * fallback). Overall = rata-rata tertimbang dari seksi yang terhitung
   * (bobot dinormalisasi ulang); null bila tak satu pun seksi terhitung.
   * Tanpa lantai minimum: skor jelek dari data nyata boleh tampil apa adanya.
   */
  public static calculateScores(): ExecutiveScores {
    const state = EnterpriseStateManager.getCurrentState();

    // 1. Calculate Growth Score
    const yoyGrowth = state.finance?.revenue?.yearOverYearGrowthPercent ?? null;
    const targetAchievement = state.finance?.revenue?.quarterlyTargetAchievementPercent ?? null;
    const growthScore =
      yoyGrowth != null && targetAchievement != null
        ? Math.min(100, Math.max(0, Math.round(yoyGrowth * 4 + targetAchievement * 0.6)))
        : null;
    const growthExplanation =
      growthScore != null
        ? `Growth rating of ${growthScore}/100 is fueled by a YoY expansion of ${yoyGrowth}% and a quarterly target pacing of ${targetAchievement}%.`
        : `${NO_DATA} (YoY growth, quarterly target achievement).`;

    // 2. Calculate Revenue Score
    // MRR dulu dibaca dengan fallback `|| 10000` tapi TIDAK PERNAH dipakai
    // di rumus — variabel mati yang hanya mengarang angka. Dihapus.
    const margin = state.finance?.profitability?.grossMarginPercent ?? null;
    const runway = state.finance?.profitability?.runwayMonths ?? null;
    let revenueScore: number | null = null;
    if (margin != null && runway != null) {
      let revenueBase = margin * 0.5 + Math.min(runway, 12) * 4 + 10;
      if (runway < 6) revenueBase -= 20; // Severe runway penalty
      revenueScore = Math.min(100, Math.max(0, Math.round(revenueBase)));
    }
    const revenueExplanation =
      revenueScore != null
        ? `Revenue index sits at ${revenueScore}/100. Gross margins remain healthy at ${margin}%, backed by ${runway!.toFixed(1)} months of cash runway.`
        : `${NO_DATA} (gross margin, cash runway).`;

    // 3. Calculate Operational Score
    const deployFreq = state.engineering?.delivery?.deploymentFrequencyDaily ?? null;
    const activePrs = state.engineering?.activity?.activePullRequestsCount ?? null;
    const codeCoverage = state.engineering?.health?.codeTestCoveragePercent ?? null;
    let operationalScore: number | null = null;
    if (deployFreq != null && codeCoverage != null) {
      let opsBase = codeCoverage * 0.6 + Math.min(deployFreq, 5) * 6 + 20;
      if (activePrs != null && activePrs > 15) opsBase -= 5; // Bottleneck penalty
      operationalScore = Math.min(100, Math.max(0, Math.round(opsBase)));
    }
    const operationalExplanation =
      operationalScore != null
        ? `Operational rating matches ${operationalScore}/100. Supported by ${deployFreq!.toFixed(1)} daily deployments and a codebase test coverage of ${codeCoverage}%.`
        : `${NO_DATA} (deployment frequency, test coverage).`;

    // 4. Calculate Audience Score
    const ytViews = state.marketing?.channels?.youtubeTotalViews30d ?? null;
    const ytSubs = state.marketing?.channels?.youtubeSubscriberCount ?? null;
    const newsletterOpenRate = state.marketing?.channels?.newsletterOpenRatePercent ?? null;
    let audienceScore: number | null = null;
    if (ytViews != null && ytSubs != null && newsletterOpenRate != null) {
      // DULU: subs/views 0 tetap dapat poin dasar karangan (15/10).
      // Sekarang: 0 terukur = 0 kontribusi, bukan poin hiburan.
      const audienceBase =
        newsletterOpenRate * 1.2 +
        (ytSubs > 0 ? Math.log10(ytSubs) * 8 : 0) +
        (ytViews > 0 ? Math.log10(ytViews) * 6 : 0);
      audienceScore = Math.min(100, Math.max(0, Math.round(audienceBase)));
    }
    const audienceExplanation =
      audienceScore != null
        ? `Audience index achieves ${audienceScore}/100, driven by an active subscriber roster of ${ytSubs!.toLocaleString()} and organic content views.`
        : `${NO_DATA} (YouTube views, subscribers, newsletter open rate).`;

    // 5. Calculate Stability Score
    const uptime = state.infrastructure?.availability?.overallSystemUptimePercent ?? null;
    const crashFree = state.product?.performance?.crashFreeUsersPercent ?? null;
    const changeFailure = state.engineering?.delivery?.changeFailureRatePercent ?? null;
    let stabilityScore: number | null = null;
    if (uptime != null && crashFree != null && changeFailure != null) {
      let stabilityBase = (uptime - 95) * 10 + (crashFree - 95) * 8;
      stabilityBase -= changeFailure * 0.5;
      stabilityScore = Math.min(100, Math.max(0, Math.round(stabilityBase)));
    }
    const stabilityExplanation =
      stabilityScore != null
        ? `Stability rating scores ${stabilityScore}/100. Maintained via ${uptime!.toFixed(3)}% uptime averages and ${crashFree!.toFixed(2)}% crash-free user thresholds.`
        : `${NO_DATA} (system uptime, crash-free users, change failure rate).`;

    // 6. Overall Executive Health Score (weighted combination of
    // computable sections only; weights renormalized). Null when no
    // section can be computed — not a fabricated floor score.
    const weighted: [number | null, number][] = [
      [growthScore, 0.2],
      [revenueScore, 0.25],
      [operationalScore, 0.15],
      [audienceScore, 0.2],
      [stabilityScore, 0.2],
    ];
    const available = weighted.filter((s): s is [number, number] => s[0] != null);
    const overallHealthScore =
      available.length > 0
        ? Math.round(
            available.reduce((acc, [score, w]) => acc + score * w, 0) /
              available.reduce((acc, [, w]) => acc + w, 0)
          )
        : null;

    return {
      growthScore,
      revenueScore,
      operationalScore,
      audienceScore,
      stabilityScore,
      overallHealthScore,
      explanations: {
        growth: growthExplanation,
        revenue: revenueExplanation,
        operational: operationalExplanation,
        audience: audienceExplanation,
        stability: stabilityExplanation,
      },
    };
  }
}
