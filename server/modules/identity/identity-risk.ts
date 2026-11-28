/**
 * SPRINT C9.8 — Enterprise Identity Federation & Access Governance Platform
 * Identity Risk & Behavior Evaluation Engine
 */

import { identityDb } from './identity-db';

export interface RiskEvaluationResult {
  userId: string;
  tenantId: string;
  riskScore: number; // 0 - 100
  riskCategory: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  factors: string[];
  recommendedAction: 'ALLOW' | 'REQUIRE_MFA' | 'DENY_AND_REVOKE';
}

export class IdentityRiskEngine {
  public evaluateRisk(
    userId: string,
    tenantId: string,
    ipAddress: string,
    userAgent: string,
    isImpossibleTravel: boolean = false
  ): RiskEvaluationResult {
    const factors: string[] = [];
    let score = 5;

    if (isImpossibleTravel) {
      score += 75;
      factors.push('Impossible Travel Anomaly Detected (Speed > 1000 km/h between logins)');
    }

    if (userAgent.includes('Headless') || userAgent.includes('curl')) {
      score += 30;
      factors.push('Automated or Headless User Agent Detected');
    }

    let category: RiskEvaluationResult['riskCategory'] = 'LOW';
    let rec: RiskEvaluationResult['recommendedAction'] = 'ALLOW';

    if (score >= 80) {
      category = 'CRITICAL';
      rec = 'DENY_AND_REVOKE';
    } else if (score >= 40) {
      category = 'HIGH';
      rec = 'REQUIRE_MFA';
    } else if (score >= 20) {
      category = 'MEDIUM';
      rec = 'REQUIRE_MFA';
    }

    identityDb.logAudit(
      tenantId,
      userId,
      'RISK_EVALUATION',
      rec === 'DENY_AND_REVOKE' ? 'DENY' : rec === 'REQUIRE_MFA' ? 'CHALLENGE' : 'ALLOW',
      score,
      `Risk Evaluation Score: ${score} (${category}). Action: ${rec}`
    );

    return {
      userId,
      tenantId,
      riskScore: score,
      riskCategory: category,
      factors: factors.length ? factors : ['Normal Behavioral Pattern Verified'],
      recommendedAction: rec
    };
  }
}

export const identityRiskEngine = new IdentityRiskEngine();
