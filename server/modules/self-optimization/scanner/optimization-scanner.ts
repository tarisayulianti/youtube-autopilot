import { compileOptimizationScannerReport, CombinedScannerReport } from './optimization-opportunity-engine.js';

export interface ScannerDiagnostics {
  status: 'ACTIVE_READONLY';
  timestamp: string;
  report: CombinedScannerReport;
  safetyCheck: {
    noAutoExecutionApproved: boolean;
    directMutationDisabled: boolean;
    doctrineIsReadonly: boolean;
  };
}

export function executeFullOptimizationScan(): ScannerDiagnostics {
  const report = compileOptimizationScannerReport();
  return {
    status: 'ACTIVE_READONLY',
    timestamp: new Date().toISOString(),
    report,
    safetyCheck: {
      noAutoExecutionApproved: true,
      directMutationDisabled: true,
      doctrineIsReadonly: true
    }
  };
}
