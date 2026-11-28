import { calculateStabilityBaseline, StabilityBaseline } from './stabilization-core-engine.js';
import { generateMemoryLocks, MemoryAnchorLock } from './truth-lock-engine.js';
import { canonizeValidatedMemories, CanonicalMemoryNode } from './memory-canonization-engine.js';
import { calculateDriftImmunity, ComprehensiveImmunityReport } from './drift-immunity-engine.js';
import { calculateBiasDampening, BiasDampener } from './bias-damping-engine.js';
import { getMemoryLockRegistry, LockedRegistryMeta } from './memory-lock-registry.js';
import { auditStabilityWatchdog, StabilityWatchdogPayload } from './stability-watchdog.js';

export interface ComprehensiveStabilityPayload {
  timestamp: string;
  baseline: StabilityBaseline;
  locks: MemoryAnchorLock[];
  canonicals: CanonicalMemoryNode[];
  immunity: ComprehensiveImmunityReport;
  biasDampening: BiasDampener;
  lockRegistry: LockedRegistryMeta;
  watchdog: StabilityWatchdogPayload;
  certificationStatus: {
    passed: boolean;
    category: 'CATEGORY_AE';
    score: number;
    metricsVerified: string[];
  };
}

/**
 * Triggers all sub-engines to compile the unified memory stabilization metrics.
 */
export function compileMemoryStabilityReport(): ComprehensiveStabilityPayload {
  const baseline = calculateStabilityBaseline();
  const locks = generateMemoryLocks();
  const canonicals = canonizeValidatedMemories();
  const immunity = calculateDriftImmunity();
  const biasDampening = calculateBiasDampening();
  const lockRegistry = getMemoryLockRegistry();
  const watchdog = auditStabilityWatchdog();

  // Evaluate Category AE Certification (requires >= 90% on every metric)
  const isCertified = 
    baseline.stabilityScore >= 90 &&
    baseline.driftResistance >= 90 &&
    baseline.canonicalIntegrity >= 90 &&
    baseline.lockConsistency >= 90 &&
    baseline.governanceSafety >= 90;

  const averageCertifiedScore = Math.round(
    (baseline.stabilityScore +
     baseline.driftResistance +
     baseline.canonicalIntegrity +
     baseline.lockConsistency +
     baseline.governanceSafety) / 5
  );

  return {
    timestamp: new Date().toISOString(),
    baseline,
    locks,
    canonicals,
    immunity,
    biasDampening,
    lockRegistry,
    watchdog,
    certificationStatus: {
      passed: isCertified,
      category: 'CATEGORY_AE',
      score: averageCertifiedScore,
      metricsVerified: [
        'Stability Integrity',
        'Canonical Consistency',
        'Drift Resistance',
        'Bias Suppression',
        'Governance Safety'
      ]
    }
  };
}
