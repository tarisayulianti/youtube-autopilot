export interface CausalHypothesis {
  id: string;
  causeFactor: string;
  targetEffect: string;
  confidence: number; // 0-100
  supportEvidenceCount: number;
  opposingEvidenceCount: number;
  status: 'checking' | 'validated' | 'rejected' | 'drifted';
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CausalRelationship {
  id: string;
  causeNode: string;
  effectNode: string;
  outcomeNode: string;
  coefficient: number; // probability weighting multiplier (e.g. +18.4% influence)
  pathStrength: number; // 0-100
  isProven: boolean;
  evidenceSources: string[];
}

export interface CausalValidation {
  id: string;
  hypothesisId: string;
  simulationOutcome: 'support' | 'oppose' | 'neutral';
  realOutcome: 'support' | 'oppose' | 'neutral';
  realityValidationOutcome: 'support' | 'oppose' | 'neutral';
  validatedAt: string;
  successRate: number; // 0-100
  remarks: string;
}

export interface CausalScore {
  id: string;
  overallCausalConfidence: number; // 0-100
  overallValidationSuccessRate: number; // 0-100
  driftSeverity: 'None' | 'Low' | 'Medium' | 'High';
  evidenceCount: number;
  temporalStability: number; // 0-100
  timestamp: string;
}

export interface CausalExperiment {
  id: string;
  title: string;
  description: string;
  independentVariable: string;
  dependentVariable: string;
  status: 'pending' | 'running' | 'completed';
  testGroupResults: string;
  controlGroupResults: string;
  pvalue: number; // statistic measure
  causalLinkEstablished: boolean;
  createdAt: string;
}

export interface CausalIntelligenceDB {
  causal_hypotheses: CausalHypothesis[];
  causal_relationships: CausalRelationship[];
  causal_validations: CausalValidation[];
  causal_scores: CausalScore[];
  causal_experiments: CausalExperiment[];
  lastWatchdogRun: string | null;
}
