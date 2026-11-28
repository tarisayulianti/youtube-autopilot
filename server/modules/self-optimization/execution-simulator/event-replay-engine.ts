export interface SimulatedReplayEvent {
  eventId: string;
  timestamp: string;
  sourceModule: string;
  eventType: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
  message: string;
}

export function generateReplayEvents(): SimulatedReplayEvent[] {
  const baseTime = Date.now() - 3600 * 1000; // 1 hour ago
  return [
    {
      eventId: 'EV-001',
      timestamp: new Date(baseTime).toISOString(),
      sourceModule: 'M.1',
      eventType: 'INFO',
      message: 'Scanner initialized. Analyzing transaction stream...'
    },
    {
      eventId: 'EV-002',
      timestamp: new Date(baseTime + 5000).toISOString(),
      sourceModule: 'M.1',
      eventType: 'SUCCESS',
      message: 'Scanned 15,000 logs. Detected 3 divergence candidates in transaction costs.'
    },
    {
      eventId: 'EV-003',
      timestamp: new Date(baseTime + 12000).toISOString(),
      sourceModule: 'M.2',
      eventType: 'INFO',
      message: 'Analyzing drift characteristics of Divergence Signal #3.'
    },
    {
      eventId: 'EV-004',
      timestamp: new Date(baseTime + 18000).toISOString(),
      sourceModule: 'M.2',
      eventType: 'WARNING',
      message: 'Minor semantic drift threshold crossed (0.24). Alert dispatched.'
    },
    {
      eventId: 'EV-005',
      timestamp: new Date(baseTime + 25000).toISOString(),
      sourceModule: 'M.3',
      eventType: 'INFO',
      message: 'Compiling optimization candidate parameters for Divergence Signal #3.'
    },
    {
      eventId: 'EV-006',
      timestamp: new Date(baseTime + 32000).toISOString(),
      sourceModule: 'M.4',
      eventType: 'SUCCESS',
      message: 'Governance gate approved Candidate M3-D3. Forwarding to validation.'
    },
    {
      eventId: 'EV-007',
      timestamp: new Date(baseTime + 42000).toISOString(),
      sourceModule: 'M.5',
      eventType: 'INFO',
      message: 'Running outcome simulations under multiple macroeconomic projections.'
    },
    {
      eventId: 'EV-008',
      timestamp: new Date(baseTime + 55000).toISOString(),
      sourceModule: 'M.6',
      eventType: 'INFO',
      message: 'Adjusting dynamic model weights. Generalization factor increased.'
    },
    {
      eventId: 'EV-009',
      timestamp: new Date(baseTime + 70000).toISOString(),
      sourceModule: 'M.7',
      eventType: 'SUCCESS',
      message: 'Optimization Council votes collected. Majority consensus verified.'
    },
    {
      eventId: 'EV-010',
      timestamp: new Date(baseTime + 85000).toISOString(),
      sourceModule: 'M.8',
      eventType: 'INFO',
      message: 'Launching Risk Sandbox. Injecting extreme stress tests.'
    },
    {
      eventId: 'EV-011',
      timestamp: new Date(baseTime + 105000).toISOString(),
      sourceModule: 'M.9',
      eventType: 'INFO',
      message: 'Dispatching final approved execution parameters across nodes.'
    },
    {
      eventId: 'EV-012',
      timestamp: new Date(baseTime + 120000).toISOString(),
      sourceModule: 'M.11',
      eventType: 'SUCCESS',
      message: 'Advisory recommendations finalized. Delivering briefing to Executive Gate.'
    },
    {
      eventId: 'EV-013',
      timestamp: new Date(baseTime + 130000).toISOString(),
      sourceModule: 'M.12',
      eventType: 'SUCCESS',
      message: 'Advisory directive approved. Executive signature received.'
    },
    {
      eventId: 'EV-014',
      timestamp: new Date(baseTime + 145000).toISOString(),
      sourceModule: 'M.13',
      eventType: 'INFO',
      message: 'Publishing events to central immutable ledger stream.'
    },
    {
      eventId: 'EV-015',
      timestamp: new Date(baseTime + 160000).toISOString(),
      sourceModule: 'M.14',
      eventType: 'SUCCESS',
      message: 'Memory compact successfully executed. Saved 68% index space.'
    },
    {
      eventId: 'EV-016',
      timestamp: new Date(baseTime + 175000).toISOString(),
      sourceModule: 'M.15',
      eventType: 'SUCCESS',
      message: 'Memory reconciled across secondary state trees. 0 divergence detected.'
    },
    {
      eventId: 'EV-017',
      timestamp: new Date(baseTime + 190000).toISOString(),
      sourceModule: 'M.16',
      eventType: 'SUCCESS',
      message: 'Immutable truth lock locked securely. Stability verified.'
    }
  ];
}
