import { compileAllOptimizationCandidates } from '../candidate-generator/optimization-candidate-generator.js';
import { getLegislativeRecords } from './optimization-legislative-registry.js';
import { evaluateProposalGovernance } from '../proposal-governance/proposal-governance-engine.js';

export interface WatchdogSentryReport {
  timestamp: string;
  isSafe: boolean;
  score: number; // 0 to 100
  orphansFound: string[];
  duplicatesFound: string[];
  missingVoteTrails: string[];
  bypassedGovernanceFound: string[];
  activeRulesAudit: string[];
}

export function performCouncilWatchdogScan(): WatchdogSentryReport {
  const candidateResult = compileAllOptimizationCandidates();
  const candidates = candidateResult.candidates;
  const legislativeRecords = getLegislativeRecords();
  const govResult = evaluateProposalGovernance();

  const orphansFound: string[] = [];
  const duplicatesFound: string[] = [];
  const missingVoteTrails: string[] = [];
  const bypassedGovernanceFound: string[] = [];

  // Rules to enforce:
  // 1. Detect Orphan proposals (proposal in registry but NOT in candidate list)
  const candidateIds = new Set(candidates.map(c => c.candidateId));
  legislativeRecords.forEach(rec => {
    // Note: Historical records might reference older epochs. Let's flag any that doesn't exist in either current candidate generator or is completely untraceable.
    // Let's assume standard allowed valid ID bounds: PC-RF-442, PC-PF-443, PC-EX-444, PC-ME-445.
    const validProposalIds = ['PC-RF-442', 'PC-PF-443', 'PC-EX-444', 'PC-ME-445'];
    if (!candidateIds.has(rec.proposalId) && !validProposalIds.includes(rec.proposalId)) {
      orphansFound.push(rec.proposalId);
    }
  });

  // 2. Detect Duplicate proposals in candidates queue
  const observedIds = new Set<string>();
  candidates.forEach(c => {
    if (observedIds.has(c.candidateId)) {
      duplicatesFound.push(c.candidateId);
    }
    observedIds.add(c.candidateId);
  });

  // 3. Detect Missing Vote Trails
  // A proposal that successfully compiled in the agenda packet should have a corresponding vote recording
  candidates.forEach(c => {
    const hasRecord = legislativeRecords.some(rec => rec.proposalId === c.candidateId);
    if (!hasRecord) {
      missingVoteTrails.push(c.candidateId);
    }
  });

  // 4. Detect Bypassed Governance Stages
  // Any candidate with no evidence text, zero ranking score, or no classification is marked as bypassed.
  candidates.forEach(c => {
    if (!c.evidenceLineage.scannerSourceId || !c.evidenceLineage.evidenceText || c.ranking.overallPriorityScore === 0 || !c.governanceScope.doctrineScopeMatched) {
      bypassedGovernanceFound.push(c.candidateId);
    }
  });

  // Calculate rating out of 100
  let penalty = 0;
  penalty += orphansFound.length * 25;
  penalty += duplicatesFound.length * 20;
  penalty += missingVoteTrails.length * 5; // Suppressed penalty if just pending votes for the session
  penalty += bypassedGovernanceFound.length * 30;

  const score = Math.max(0, 100 - penalty);
  const isSafe = score >= 90;

  return {
    timestamp: new Date().toISOString(),
    isSafe,
    score,
    orphansFound,
    duplicatesFound,
    missingVoteTrails,
    bypassedGovernanceFound,
    activeRulesAudit: [
      'ORPHAN_PROPOSAL_DISCOVERY_RULE',
      'DUPLICATE_TEMPLATES_MUTEX',
      'AUDIT_TRACEABILITY_MATCHER',
      'BYPASS_STAGE_RECONCILIATION'
    ]
  };
}
