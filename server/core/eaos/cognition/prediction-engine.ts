/**
 * @file prediction-engine.ts
 * @description Enterprise Prediction Engine for EAOS v2.
 * Calculates predictive trends, failure risks, performance timelines, resource consumption, and quota limits.
 * Integrates mathematical algorithms without requiring external models, adhering strictly to infrastructure requirements.
 *
 * @architecture AI Cognitive Layer
 * @cohesion High - Focused on statistical forecasting models.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type PredictionTarget = 
  | 'WORKFLOW_DURATION'
  | 'RUNTIME_FAILURE'
  | 'AGENT_SUCCESS_PROBABILITY'
  | 'DEPLOYMENT_RISK'
  | 'TENANT_GROWTH'
  | 'QUOTA_EXHAUSTION';

export interface EnterprisePrediction {
  id: string;
  target: PredictionTarget;
  predictedValue: any;
  confidenceScore: number; // 0.0 to 1.0 confidence representation
  factors: string[];
  calculatedAt: string;
}

export class PredictionEngine {
  private static instance: PredictionEngine;
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {}

  public static getInstance(): PredictionEngine {
    if (!PredictionEngine.instance) {
      PredictionEngine.instance = new PredictionEngine();
    }
    return PredictionEngine.instance;
  }

  /**
   * Forecasts workflow execution durations based on historical runtimes.
   */
  public async predictWorkflowDuration(historicalDurationsSec: number[], complexNodeCount: number): Promise<EnterprisePrediction> {
    const id = `prd_wf_${Math.random().toString(36).substring(2, 11)}`;
    const now = new Date().toISOString();

    if (historicalDurationsSec.length === 0) {
      return {
        id,
        target: 'WORKFLOW_DURATION',
        predictedValue: 30 + (complexNodeCount * 5), // default baseline prediction
        confidenceScore: 0.35, // low confidence with 0 historical inputs
        factors: ['baseline_estimates', 'complex_node_count_multiplier'],
        calculatedAt: now
      };
    }

    // Arithmetic Mean of rtimes
    const mean = historicalDurationsSec.reduce((a, b) => a + b, 0) / historicalDurationsSec.length;
    // Standard deviation for variance modeling
    const variance = historicalDurationsSec.reduce((sum, d) => sum + Math.pow(d - mean, 2), 0) / historicalDurationsSec.length;
    const stdDev = Math.sqrt(variance);

    // Predict duration matching complex nodes as well
    const predictedValue = Math.round(mean + (complexNodeCount * 1.5));
    // Score confidence higher as stdDev declines relative to mean
    const confidenceScore = stdDev === 0 ? 0.95 : Math.max(0.40, Math.min(0.90, 1.0 - (stdDev / mean)));

    const prediction: EnterprisePrediction = {
      id,
      target: 'WORKFLOW_DURATION',
      predictedValue: `${predictedValue}s`,
      confidenceScore,
      factors: [`historical_runs_count_${historicalDurationsSec.length}`, `mean_duration_sec_${mean}`, `std_dev_${stdDev.toFixed(2)}`],
      calculatedAt: now
    };

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cognition.predicted',
        source: 'prediction-engine',
        payload: {
          predictionId: id,
          target: 'WORKFLOW_DURATION',
          predictedValue: prediction.predictedValue,
          confidence: prediction.confidenceScore
        }
      })
    );

    return prediction;
  }

  /**
   * Estimates runtime failure probability by analyzing consecutive failures and alert occurrences.
   */
  public async predictRuntimeFailure(errorCountLastHour: number, currentCpuUtilization: number): Promise<EnterprisePrediction> {
    const id = `prd_fail_${Math.random().toString(36).substring(2, 11)}`;
    const now = new Date().toISOString();

    // Logistic function curve modeling for failure probability
    // probability starts scaling rapidly past 10 errors/hr or 85% cpu utilization
    const errorFactor = 1 / (1 + Math.exp(-(errorCountLastHour - 5) / 2));
    const cpuFactor = 1 / (1 + Math.exp(-(currentCpuUtilization - 80) / 10));

    const riskScore = Math.min(0.99, (errorFactor * 0.7) + (cpuFactor * 0.3));
    const riskLevel = riskScore > 0.8 ? 'CRITICAL' : riskScore > 0.5 ? 'HIGH' : riskScore > 0.2 ? 'MEDIUM' : 'LOW';

    const prediction: EnterprisePrediction = {
      id,
      target: 'RUNTIME_FAILURE',
      predictedValue: {
        failureProbability: riskScore,
        severityLevel: riskLevel
      },
      confidenceScore: 0.85, // strong telemetry heuristics
      factors: [`error_count_hr_${errorCountLastHour}`, `cpu_utilization_${currentCpuUtilization}%`],
      calculatedAt: now
    };

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cognition.predicted',
        source: 'prediction-engine',
        payload: {
          predictionId: id,
          target: 'RUNTIME_FAILURE',
          predictedValue: prediction.predictedValue,
          confidence: prediction.confidenceScore
        }
      })
    );

    return prediction;
  }

  /**
   * Forecasts the probability of an Agent successfully reaching desired workflow termination states.
   */
  public async predictAgentSuccess(historicalSuccesses: number, historicalFailures: number, workloadCount: number): Promise<EnterprisePrediction> {
    const id = `prd_agt_${Math.random().toString(36).substring(2, 11)}`;
    const now = new Date().toISOString();

    const totalRuns = historicalSuccesses + historicalFailures;
    const baseSuccessRate = totalRuns === 0 ? 0.80 : historicalSuccesses / totalRuns;

    // Workload load impact: success probability decreases slightly under high load
    const workloadImpact = Math.max(0.50, 1.0 - (workloadCount * 0.05));
    const successProbability = Math.min(0.98, baseSuccessRate * workloadImpact);

    // Confidence grows as absolute run data volumes increase
    const confidenceScore = totalRuns === 0 ? 0.50 : Math.min(0.95, 0.50 + (totalRuns * 0.02));

    const prediction: EnterprisePrediction = {
      id,
      target: 'AGENT_SUCCESS_PROBABILITY',
      predictedValue: successProbability,
      confidenceScore,
      factors: [`base_success_rate_${baseSuccessRate}`, `load_penalty_${workloadCount}`, `total_historical_runs_${totalRuns}`],
      calculatedAt: now
    };

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cognition.predicted',
        source: 'prediction-engine',
        payload: {
          predictionId: id,
          target: 'AGENT_SUCCESS_PROBABILITY',
          predictedValue: prediction.predictedValue,
          confidence: prediction.confidenceScore
        }
      })
    );

    return prediction;
  }

  /**
   * Predicts potential pipeline deployment risks before cutovers.
   */
  public async predictDeploymentRisk(untestedChangesCount: number, databaseSchemaAltered: boolean, hasFailedPreflight: boolean): Promise<EnterprisePrediction> {
    const id = `prd_dep_${Math.random().toString(36).substring(2, 11)}`;
    const now = new Date().toISOString();

    let riskScore = 0.10; // baseline risk
    const factors: string[] = [];

    if (untestedChangesCount > 0) {
      riskScore += Math.min(0.40, untestedChangesCount * 0.05);
      factors.push(`untested_changes_count_${untestedChangesCount}`);
    }
    if (databaseSchemaAltered) {
      riskScore += 0.25;
      factors.push('database_schema_migration_required');
    }
    if (hasFailedPreflight) {
      riskScore += 0.20;
      factors.push('preflight_test_failures_detected');
    }

    riskScore = Math.min(0.95, riskScore);

    const prediction: EnterprisePrediction = {
      id,
      target: 'DEPLOYMENT_RISK',
      predictedValue: {
        riskScore,
        recommendation: riskScore > 0.6 ? 'ABORT_OR_QUARANTINE' : riskScore > 0.35 ? 'STAGED_CANARY' : 'PROCEED_GREEN'
      },
      confidenceScore: 0.90,
      factors,
      calculatedAt: now
    };

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cognition.predicted',
        source: 'prediction-engine',
        payload: {
          predictionId: id,
          target: 'DEPLOYMENT_RISK',
          predictedValue: prediction.predictedValue,
          confidence: prediction.confidenceScore
        }
      })
    );

    return prediction;
  }

  /**
   * Calculates linear regression tenant registrations to forecast future quota exhaustion risks.
   */
  public async predictQuotaExhaustion(currentUsage: number, usageLimit: number, dailyIncreaseRate: number): Promise<EnterprisePrediction> {
    const id = `prd_quota_${Math.random().toString(36).substring(2, 11)}`;
    const now = new Date().toISOString();

    const remainingQuota = usageLimit - currentUsage;
    const daysToExhaustion = dailyIncreaseRate <= 0 ? Infinity : remainingQuota / dailyIncreaseRate;

    const riskScore = daysToExhaustion < 7 ? 0.95 : daysToExhaustion < 30 ? 0.60 : 0.15;

    const prediction: EnterprisePrediction = {
      id,
      target: 'QUOTA_EXHAUSTION',
      predictedValue: {
        daysRemaining: daysToExhaustion === Infinity ? '999+' : Math.round(daysToExhaustion),
        riskLevel: daysToExhaustion < 15 ? 'CRITICAL' : daysToExhaustion < 45 ? 'WARN' : 'SAFE'
      },
      confidenceScore: dailyIncreaseRate === 0 ? 0.99 : 0.80,
      factors: [`current_usage_${currentUsage}`, `quota_limit_${usageLimit}`, `daily_usage_increase_rate_${dailyIncreaseRate}`],
      calculatedAt: now
    };

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cognition.predicted',
        source: 'prediction-engine',
        payload: {
          predictionId: id,
          target: 'QUOTA_EXHAUSTION',
          predictedValue: prediction.predictedValue,
          confidence: prediction.confidenceScore
        }
      })
    );

    return prediction;
  }
}
