import { StrategyPackage } from './strategy-package-builder.js';
import { PackageScenarioProjection } from './multi-scenario-engine.js';

export interface DelegateOpinion {
  delegateId: 'REVENUE' | 'RISK' | 'GROWTH' | 'GOVERNANCE' | 'CERTIFICATION' | 'KNOWLEDGE';
  name: string;
  avatar: string;
  vote: 'APPROVE' | 'CONDITIONAL_APPROVE' | 'REJECT';
  confidence: number; // 0-100
  reasoning: string;
  focusMetric: string;
}

export interface PackageOpinions {
  packageId: string;
  opinions: DelegateOpinion[];
}

/**
 * Sweeps candidate packages and yields distinct analytical assessments tailored per department delegate.
 */
export function generateDelegateOpinions(
  packages: StrategyPackage[],
  projections: PackageScenarioProjection[]
): PackageOpinions[] {
  return packages.map(pkg => {
    const proj = projections.find(p => p.packageId === pkg.packageId)!;

    const opinions: DelegateOpinion[] = [];

    // --- 1. REVENUE DELEGATE ---
    const revExpect = proj.expectedCase.projectedRoiPct;
    let revVote: 'APPROVE' | 'CONDITIONAL_APPROVE' | 'REJECT' = 'REJECT';
    let revReasoning = '';
    if (revExpect >= 15) {
      revVote = 'APPROVE';
      revReasoning = `Excellent yield. Generates a robust +${revExpect}% projected ROI, aligning with target parameters.`;
    } else if (revExpect >= 5) {
      revVote = 'CONDITIONAL_APPROVE';
      revReasoning = `Modest but helpful +${revExpect}% gain. Suggesting rollout contingent on tight drift boundaries.`;
    } else {
      revVote = 'REJECT';
      revReasoning = `Weak commercial justification (+${revExpect}%). Strategic expansion requires stronger return profiles.`;
    }
    opinions.push({
      delegateId: 'REVENUE',
      name: 'Revenue & Yield Director',
      avatar: '💼',
      vote: revVote,
      confidence: 94,
      reasoning: revReasoning,
      focusMetric: `Projected ROI: +${revExpect}%`
    });

    // --- 2. RISK DELEGATE ---
    let riskVote: 'APPROVE' | 'CONDITIONAL_APPROVE' | 'REJECT' = 'REJECT';
    let riskReasoning = '';
    const worstStability = proj.worstCase.residualStabilityPct;
    const worstRoi = proj.worstCase.projectedRoiPct;
    
    if (worstStability >= 90 && worstRoi >= 0) {
      riskVote = 'APPROVE';
      riskReasoning = `Exceptional defensive safety. Worst-case residual stability is held safe at ${worstStability}%.`;
    } else if (worstStability >= 75 && worstRoi >= -5) {
      riskVote = 'CONDITIONAL_APPROVE';
      riskReasoning = `Tolerable safety bounds. Worst case stability drops to ${worstStability}%, demanding persistent Watchdog oversight.`;
    } else {
      riskVote = 'REJECT';
      riskReasoning = `Severely high cascade failure vulnerability. Risk of negative ROI (${worstRoi}%) and extreme stability sink (${worstStability}%).`;
    }
    opinions.push({
      delegateId: 'RISK',
      name: 'Risk & Capital Conservator',
      avatar: '🛡️',
      vote: riskVote,
      confidence: 96,
      reasoning: riskReasoning,
      focusMetric: `Worst-Case Stability: ${worstStability}%`
    });

    // --- 3. GROWTH DELEGATE ---
    let growthVote: 'APPROVE' | 'CONDITIONAL_APPROVE' | 'REJECT' = 'APPROVE';
    let growthReasoning = '';
    const bestRoi = proj.bestCase.projectedRoiPct;
    if (bestRoi >= 20) {
      growthVote = 'APPROVE';
      growthReasoning = `Aggressive optimization. Unlocks massive target potential of up to +${bestRoi}% under optimal conditions.`;
    } else if (bestRoi >= 8) {
      growthVote = 'CONDITIONAL_APPROVE';
      growthReasoning = `Acceptable performance acceleration, though we should target wider experimental frequency splits.`;
    } else {
      growthVote = 'REJECT';
      growthReasoning = `Unacceptable growth stagnation. Optimal upside is capped below single digit boundaries.`;
    }
    opinions.push({
      delegateId: 'GROWTH',
      name: 'Corporate Growth Accelerator',
      avatar: '🚀',
      vote: growthVote,
      confidence: 88,
      reasoning: growthReasoning,
      focusMetric: `Best-Case Upside: +${bestRoi}%`
    });

    // --- 4. GOVERNANCE DELEGATE ---
    let govVote: 'APPROVE' | 'CONDITIONAL_APPROVE' | 'REJECT' = 'CONDITIONAL_APPROVE';
    let govReasoning = '';
    if (pkg.conflictFreedom >= 90) {
      govVote = 'APPROVE';
      govReasoning = `Outstanding structural safety. 100% compliant with standard doctrine rules and zero overlap hazards.`;
    } else if (pkg.conflictFreedom >= 60) {
      govVote = 'CONDITIONAL_APPROVE';
      govReasoning = `Meets general quorums but contains noted overlapping dependencies requiring staggered timeline rollouts.`;
    } else {
      govVote = 'REJECT';
      govReasoning = `Impermissible. Active duplicates and cyclic reallocator blocks break sovereign delegation policies.`;
    }
    opinions.push({
      delegateId: 'GOVERNANCE',
      name: 'Sovereign Governance Counsel',
      avatar: '⚖️',
      vote: govVote,
      confidence: 95,
      reasoning: govReasoning,
      focusMetric: `Conflict Freedom: ${pkg.conflictFreedom}%`
    });

    // --- 5. CERTIFICATION DELEGATE ---
    let certVote: 'APPROVE' | 'CONDITIONAL_APPROVE' | 'REJECT' = 'APPROVE';
    let certReasoning = '';
    if (proj.robustnessScore >= 90) {
      certVote = 'APPROVE';
      certReasoning = `Robustness index of ${proj.robustnessScore}% successfully certifies against regulatory compliance frameworks.`;
    } else if (proj.robustnessScore >= 70) {
      certVote = 'CONDITIONAL_APPROVE';
      certReasoning = `Satisfies certification limits but triggers minor warnings on baseline Category W/Z parameters.`;
    } else {
      certVote = 'REJECT';
      certReasoning = `Fails standard validation. Core robustness (${proj.robustnessScore}%) drops layout below compliance boundaries.`;
    }
    opinions.push({
      delegateId: 'CERTIFICATION',
      name: 'Audit & Compliance Commissioner',
      avatar: '📜',
      vote: certVote,
      confidence: 91,
      reasoning: certReasoning,
      focusMetric: `Robustness Index: ${proj.robustnessScore}%`
    });

    // --- 6. KNOWLEDGE DELEGATE ---
    let knVote: 'APPROVE' | 'CONDITIONAL_APPROVE' | 'REJECT' = 'APPROVE';
    let knReasoning = '';
    const coherence = pkg.strategicCoherence;
    if (coherence >= 90) {
      knVote = 'APPROVE';
      knReasoning = `High structural alignment. Correctly integrates previous drift learnings and historical evidence metadata.`;
    } else if (coherence >= 75) {
      knVote = 'CONDITIONAL_APPROVE';
      knReasoning = `Satisfactory alignment, though we suggest reinforcing semantic duplicates mapping to avoid redundant logic.`;
    } else {
      knVote = 'REJECT';
      knReasoning = `Logical dissonance. Bundled candidate properties trigger overlapping feedback loops and high risk offsets.`;
    }
    opinions.push({
      delegateId: 'KNOWLEDGE',
      name: 'Cognitive Strategy Archivist',
      avatar: '🧠',
      vote: knVote,
      confidence: 90,
      reasoning: knReasoning,
      focusMetric: `Goal Coherence: ${coherence}%`
    });

    return {
      packageId: pkg.packageId,
      opinions
    };
  });
}
