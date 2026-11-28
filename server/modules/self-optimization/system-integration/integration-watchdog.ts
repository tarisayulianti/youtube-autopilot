export interface WatchdogAnomaly {
  anomalyId: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  mismatchType: 'SCHEMA_DRIFT' | 'DEPENDENCY_MISSING' | 'API_CONTRACT_DRIFT';
  message: string;
  affectedModules: string[];
  remediationAdvice: string;
}

export function runWatchdogAnomalyScan(): WatchdogAnomaly[] {
  return [
    {
      anomalyId: 'WD-001',
      severity: 'INFO',
      mismatchType: 'SCHEMA_DRIFT',
      message: 'Minor telemetry payload expansion detected in M.17. No loss of schema structure.',
      affectedModules: ['M.17', 'M.16'],
      remediationAdvice: 'Ensure standard compliance metadata fields are preserved in downstream telemetry collectors.'
    },
    {
      anomalyId: 'WD-002',
      severity: 'INFO',
      mismatchType: 'API_CONTRACT_DRIFT',
      message: 'Dynamic model weight upgrade outputs from M.6 have been streamlined.',
      affectedModules: ['M.6', 'M.7'],
      remediationAdvice: 'Verify vector indices remain in sync with Council ballot definitions.'
    }
  ];
}
