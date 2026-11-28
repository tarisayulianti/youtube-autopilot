/**
 * @file execution-approval-manager.ts
 * @description Execution Approval Manager for EAOS v2.
 * Manages autonomous execution approval workflows across automatic policy approval, manager approval, executive approval, and board approval levels.
 *
 * @architecture Autonomous AI Execution Layer
 * @cohesion High - Focused on multi-tier approval routing, threshold-based escalations, and approval event publishing.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type ApprovalTier = 'AUTO' | 'MANAGER' | 'EXECUTIVE' | 'BOARD';
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface ApprovalRequest {
  id: string;
  executionId: string;
  requiredTier: ApprovalTier;
  status: ApprovalStatus;
  approverId?: string;
  requestedAt: Date;
  decidedAt?: Date;
}

export class ExecutionApprovalManager {
  private static instance: ExecutionApprovalManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private approvals: Map<string, ApprovalRequest> = new Map();

  private constructor() {}

  public static getInstance(): ExecutionApprovalManager {
    if (!ExecutionApprovalManager.instance) {
      ExecutionApprovalManager.instance = new ExecutionApprovalManager();
    }
    return ExecutionApprovalManager.instance;
  }

  /**
   * Determines approval tier requirement based on risk and financial impact.
   */
  public determineTier(riskScore: number, financialImpact: number): ApprovalTier {
    if (financialImpact > 500000 || riskScore > 80) return 'BOARD';
    if (financialImpact > 100000 || riskScore > 50) return 'EXECUTIVE';
    if (financialImpact > 10000 || riskScore > 25) return 'MANAGER';
    return 'AUTO';
  }

  /**
   * Processes an approval decision for an execution.
   */
  public async submitDecision(
    executionId: string,
    status: ApprovalStatus,
    approverId = 'SYSTEM_POLICY',
    tier: ApprovalTier = 'AUTO'
  ): Promise<ApprovalRequest> {
    const req: ApprovalRequest = {
      id: `appr-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      executionId,
      requiredTier: tier,
      status,
      approverId,
      requestedAt: new Date(),
      decidedAt: new Date()
    };

    this.approvals.set(executionId, req);

    const eventType = status === 'APPROVED' ? 'execution.approved' : 'execution.rejected';

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: eventType,
        source: 'execution-approval-manager',
        payload: { executionId, status, approverId, tier }
      })
    );

    return req;
  }

  public getApprovalStatus(executionId: string): ApprovalRequest | null {
    return this.approvals.get(executionId) || null;
  }
}
