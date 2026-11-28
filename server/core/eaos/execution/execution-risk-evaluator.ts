/**
 * @file execution-risk-evaluator.ts
 * @description Execution Risk Evaluator for EAOS v2.
 * Calculates multi-dimensional execution risk scores assessing technical, business, financial, and operational risk factors.
 *
 * @architecture Autonomous AI Execution Layer
 * @cohesion High - Focused on composite risk score calculations, risk factor weighting, and risk classification.
 */

export interface RiskFactors {
  technicalRisk: number; // 0-100
  businessRisk: number; // 0-100
  financialRisk: number; // 0-100
  operationalRisk: number; // 0-100
}

export interface RiskEvaluationReport {
  executionId: string;
  compositeRiskScore: number; // 0-100
  riskCategory: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  factors: RiskFactors;
  evaluatedAt: Date;
}

export class ExecutionRiskEvaluator {
  private static instance: ExecutionRiskEvaluator;

  private constructor() {}

  public static getInstance(): ExecutionRiskEvaluator {
    if (!ExecutionRiskEvaluator.instance) {
      ExecutionRiskEvaluator.instance = new ExecutionRiskEvaluator();
    }
    return ExecutionRiskEvaluator.instance;
  }

  /**
   * Evaluates overall risk score for an execution proposal.
   */
  public evaluateRisk(executionId: string, factors: RiskFactors): RiskEvaluationReport {
    const compositeRiskScore = Math.round(
      factors.technicalRisk * 0.25 +
        factors.businessRisk * 0.3 +
        factors.financialRisk * 0.3 +
        factors.operationalRisk * 0.15
    );

    const riskCategory =
      compositeRiskScore > 75
        ? 'CRITICAL'
        : compositeRiskScore > 50
        ? 'HIGH'
        : compositeRiskScore > 25
        ? 'MEDIUM'
        : 'LOW';

    return {
      executionId,
      compositeRiskScore,
      riskCategory,
      factors,
      evaluatedAt: new Date()
    };
  }
}
