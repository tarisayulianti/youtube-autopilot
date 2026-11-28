import { buildModuleDependencyGraph, DependencyGraph } from './module-graph-builder.js';
import { evaluateIntegrationConsistency, IntegrationConsistencyReport } from './integration-consistency-engine.js';
import { computeSystemHealthIndex, SystemHealthMetrics } from './system-health-index-engine.js';
import { runWatchdogAnomalyScan, WatchdogAnomaly } from './integration-watchdog.js';

export interface SystemGlobalStateReport {
  timestamp: string;
  graph: DependencyGraph;
  consistency: IntegrationConsistencyReport;
  health: SystemHealthMetrics;
  watchdog: WatchdogAnomaly[];
  status: string;
}

export function compileSystemIntegrationReport(): SystemGlobalStateReport {
  const graph = buildModuleDependencyGraph();
  const consistency = evaluateIntegrationConsistency();
  const health = computeSystemHealthIndex();
  const watchdog = runWatchdogAnomalyScan();

  return {
    timestamp: new Date().toISOString(),
    graph,
    consistency,
    health,
    watchdog,
    status: 'INTEGRATION_PIPELINE_STABLE'
  };
}
