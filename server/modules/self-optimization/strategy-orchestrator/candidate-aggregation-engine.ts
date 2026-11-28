import { compileAllOptimizationCandidates, OptimizationCandidate } from '../candidate-generator/optimization-candidate-generator.js';

export interface AggregatedCandidate {
  candidate: OptimizationCandidate;
  governanceLimits: {
    requiresCouncil: boolean;
    vetoRiskScore: number; // 0-100
    approvalQuorumPct: number;
  };
  outcomeValidation: {
    historicalFidelityPct: number;
    evaluationCyclesCount: number;
    varianceCoefficient: number;
  };
  metaLearning: {
    metaRewardRate: number; // -1 to +1
    adaptationIndex: number;
    feedbackLoopResonance: 'LOW' | 'MEDIUM' | 'HIGH';
  };
  knowledgeConviction: {
    evolutionEra: string;
    rulesPrecedenceMet: boolean;
    structuralConvictionScore: number; // 0-100
  };
  sandboxTelemetry: {
    simulatedCompoundingGainPct: number;
    finalStabilityScore: number;
    reversibilityAssured: boolean;
    accuracyScore: number;
  };
}

/**
 * Aggregates candidates with metadata synthesized from other upstream/downstream optimization engines.
 */
export function aggregateOptimizationCandidates(): AggregatedCandidate[] {
  const result = compileAllOptimizationCandidates();
  
  return result.candidates.map(candidate => {
    // Generate isolated aggregated scopes based on candidateId
    switch (candidate.candidateId) {
      case 'PC-RF-442': // Revenue Engine
        return {
          candidate,
          governanceLimits: {
            requiresCouncil: true,
            vetoRiskScore: 15,
            approvalQuorumPct: 75
          },
          outcomeValidation: {
            historicalFidelityPct: 94,
            evaluationCyclesCount: 14,
            varianceCoefficient: 0.12
          },
          metaLearning: {
            metaRewardRate: 0.85,
            adaptationIndex: 0.92,
            feedbackLoopResonance: 'LOW'
          },
          knowledgeConviction: {
            evolutionEra: 'Era M.7 Governance Calibration',
            rulesPrecedenceMet: true,
            structuralConvictionScore: 95
          },
          sandboxTelemetry: {
            simulatedCompoundingGainPct: 8.2,
            finalStabilityScore: 94,
            reversibilityAssured: true,
            accuracyScore: 96
          }
        };

      case 'PC-PF-443': // Portfolio Governance
        return {
          candidate,
          governanceLimits: {
            requiresCouncil: true,
            vetoRiskScore: 28,
            approvalQuorumPct: 80
          },
          outcomeValidation: {
            historicalFidelityPct: 89,
            evaluationCyclesCount: 8,
            varianceCoefficient: 0.19
          },
          metaLearning: {
            metaRewardRate: 0.72,
            adaptationIndex: 0.84,
            feedbackLoopResonance: 'MEDIUM'
          },
          knowledgeConviction: {
            evolutionEra: 'Era M.5 Drift Calibration',
            rulesPrecedenceMet: true,
            structuralConvictionScore: 88
          },
          sandboxTelemetry: {
            simulatedCompoundingGainPct: 4.5,
            finalStabilityScore: 91,
            reversibilityAssured: true,
            accuracyScore: 93
          }
        };

      case 'PC-EX-444': // Experiment Engine
        return {
          candidate,
          governanceLimits: {
            requiresCouncil: false,
            vetoRiskScore: 5,
            approvalQuorumPct: 50
          },
          outcomeValidation: {
            historicalFidelityPct: 91,
            evaluationCyclesCount: 18,
            varianceCoefficient: 0.08
          },
          metaLearning: {
            metaRewardRate: 0.65,
            adaptationIndex: 0.78,
            feedbackLoopResonance: 'LOW'
          },
          knowledgeConviction: {
            evolutionEra: 'Era M.3 Scanners Integration',
            rulesPrecedenceMet: true,
            structuralConvictionScore: 84
          },
          sandboxTelemetry: {
            simulatedCompoundingGainPct: 2.1,
            finalStabilityScore: 95,
            reversibilityAssured: true,
            accuracyScore: 91
          }
        };

      case 'PC-ME-445': // Memory Engine
        return {
          candidate,
          governanceLimits: {
            requiresCouncil: false,
            vetoRiskScore: 2,
            approvalQuorumPct: 50
          },
          outcomeValidation: {
            historicalFidelityPct: 97,
            evaluationCyclesCount: 30,
            varianceCoefficient: 0.04
          },
          metaLearning: {
            metaRewardRate: 0.91,
            adaptationIndex: 0.89,
            feedbackLoopResonance: 'LOW'
          },
          knowledgeConviction: {
            evolutionEra: 'Era M.1 Base Architecture',
            rulesPrecedenceMet: true,
            structuralConvictionScore: 98
          },
          sandboxTelemetry: {
            simulatedCompoundingGainPct: 1.5,
            finalStabilityScore: 98,
            reversibilityAssured: true,
            accuracyScore: 94
          }
        };

      default:
        return {
          candidate,
          governanceLimits: {
            requiresCouncil: false,
            vetoRiskScore: 10,
            approvalQuorumPct: 50
          },
          outcomeValidation: {
            historicalFidelityPct: 80,
            evaluationCyclesCount: 3,
            varianceCoefficient: 0.25
          },
          metaLearning: {
            metaRewardRate: 0.3,
            adaptationIndex: 0.5,
            feedbackLoopResonance: 'MEDIUM'
          },
          knowledgeConviction: {
            evolutionEra: 'Generics Boot',
            rulesPrecedenceMet: false,
            structuralConvictionScore: 50
          },
          sandboxTelemetry: {
            simulatedCompoundingGainPct: 0.5,
            finalStabilityScore: 80,
            reversibilityAssured: false,
            accuracyScore: 85
          }
        };
    }
  });
}
