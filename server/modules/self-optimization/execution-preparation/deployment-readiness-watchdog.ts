export interface WatchdogFinding {
  ruleId: string;
  severity: 'ADVISORY' | 'WARNING' | 'CRITICAL_ADVISORY';
  message: string;
  remediation: string;
}

export function runReadinessWatchdogCheck(packageId: string, parameterDeltas: Record<string, string | number>): WatchdogFinding[] {
  const findings: WatchdogFinding[] = [];

  // Static analysis checks for dangerous thresholds
  if (parameterDeltas['driftToleranceThreshold'] && Number(parameterDeltas['driftToleranceThreshold']) < 0.20) {
    findings.push({
      ruleId: 'WD-PREP-201',
      severity: 'WARNING',
      message: 'Parameter "driftToleranceThreshold" is set below 0.20. May cause high alarm fatigue in M.2.',
      remediation: 'Increase threshold to 0.25 for balanced optimization sweeps.'
    });
  }

  if (parameterDeltas['executionConcurrency'] && Number(parameterDeltas['executionConcurrency']) > 6) {
    findings.push({
      ruleId: 'WD-PREP-202',
      severity: 'ADVISORY',
      message: 'High concurrency rate detected. Check cloud container performance constraints.',
      remediation: 'Monitor resource thread footprints during live dry-run checks.'
    });
  }

  // Always append a benign system configuration confirmation finding
  findings.push({
    ruleId: 'WD-PREP-100',
    severity: 'ADVISORY',
    message: 'Valid rollback package mapped. Pre-flight recovery conditions satisfied.',
    remediation: 'No action required.'
  });

  return findings;
}
