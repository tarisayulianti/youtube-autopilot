export interface LegislativeRecord {
  proposalId: string;
  agendaItemId: string;
  voteOutcome: 'PASSED' | 'REJECTED' | 'ESCALATED' | 'NO_QUORUM';
  quorumType: 'SIMPLE_MAJORITY' | 'QUALIFIED_MAJORITY' | 'SUPERMAJORITY';
  timestamp: string;
  reasoning: string;
  voteTally: {
    approveCount: number;
    rejectCount: number;
    abstainCount: number;
    escalateCount: number;
  };
}

// In-Memory immutable session records cache
const registry: LegislativeRecord[] = [];

export function getLegislativeRecords(): LegislativeRecord[] {
  // If empty, we seed a default historical archive to demonstrate traceability
  if (registry.length === 0) {
    registry.push(
      {
        proposalId: 'PC-RF-442',
        agendaItemId: 'AGD-PC-RF-442',
        voteOutcome: 'PASSED',
        quorumType: 'SUPERMAJORITY',
        timestamp: '2026-06-21T02:14:00Z',
        reasoning: 'Unanismous backing from strategic & dynamic yield seats. Reallocation frequencies and direct-placement rules demonstrate positive ROI in historical outcome feeds.',
        voteTally: { approveCount: 3, rejectCount: 0, abstainCount: 1, escalateCount: 0 }
      },
      {
        proposalId: 'PC-ME-445',
        agendaItemId: 'AGD-PC-ME-445',
        voteOutcome: 'PASSED',
        quorumType: 'SIMPLE_MAJORITY',
        timestamp: '2026-06-21T02:20:00Z',
        reasoning: 'Uncontested memory synchronization. Index formatting constraints prevent collision loops and semantic decay risks.',
        voteTally: { approveCount: 4, rejectCount: 0, abstainCount: 0, escalateCount: 0 }
      },
      {
        proposalId: 'PC-PF-443',
        agendaItemId: 'AGD-PC-PF-443',
        voteOutcome: 'ESCALATED',
        quorumType: 'SUPERMAJORITY',
        timestamp: '2026-06-21T02:35:00Z',
        reasoning: 'Shortened ROI reallocation limits from 10 days to 2 days are flagged as borderline-high volatility risk by Strategic CEO seat, calling for elevated review.',
        voteTally: { approveCount: 2, rejectCount: 1, abstainCount: 0, escalateCount: 1 }
      }
    );
  }
  return registry;
}

export function registerLegislativeVote(record: LegislativeRecord): boolean {
  // Check for duplication prevention
  const exists = registry.some(r => r.proposalId === record.proposalId && r.timestamp === record.timestamp);
  if (!exists) {
    registry.push(record);
    return true;
  }
  return false;
}

export function clearLegislativeRegistry(): void {
  registry.length = 0;
}
