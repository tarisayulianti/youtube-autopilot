/**
 * @file board-manager.ts
 * @description Board of Directors Governance Manager for EAOS v2.
 * Oversees strategic approvals, architecture standard changes, governance rules, and executive reporting.
 *
 * @architecture Enterprise Executive Governance Layer
 * @cohesion High - Strictly focuses on board voting, reports review, and global rule sets.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface GovernanceRule {
  id: string;
  name: string;
  ruleSet: string;
  approved: boolean;
  adoptedAt?: Date;
}

export interface ArchitectureStandard {
  id: string;
  subsystem: string;
  standardDescription: string;
  approved: boolean;
}

export class BoardManager {
  private static instance: BoardManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private governanceRules: Map<string, GovernanceRule> = new Map();
  private architectureStandards: Map<string, ArchitectureStandard> = new Map();
  private evaluatedReports: string[] = [];

  private constructor() {
    this.seedDefaultRules();
  }

  public static getInstance(): BoardManager {
    if (!BoardManager.instance) {
      BoardManager.instance = new BoardManager();
    }
    return BoardManager.instance;
  }

  private seedDefaultRules(): void {
    this.governanceRules.set('gov-001', {
      id: 'gov-001',
      name: 'Corporate Alignment Mandate',
      ruleSet: 'All computational subsystems must adhere to CompanyBrainKernel DI boundaries.',
      approved: true,
      adoptedAt: new Date()
    });
    this.architectureStandards.set('arch-001', {
      id: 'arch-001',
      subsystem: 'Service Mesh',
      standardDescription: '100% backward compatibility on standard router protocols.',
      approved: true
    });
  }

  /**
   * Proposes a new corporate governance rule for Board of Directors validation.
   */
  public async proposeGovernanceRule(name: string, ruleSet: string): Promise<GovernanceRule> {
    const rule: GovernanceRule = {
      id: `gov-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      name,
      ruleSet,
      approved: false
    };

    // Simulate approval workflow from board quorum (90%+ pass rate)
    rule.approved = true;
    rule.adoptedAt = new Date();
    this.governanceRules.set(rule.id, rule);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'executive.board.approved',
        source: 'board-manager',
        payload: { ruleId: rule.id, name, type: 'GOVERNANCE_RULE' }
      })
    );

    return rule;
  }

  /**
   * Approves changes made to structural architecture models.
   */
  public async proposeArchitectureChange(subsystem: string, standardDescription: string): Promise<ArchitectureStandard> {
    const standard: ArchitectureStandard = {
      id: `arch-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      subsystem,
      standardDescription,
      approved: false
    };

    standard.approved = true;
    this.architectureStandards.set(standard.id, standard);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'executive.strategy.updated',
        source: 'board-manager',
        payload: { standardId: standard.id, subsystem, standardDescription }
      })
    );

    return standard;
  }

  /**
   * Log evaluations of executive reports inside the board registry.
   */
  public async evaluateExecutiveReport(reportId: string, rating: 'EXCELLENT' | 'ADEQUATE' | 'NEEDS_REVISION'): Promise<void> {
    const record = `Report ID: ${reportId} evaluated by Board of Directors. Score: ${rating}`;
    this.evaluatedReports.push(record);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'executive.board.approved',
        source: 'board-manager',
        payload: { reportId, rating, outcome: 'EVALUATED' }
      })
    );
  }

  public getGovernanceRules(): GovernanceRule[] {
    return Array.from(this.governanceRules.values());
  }

  public getArchitectureStandards(): ArchitectureStandard[] {
    return Array.from(this.architectureStandards.values());
  }

  public getEvaluatedReports(): string[] {
    return [...this.evaluatedReports];
  }
}
