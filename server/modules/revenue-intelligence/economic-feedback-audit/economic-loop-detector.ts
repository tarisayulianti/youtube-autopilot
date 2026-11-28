import { auditEconomicEndToEndLoop, EconomicNodeStatus } from './economic-feedback-validator.js';

export interface StructuralAnomaly {
  anomalyId: string;
  type: 'DEAD_END' | 'BROKEN_LOOP' | 'ISOLATED_PATH' | 'TERMINAL_SINK' | 'COSMETIC_DASHBOARD';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  impactDescription: string;
  remediationPath: string;
}

export function detectEconomicLoopAnomalies(): StructuralAnomaly[] {
  const nodes = auditEconomicEndToEndLoop();
  const anomalies: StructuralAnomaly[] = [];

  // 1. Detect Dashboard Syndrome - check if raw revenue data isn't directly updating portfolio allocations
  const portfolioNode = nodes.find(n => n.nodeId === 'node-6-portfolio');
  if (portfolioNode && !portfolioNode.isResponsive) {
    anomalies.push({
      anomalyId: "sa-dashboard-syndrome",
      type: "COSMETIC_DASHBOARD",
      severity: "CRITICAL",
      impactDescription: "Dashboard Syndrome Identified: Revenue metrics display elegant line charts and statistics but fail to update real Portfolio assets without manual trigger intervals.",
      remediationPath: "Activate continuous automated legislative adapter routes with persistent approval votes."
    });
  }

  // 2. Dead End: Memory storage node has low overall contribution rates
  const memoryNode = nodes.find(n => n.nodeId === 'node-9-memory');
  if (memoryNode && memoryNode.measuredEffectValue < 40) {
    anomalies.push({
      anomalyId: "sa-memory-dead-end",
      type: "DEAD_END",
      severity: "HIGH",
      impactDescription: "Loose Outcomes Trace: Strategic decision nodes are logged in-database but fail to build automatic retro-lessons for future generation cycles.",
      remediationPath: "Bridge the executive-memory write handlers with high-fidelity validation state triggers."
    });
  }

  // 3. Isolated Path: Inactive feedback back to parent revenue targets
  const loopbackNode = nodes.find(n => n.nodeId === 'node-12-back-revenue');
  if (loopbackNode && loopbackNode.measuredEffectValue <= 1) {
    anomalies.push({
      anomalyId: "sa-broken-loopback",
      type: "BROKEN_LOOP",
      severity: "HIGH",
      impactDescription: "Broken Loopback Loop: Reallocation output performance is not actively measured down to target CPM changes, isolating historical stats.",
      remediationPath: "Integrate model feedback estimators using predictive simulation runs."
    });
  }

  return anomalies;
}
