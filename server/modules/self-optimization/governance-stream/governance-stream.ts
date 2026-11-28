import { ingestGovernanceSignals, GovernanceEvent } from './signal-ingestion-engine.js';
import { processGovernanceStream, StreamProcessingPayload } from './governance-stream-processor.js';
import { detectRealtimeDrift, DriftIndicator } from './drift-realtime-detector.js';
import { summarizeGovernanceStream, ExecutiveSummary } from './executive-awareness-engine.js';
import { evaluateStreamFirewall, FirewallMitigation } from './watchdog-stream-firewall.js';

export interface GovernanceStreamReport {
  timestamp: string;
  activeFeed: GovernanceEvent[];
  processingMetrics: StreamProcessingPayload;
  driftIndicators: DriftIndicator[];
  executiveSummary: ExecutiveSummary;
  firewallRules: FirewallMitigation[];
}

/**
 * Compiles the primary aggregate real-time state for the telemetry workspace.
 */
export function compileGovernanceStreamReport(): GovernanceStreamReport {
  const activeFeed = ingestGovernanceSignals();
  const processingMetrics = processGovernanceStream();
  const driftIndicators = detectRealtimeDrift();
  const executiveSummary = summarizeGovernanceStream();
  const firewallRules = evaluateStreamFirewall();

  return {
    timestamp: new Date().toISOString(),
    activeFeed,
    processingMetrics,
    driftIndicators,
    executiveSummary,
    firewallRules
  };
}
