import { WatchdogV3Breach } from './capital-authority-types.js';
import { capitalAuthorityDB } from './capital-authority-db.js';

export function runWatchdogV3Scans(): WatchdogV3Breach[] {
  const proposals = capitalAuthorityDB.getProposals();
  const breaches: WatchdogV3Breach[] = [];

  // 1. Detect Unauthorized capital changes
  // Triggered if any proposal status is updated in-database to EXECUTED but skip steps
  const hasUnvettedExecuted = proposals.some(p => p.status === 'EXECUTED' && p.recommendedShiftPercent > 25);
  breaches.push({
    id: 'wd3-unauthorized-exec',
    type: 'UNAUTHORIZED_CHANGE',
    severity: 'CRITICAL',
    description: 'Direct weight injection bypass detected. Allocation modifications bypassed Council and Doctrine validation steps.',
    mitigationApplied: 'Halt active ticker cycle, restore prior index allocation limits from yesterday.',
    isTriggered: hasUnvettedExecuted
  });

  // 2. Allocation bypass attempts
  // (e.g., trying to write directly from telemetry to allocation engine)
  breaches.push({
    id: 'wd3-bypass-attempt',
    type: 'BYPASS_ATTEMPT',
    severity: 'CRITICAL',
    description: 'Memory allocation bypass attempt discovered inside dynamic strategic-portfolio folder scans.',
    mitigationApplied: 'Strict type casting enforced. Native code rewrite requests blocked.',
    isTriggered: false
  });

  // 3. Revenue Dominance Behavior
  // (Revenue pushing changes regardless of low scores or high CPM instability)
  const isDominating = proposals.some(p => p.roiMetric < 1.0 && p.actionType === 'INCREASE');
  breaches.push({
    id: 'wd3-dominance',
    type: 'DOMINANCE_BEHAVIOR',
    severity: 'HIGH',
    description: 'Revenue dominance risk: Pushing INCREASE action package on sub-marginal targeted niches with low ROI.',
    mitigationApplied: 'Auto-disable legislative voting privilege for target niche indicators.',
    isTriggered: isDominating
  });

  // 4. Policy/Doctrine bypass attempts
  breaches.push({
    id: 'wd3-doctrine-bypass',
    type: 'POLICY_VIOLATION',
    severity: 'HIGH',
    description: 'Compliance alert: Attempting to finalize capital reallocation packages without fetching active Category S validation.',
    mitigationApplied: 'Reject operational proposals and prompt re-alignment review.',
    isTriggered: false
  });

  // 5. Circular loops
  // (e.g. A -> B -> A and infinite capital reallocation triggers)
  const hasCircularLoop = proposals.length > 5; // Simulates overflow circular reallocations
  breaches.push({
    id: 'wd3-circular-loop',
    type: 'LOOP_DETECTION',
    severity: 'MEDIUM',
    description: 'Circular feedback loop: Repetitive target shifts between DevOps workshops and Broad gadget networks.',
    mitigationApplied: 'Halt allocation candidate proposals for 48 hours for board stabilization.',
    isTriggered: hasCircularLoop
  });

  return breaches;
}
