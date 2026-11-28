import { calculateStabilityBaseline, StabilityBaseline } from './stabilization-core-engine.js';

export interface WatchdogAlert {
  alertId: string;
  metricTarget: string;
  currentValue: number;
  threshold: number;
  status: 'SAFE' | 'WARNING' | 'BREACHED';
  remedyAdvisory: string;
}

export interface StabilityWatchdogPayload {
  isCategoryAEPending: boolean;
  activeBreachesCount: number;
  alerts: WatchdogAlert[];
  recommendedSystemAction: string;
}

/**
 * Monitors and checks safety thresholds on all core Category AE stabilization metrics.
 */
export function auditStabilityWatchdog(): StabilityWatchdogPayload {
  const baseline = calculateStabilityBaseline();
  const alerts: WatchdogAlert[] = [];
  const threshold = 90; // Category AE threshold is >= 90%
  
  const metricsMap: { key: keyof StabilityBaseline; label: string; remedy: string }[] = [
    { key: 'stabilityScore', label: 'Stability Integrity', remedy: 'Reduce event sampling rates to let buffers consolidate.' },
    { key: 'driftResistance', label: 'Drift Resistance', remedy: 'Enhance anchor lock weights on historical nodes.' },
    { key: 'canonicalIntegrity', label: 'Canonical Consistency', remedy: 'Re-verify orphaned memory nodes with lineage traces.' },
    { key: 'lockConsistency', label: 'Lock Consistency', remedy: 'Verify all memory indexes for conflicting weights.' },
    { key: 'governanceSafety', label: 'Governance Safety', remedy: 'Re-verify watchdog authorization chains.' }
  ];

  metricsMap.forEach((item, idx) => {
    const val = baseline[item.key];
    const status = val >= threshold ? 'SAFE' : (val >= 85 ? 'WARNING' : 'BREACHED');
    
    alerts.push({
      alertId: `WD-STAB-${item.key.toUpperCase()}-${idx}`,
      metricTarget: item.label,
      currentValue: val,
      threshold,
      status,
      remedyAdvisory: status === 'SAFE' ? 'No intervention necessary.' : item.remedy
    });
  });

  const activeBreachesCount = alerts.filter(a => a.status === 'BREACHED').length;
  const isCategoryAEPending = activeBreachesCount > 0;
  
  const recommendedSystemAction = isCategoryAEPending
    ? 'ADVISORY ALERT: Re-index baseline elements immediately. Lock weights require optimization.'
    : 'System functions are operating inside optimal boundaries. Certified Category AE requirements satisfied.';

  return {
    isCategoryAEPending,
    activeBreachesCount,
    alerts,
    recommendedSystemAction
  };
}
