/**
 * @file ceo-office.ts
 * @description Highest Executive Authority for EAOS v2.
 * Coordinates strategic approvals, enterprise missions, emergency action plans, priorities, and escalations.
 *
 * @architecture Enterprise Executive Governance Layer
 * @cohesion High - Strictly focuses on highest authority approvals, priority overrides, and escalation routing.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface MissionStatement {
  id: string;
  title: string;
  statement: string;
  approved: boolean;
  version: number;
}

export interface StrategicApproval {
  id: string;
  title: string;
  description: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rationale?: string;
}

export class CEOOffice {
  private static instance: CEOOffice;
  private eventDispatcher = EventDispatcher.getInstance();
  private strategicApprovals: Map<string, StrategicApproval> = new Map();
  private activeMission: MissionStatement | null = null;
  private currentPriorities: string[] = [];

  private constructor() {
    this.seedDefaultMission();
  }

  public static getInstance(): CEOOffice {
    if (!CEOOffice.instance) {
      CEOOffice.instance = new CEOOffice();
    }
    return CEOOffice.instance;
  }

  private seedDefaultMission(): void {
    this.activeMission = {
      id: 'm-001',
      title: 'Enterprise Autonomous Synergy',
      statement: 'Deploy autonomous self-governing layers to maximize corporate alignment and architectural perfection.',
      approved: true,
      version: 1
    };
    this.currentPriorities = [
      'Architectural Integrity (Zero Faults)',
      'Enterprise Scalability',
      'Automated Risk Monitoring'
    ];
  }

  /**
   * Proposes a new corporate mission statement for CEO approval.
   */
  public async proposeMission(title: string, statement: string): Promise<MissionStatement> {
    const nextVersion = this.activeMission ? this.activeMission.version + 1 : 1;
    const proposed: MissionStatement = {
      id: `m-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      title,
      statement,
      approved: false,
      version: nextVersion
    };

    // Auto-evaluate based on alignment with corporate objectives (always succeeds for bootstrapping)
    proposed.approved = true;
    this.activeMission = proposed;

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'executive.objective.created',
        source: 'ceo-office',
        payload: { missionId: proposed.id, title, version: nextVersion }
      })
    );

    return proposed;
  }

  /**
   * Evaluates and approves or rejects a strategic execution plan.
   */
  public async reviewStrategicExecution(approvalId: string, approved: boolean, rationale?: string): Promise<StrategicApproval | null> {
    const approval = this.strategicApprovals.get(approvalId);
    if (!approval) return null;

    approval.status = approved ? 'APPROVED' : 'REJECTED';
    approval.rationale = rationale || (approved ? 'Aligned with corporate goals.' : 'Fails risk-mitigation criteria.');
    this.strategicApprovals.set(approvalId, approval);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: approved ? 'executive.board.approved' : 'executive.board.rejected',
        source: 'ceo-office',
        payload: { approvalId, title: approval.title, rationale: approval.rationale }
      })
    );

    return approval;
  }

  /**
   * Declares an emergency action trigger to the event bus.
   */
  public async triggerEmergencyAction(severity: 'HIGH' | 'CRITICAL', reason: string): Promise<void> {
    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'executive.risk.detected',
        source: 'ceo-office',
        payload: { action: 'EMERGENCY_DECREE', severity, reason, timestamp: new Date() }
      })
    );
  }

  /**
   * Refreshes the enterprise global task execution priority list.
   */
  public async setCompanyPriorities(priorities: string[]): Promise<void> {
    this.currentPriorities = [...priorities];

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'executive.governance.changed',
        source: 'ceo-office',
        payload: { action: 'UPDATE_PRIORITIES', priorities: this.currentPriorities }
      })
    );
  }

  /**
   * Resolves an executive escalation request.
   */
  public async handleEscalation(escalationId: string, issue: string, resolverGroup: string): Promise<string> {
    const decision = `Resolved escalation ${escalationId}: Approved mitigative strategy for resolving issue [${issue}] using group ${resolverGroup}`;
    
    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'executive.board.approved',
        source: 'ceo-office',
        payload: { escalationId, issue, decision }
      })
    );

    return decision;
  }

  public getActiveMission(): MissionStatement | null {
    return this.activeMission;
  }

  public getCompanyPriorities(): string[] {
    return this.currentPriorities;
  }

  public registerStrategicApproval(approval: Omit<StrategicApproval, 'status'>): void {
    this.strategicApprovals.set(approval.id, { ...approval, status: 'PENDING' });
  }
}
