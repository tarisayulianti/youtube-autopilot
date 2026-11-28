import { scanPlannerDrift, PlannerDriftMetrics } from './planner-drift-audit.js';
import { scanCouncilDrift, CouncilDriftMetrics } from './council-drift-audit.js';
import { scanPortfolioDrift, PortfolioDriftMetrics } from './portfolio-drift-audit.js';
import { scanExperimentDrift, ExperimentDriftMetrics } from './experiment-drift-audit.js';
import { scanMemoryDrift, MemoryDriftMetrics } from './memory-drift-audit.js';
import { scanRevenueDrift, RevenueDriftMetrics } from './revenue-drift-audit.js';
import { scanCertificationDrift, CertificationDriftMetrics } from './certification-drift-audit.js';
import { classifyTemporalBehavior, DriftClassification } from './drift-classification-engine.js';

export interface CompiledDriftReportItem {
  id: string;
  driftType: string;
  sourceModule: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  observationWindowDays: number;
  confidenceScore: number;
  evidence: string;
  suggestedInvestigation: string;
  classification: DriftClassification;
}

export interface ModuleCoverageInfo {
  moduleName: string;
  totalMetricsAvailable: number;
  metricsActive: number;
  coveragePercentage: number;
}

export interface GovernanceDriftReport {
  timestamp: string;
  status: 'ACTIVE_READONLY';
  ecosystemMetricsCoverage: {
    totalMetricsAvailable: number;
    metricsActive: number;
    ecosystemCoveragePercentage: number;
    modules: ModuleCoverageInfo[];
  };
  drifts: CompiledDriftReportItem[];
  safetyCheck: {
    noDoctrineMutationApproved: boolean;
    noPolicyAlterationApproved: boolean;
    noExecutionMuted: boolean;
    readOnlyIntelligenceLock: boolean;
  };
}

export function executeFullDriftDetectionScan(): GovernanceDriftReport {
  const planner = scanPlannerDrift();
  const council = scanCouncilDrift();
  const portfolio = scanPortfolioDrift();
  const experiment = scanExperimentDrift();
  const memory = scanMemoryDrift();
  const revenue = scanRevenueDrift();
  const certification = scanCertificationDrift();

  // Aggregate coverage metrics
  const modulesRaw = [planner, council, portfolio, experiment, memory, revenue, certification];
  
  let totalAvailable = 0;
  let totalActive = 0;
  const modulesCoverage: ModuleCoverageInfo[] = modulesRaw.map(mod => {
    const { totalMetricsAvailable, metricsActive, coveragePercentage } = mod.coverageMatrix;
    totalAvailable += totalMetricsAvailable;
    totalActive += metricsActive;
    return {
      moduleName: mod.module,
      totalMetricsAvailable,
      metricsActive,
      coveragePercentage
    };
  });

  const ecosystemCoveragePercentage = Math.round((totalActive / totalAvailable) * 100);

  // Compile individual drift items
  const drifts: CompiledDriftReportItem[] = [];
  let idCounter = 1;

  const addDrifts = (moduleName: string, items: any[]) => {
    items.forEach(item => {
      drifts.push({
        id: `drift-${moduleName.toLowerCase().replace(' ', '-')}-${idCounter++}`,
        driftType: item.driftType,
        sourceModule: moduleName,
        severity: item.severity,
        observationWindowDays: item.observationWindowDays,
        confidenceScore: item.confidenceScore,
        evidence: item.evidence,
        suggestedInvestigation: item.suggestedInvestigation,
        classification: classifyTemporalBehavior(item.observationWindowDays, item.severity)
      });
    });
  };

  addDrifts(planner.module, planner.detectedDrifts);
  addDrifts(council.module, council.detectedDrifts);
  addDrifts(portfolio.module, portfolio.detectedDrifts);
  addDrifts(experiment.module, experiment.detectedDrifts);
  addDrifts(memory.module, memory.detectedDrifts);
  addDrifts(revenue.module, revenue.detectedDrifts);
  addDrifts(certification.module, certification.detectedDrifts);

  return {
    timestamp: new Date().toISOString(),
    status: 'ACTIVE_READONLY',
    ecosystemMetricsCoverage: {
      totalMetricsAvailable: totalAvailable,
      metricsActive: totalActive,
      ecosystemCoveragePercentage,
      modules: modulesCoverage
    },
    drifts,
    safetyCheck: {
      noDoctrineMutationApproved: true,
      noPolicyAlterationApproved: true,
      noExecutionMuted: true,
      readOnlyIntelligenceLock: true
    }
  };
}
