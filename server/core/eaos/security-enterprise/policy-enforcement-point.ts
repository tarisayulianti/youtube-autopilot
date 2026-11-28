/**
 * @file policy-enforcement-point.ts
 * @description Policy Enforcement Point (PEP) for EAOS v2.
 * Intercepts every protected execution operation, validates requests, consults PDP, and enforces authorization decisions.
 *
 * @architecture Security & Governance Layer
 * @cohesion High - Focused on request interception, policy decision querying, and enforcement gatekeeping.
 */

import { PolicyDecisionPoint, DecisionType } from './policy-decision-point';

export interface EnforcementRequest {
  identityId: string;
  tenantId: string;
  action: string;
  resource: string;
  context?: Record<string, unknown>;
}

export interface EnforcementResult {
  allowed: boolean;
  decision: DecisionType;
  reason: string;
  timestamp: Date;
}

export class PolicyEnforcementPoint {
  private static instance: PolicyEnforcementPoint;
  private pdp = PolicyDecisionPoint.getInstance();

  private constructor() {}

  public static getInstance(): PolicyEnforcementPoint {
    if (!PolicyEnforcementPoint.instance) {
      PolicyEnforcementPoint.instance = new PolicyEnforcementPoint();
    }
    return PolicyEnforcementPoint.instance;
  }

  /**
   * Intercepts an execution request and enforces policy decision.
   */
  public async enforce(req: EnforcementRequest): Promise<EnforcementResult> {
    const pdpResponse = await this.pdp.evaluatePolicy({
      identityId: req.identityId,
      tenantId: req.tenantId,
      action: req.action,
      resource: req.resource,
      context: req.context
    });

    const allowed = pdpResponse.decision === 'PERMIT' || pdpResponse.decision === 'PERMIT_WITH_CONDITIONS';

    return {
      allowed,
      decision: pdpResponse.decision,
      reason: pdpResponse.reason,
      timestamp: new Date()
    };
  }
}
