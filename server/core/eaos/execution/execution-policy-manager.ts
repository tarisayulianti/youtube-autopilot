/**
 * @file execution-policy-manager.ts
 * @description Execution Policy Manager for EAOS v2.
 * Validates governance rules, compliance frameworks, business constraints, and execution permission policies before execution proceeds.
 *
 * @architecture Autonomous AI Execution Layer
 * @cohesion High - Focused on pre-execution policy verification, governance constraint validation, and compliance checks.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface PolicyValidationRequest {
  executionId: string;
  tenantId: string;
  actionType: string;
  targetDomain: string;
  estimatedFinancialImpact: number;
}

export interface PolicyValidationResult {
  valid: boolean;
  reason: string;
  violatesCompliance: boolean;
  requiresBoardApproval: boolean;
}

export class ExecutionPolicyManager {
  private static instance: ExecutionPolicyManager;
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {}

  public static getInstance(): ExecutionPolicyManager {
    if (!ExecutionPolicyManager.instance) {
      ExecutionPolicyManager.instance = new ExecutionPolicyManager();
    }
    return ExecutionPolicyManager.instance;
  }

  /**
   * Validates execution request against enterprise policies and governance constraints.
   */
  public async validatePolicy(req: PolicyValidationRequest): Promise<PolicyValidationResult> {
    const violatesCompliance = req.actionType.includes('unauthorized') || req.targetDomain === 'forbidden';
    const requiresBoardApproval = req.estimatedFinancialImpact > 500000;

    const valid = !violatesCompliance;
    const reason = violatesCompliance
      ? 'ACTION_TYPE_VIOLATES_ENTERPRISE_GOVERNANCE_POLICY'
      : requiresBoardApproval
      ? 'POLICY_REQUIRES_BOARD_LEVEL_APPROVAL'
      : 'POLICY_VALIDATION_PASSED';

    const result: PolicyValidationResult = {
      valid,
      reason,
      violatesCompliance,
      requiresBoardApproval
    };

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'execution.validated',
        source: 'execution-policy-manager',
        payload: { executionId: req.executionId, tenantId: req.tenantId, valid, reason }
      })
    );

    return result;
  }
}
