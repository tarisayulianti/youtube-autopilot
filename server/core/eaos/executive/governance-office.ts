/**
 * @file governance-office.ts
 * @description Enterprise Governance Office for EAOS v2.
 * Oversees organizational policies, architectural constraints, and operation standards across all software layers.
 *
 * @architecture Enterprise Executive Governance Layer
 * @cohesion High - Strictly focuses on standard policy compliance reviews, audit checkpoints, and quality validation.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface GovernancePolicy {
  id: string;
  scope: 'ORGANIZATION' | 'ARCHITECTURE' | 'OPERATIONS' | 'EXECUTION';
  rules: string[];
  enforced: boolean;
  lastUpdated: Date;
}

export class GovernanceOffice {
  private static instance: GovernanceOffice;
  private eventDispatcher = EventDispatcher.getInstance();
  private policies: Map<string, GovernancePolicy> = new Map();

  private constructor() {
    this.seedDefaultPolicies();
  }

  public static getInstance(): GovernanceOffice {
    if (!GovernanceOffice.instance) {
      GovernanceOffice.instance = new GovernanceOffice();
    }
    return GovernanceOffice.instance;
  }

  private seedDefaultPolicies(): void {
    this.policies.set('pol-org-01', {
      id: 'pol-org-01',
      scope: 'ORGANIZATION',
      rules: [
        'Every executive node must map to a unique reporting structure.',
        'Budgets must undergo RiskOffice review prior to strategy board approval.'
      ],
      enforced: true,
      lastUpdated: new Date()
    });
    this.policies.set('pol-arch-01', {
      id: 'pol-arch-01',
      scope: 'ARCHITECTURE',
      rules: [
        'All database queries must route through StorageTopologyManager.',
        'Modules cannot instantiate external services directly without Kernel DI resolution.'
      ],
      enforced: true,
      lastUpdated: new Date()
    });
  }

  /**
   * Registers a new corporate governance rule or modifies an existing policy.
   */
  public async upsertPolicy(policy: Omit<GovernancePolicy, 'lastUpdated'>): Promise<GovernancePolicy> {
    const item: GovernancePolicy = {
      ...policy,
      lastUpdated: new Date()
    };

    this.policies.set(item.id, item);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'executive.governance.changed',
        source: 'governance-office',
        payload: { policyId: item.id, scope: item.scope, rulesCount: item.rules.length }
      })
    );

    return item;
  }

  /**
   * Checks if an architectural design or operation violates existing corporate rules.
   */
  public auditCompliance(scope: GovernancePolicy['scope'], designDetails: string): { passes: boolean; errors: string[] } {
    const errors: string[] = [];
    const targets = Array.from(this.policies.values()).filter(p => p.scope === scope && p.enforced);

    for (const policy of targets) {
      for (const rule of policy.rules) {
        // Mock semantic evaluation check (checks for exact negations or invalid patterns)
        if (rule.includes('StorageTopologyManager') && !designDetails.includes('StorageTopologyManager')) {
          errors.push(`Violates rule: "${rule}" - Detail does not reference StorageTopologyManager.`);
        }
        if (rule.includes('Kernel') && designDetails.includes('direct instantiation')) {
          errors.push(`Violates rule: "${rule}" - Detail contains direct instantiation warnings.`);
        }
      }
    }

    return {
      passes: errors.length === 0,
      errors
    };
  }

  public getPolicy(id: string): GovernancePolicy | null {
    return this.policies.get(id) || null;
  }

  public listAllPolicies(): GovernancePolicy[] {
    return Array.from(this.policies.values());
  }
}
