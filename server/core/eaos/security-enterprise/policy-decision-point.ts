/**
 * @file policy-decision-point.ts
 * @description Policy Decision Point (PDP) for EAOS v2.
 * Evaluates enterprise security policies and returns Permit, Deny, Permit With Conditions, or Escalate decisions.
 *
 * @architecture Security & Governance Layer
 * @cohesion High - Focused on policy evaluation logic, decision matrix resolution, and policy update events.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type DecisionType = 'PERMIT' | 'DENY' | 'PERMIT_WITH_CONDITIONS' | 'ESCALATE';

export interface PDPRequest {
  identityId: string;
  tenantId: string;
  action: string;
  resource: string;
  context?: Record<string, unknown>;
}

export interface PDPResponse {
  decision: DecisionType;
  reason: string;
  conditions?: string[];
}

export class PolicyDecisionPoint {
  private static instance: PolicyDecisionPoint;
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {}

  public static getInstance(): PolicyDecisionPoint {
    if (!PolicyDecisionPoint.instance) {
      PolicyDecisionPoint.instance = new PolicyDecisionPoint();
    }
    return PolicyDecisionPoint.instance;
  }

  /**
   * Evaluates security policy rules to determine access decision.
   */
  public async evaluatePolicy(req: PDPRequest): Promise<PDPResponse> {
    if (req.action.startsWith('admin:') && req.identityId.includes('untrusted')) {
      return { decision: 'DENY', reason: 'UNTRUSTED_IDENTITY_ADMIN_ATTEMPT' };
    }

    if (req.action.includes('high-risk')) {
      return {
        decision: 'PERMIT_WITH_CONDITIONS',
        reason: 'HIGH_RISK_ACTION_REQUIRES_MFA',
        conditions: ['REQUIRE_MFA', 'AUDIT_LOG_FULL_PAYLOAD']
      };
    }

    return { decision: 'PERMIT', reason: 'DEFAULT_POLICY_PERMIT' };
  }

  /**
   * Updates or broadcasts policy rule refresh events.
   */
  public async notifyPolicyUpdated(policyId: string, ruleName: string): Promise<void> {
    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'security.policy.updated',
        source: 'policy-decision-point',
        payload: { policyId, ruleName, timestamp: new Date() }
      })
    );
  }
}
