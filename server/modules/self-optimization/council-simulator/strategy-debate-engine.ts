import { StrategyPackage } from './strategy-package-builder.js';
import { PackageOpinions } from './delegate-opinion-engine.js';

export interface DebateExchanges {
  speakerId: string;
  speakerName: string;
  roleIcon: string;
  stage: 'INITIAL_CLAIM' | 'OBJECTION' | 'COUNTER_ARGUMENT' | 'MITIGATION';
  statement: string;
}

export interface PackageDebate {
  packageId: string;
  hasHeateDebate: boolean;
  transcripts: DebateExchanges[];
}

/**
 * Simulates high-velocity adversarial debates between Department delegates.
 */
export function simulateStrategicDebates(
  packages: StrategyPackage[],
  opinionsData: PackageOpinions[]
): PackageDebate[] {
  return packages.map(pkg => {
    const pkgOpinions = opinionsData.find(o => o.packageId === pkg.packageId)!;

    const hasHeateDebate = pkg.conflictFreedom < 80;
    const transcripts: DebateExchanges[] = [];

    // --- Exchange Stage 1: Initiator Claims ---
    const initiator = pkgOpinions.opinions.find(o => o.delegateId === 'REVENUE' || o.delegateId === 'GROWTH')!;
    transcripts.push({
      speakerId: initiator.delegateId,
      speakerName: initiator.name,
      roleIcon: initiator.avatar,
      stage: 'INITIAL_CLAIM',
      statement: `Implementing ${pkg.name} holds high strategic importance. ${initiator.reasoning} Focusing deeply on ${initiator.focusMetric} gives us a clean competitive edge.`
    });

    // --- Exchange Stage 2: Adversarial Objection ---
    if (pkg.packageId === 'GAMMA') {
      transcripts.push({
        speakerId: 'RISK',
        speakerName: 'Risk & Capital Conservator',
        roleIcon: '🛡️',
        stage: 'OBJECTION',
        statement: `I must state a key veto hazard! Combining PC-RF-442 (high frequency splits) and PC-PF-443 (aggressive 48-hour capital shifts) triggers dynamic loop resonance. We risk severe capital oscillation and performance degradation.`
      });
      transcripts.push({
        speakerId: 'GOVERNANCE',
        speakerName: 'Sovereign Governance Counsel',
        roleIcon: '⚖️',
        stage: 'OBJECTION',
        statement: `Agreed. Our structural policies are compromised. There are zero safe safeguards built into the dynamic allocation weights when thresholds drift this rapidly.`
      });
      transcripts.push({
        speakerId: 'GROWTH',
        speakerName: 'Corporate Growth Accelerator',
        roleIcon: '🚀',
        stage: 'COUNTER_ARGUMENT',
        statement: `The risk modeling here is overly conservative. If we lock out these parameters, we completely stall our adaptive meta-learning systems. We must tolerate temporary fluctuations to capture the +35% upside.`
      });
      transcripts.push({
        speakerId: 'CERTIFICATION',
        speakerName: 'Audit & Compliance Commissioner',
        roleIcon: '📜',
        stage: 'MITIGATION',
        statement: `To unlock this deadlock, we must deploy a conditional filter. We will enforce an automated watchdog rule: if allocation volatility exceeds 18%, we trigger a partial rollback. This maintains Category AA resilience.`
      });

    } else if (pkg.packageId === 'BETA') {
      transcripts.push({
        speakerId: 'GOVERNANCE',
        speakerName: 'Sovereign Governance Counsel',
        roleIcon: '⚖️',
        stage: 'OBJECTION',
        statement: `The package contains minor blockages. Specifically, PC-PF-443 allocation shifts could decay experimental telemetry cohorts in under 48 hours, prior to formal validation.`
      });
      transcripts.push({
        speakerId: 'KNOWLEDGE',
        speakerName: 'Cognitive Strategy Archivist',
        roleIcon: '🧠',
        stage: 'COUNTER_ARGUMENT',
        statement: `We possess deep learning history verifying that 72-hour decay limits prevent data starvation even during reallocation cycles. We can align this parameter directly.`
      });
      transcripts.push({
        speakerId: 'RISK',
        speakerName: 'Risk & Capital Conservator',
        roleIcon: '🛡️',
        stage: 'MITIGATION',
        statement: `Excellent. Standardizing the validation decay buffer to a strict minimum threshold of 72 hours satisfies my risk tolerances. I modify my position to conditional approval.`
      });

    } else if (pkg.packageId === 'ALPHA') {
      transcripts.push({
        speakerId: 'RISK',
        speakerName: 'Risk & Capital Conservator',
        roleIcon: '🛡️',
        stage: 'INITIAL_CLAIM',
        statement: `The simulation numbers look exceptionally sound here. Residual stability is high at 92%. I see very low risk in the combined PC-RF-442 and PC-ME-445 footprint.`
      });
      transcripts.push({
        speakerId: 'CERTIFICATION',
        speakerName: 'Audit & Compliance Commissioner',
        roleIcon: '📜',
        stage: 'MITIGATION',
        statement: `Agreed. Testing records show 100% compliance across Categories V and W. I advise instant deployment to the production pipeline.`
      });

    } else { // DELTA
      transcripts.push({
        speakerId: 'REVENUE',
        speakerName: 'Revenue & Yield Director',
        roleIcon: '💼',
        stage: 'OBJECTION',
        statement: `While Strategy Delta is 100% safe, it lacks any meaningful commercial leverage. Releasing this package is practically a stale action with negligible ROI improvements.`
      });
      transcripts.push({
        speakerId: 'KNOWLEDGE',
        speakerName: 'Cognitive Strategy Archivist',
        roleIcon: '🧠',
        stage: 'COUNTER_ARGUMENT',
        statement: `Understood, but indexing sanity checks inside Memory (PC-ME-445) are vital for long-term metadata hygiene. It prevents semantic duplication drifts on later major iterations.`
      });
      transcripts.push({
        speakerId: 'GOVERNANCE',
        speakerName: 'Sovereign Governance Counsel',
        roleIcon: '⚖️',
        stage: 'MITIGATION',
        statement: `We will deploy this quietly as an off-peak maintenance thread, bypassing the need for a full Council supermajority assembly.`
      });
    }

    return {
      packageId: pkg.packageId,
      hasHeateDebate,
      transcripts
    };
  });
}
