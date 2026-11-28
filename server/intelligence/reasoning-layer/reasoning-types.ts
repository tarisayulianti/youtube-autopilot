/**
 * @file reasoning-types.ts
 * @description Interfaces for the Causal Reasoning Engine & Strategic Hypothesis Testing Layer.
 */

export interface CausalHypothesis {
  id: string;
  name: string;
  description: string;
  conditionMetric: string;
  conditionOperator: ">" | "<" | "=" | ">=" | "<=";
  threshold: number;
  observedValue: number;
  likelihoodScore: number; // 0 to 100
  status: "VALIDATED" | "REFUTED" | "INCONCLUSIVE";
  evidenceText: string;
}

export interface CausalEvidenceChain {
  id: string;
  causeMetric: string;
  causeValue: number;
  effectMetric: string;
  effectValue: number;
  correlationStrength: number; // -1.0 to 1.0
  causalConfidencePct: number; // 0 to 100
  timeLagHours: number;
  reasoningMechanism: string;
}

export interface ReasoningNode {
  key: string;
  label: string;
  category: "FINANCIAL" | "MARKETING" | "INFRASTRUCTURE" | "SECURITY" | "PRODUCT";
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "HEALTHY";
  currentValue: number;
  unit: string;
  rootCauses: string[];
  downstreamImpacts: string[];
}

export interface InferenceTree {
  id: string;
  primaryNode: ReasoningNode;
  evidenceChains: CausalEvidenceChain[];
  overallConfidencePct: number;
  narrativeSummary: string;
}

export interface ExecutiveReasoningResult {
  timestamp: string;
  trees: InferenceTree[];
  hypotheses: CausalHypothesis[];
  overallReasoningConfidence: number;
  criticalInferenceCount: number;
  summaryText: string;
}
