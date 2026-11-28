export interface RiskScore {
  level: 'LOW' | 'MEDIUM' | 'HIGH';
  scoreValue: number; // 0 to 100
  mitigationProtocol: string;
}

export function evaluateCandidateRisk(proposedState: string, sourceModule: string): RiskScore {
  if (sourceModule === 'Portfolio Governance') {
    return {
      level: 'MEDIUM',
      scoreValue: 48,
      mitigationProtocol: 'Requires double-signature from Executive Council before altering target asset bands.'
    };
  }

  if (proposedState.includes('Doctrine') || proposedState.includes('constitution')) {
    return {
      level: 'HIGH',
      scoreValue: 78,
      mitigationProtocol: 'Strict Doctrine Read-Only lock is active. Can only be outputted as a non-applicable suggestion packet.'
    };
  }

  return {
    level: 'LOW',
    scoreValue: 15,
    mitigationProtocol: 'Safe passive parameter tweak. Sandbox bounds automatically validated against standard timeout tolerances.'
  };
}
