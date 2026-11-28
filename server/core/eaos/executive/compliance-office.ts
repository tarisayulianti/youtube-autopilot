/**
 * @file compliance-office.ts
 * @description Enterprise Compliance Office for EAOS v2.
 * Oversees validation pipelines checking regulatory compliance, operational mandates, and security audit checklists.
 *
 * @architecture Enterprise Executive Governance Layer
 * @cohesion High - Focused on compliance audits, checks, and event-driven logging of failure vectors.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface ComplianceStandard {
  id: string;
  name: string;
  category: 'REGULATORY' | 'SECURITY' | 'OPERATIONAL' | 'AUDIT';
  requiredKeywords: string[];
}

export interface AuditLog {
  targetId: string;
  standardId: string;
  passed: boolean;
  notes: string;
  checkedAt: Date;
}

export class ComplianceOffice {
  private static instance: ComplianceOffice;
  private eventDispatcher = EventDispatcher.getInstance();
  private standards: Map<string, ComplianceStandard> = new Map();
  private auditHistory: AuditLog[] = [];

  private constructor() {
    this.seedDefaultStandards();
  }

  public static getInstance(): ComplianceOffice {
    if (!ComplianceOffice.instance) {
      ComplianceOffice.instance = new ComplianceOffice();
    }
    return ComplianceOffice.instance;
  }

  private seedDefaultStandards(): void {
    this.standards.set('std-sec-01', {
      id: 'std-sec-01',
      name: 'Data Privacy & Encryption Safeguards',
      category: 'SECURITY',
      requiredKeywords: ['encryption', 'tls', 'secure']
    });
    this.standards.set('std-reg-01', {
      id: 'std-reg-01',
      name: 'Corporate Financial Controls',
      category: 'REGULATORY',
      requiredKeywords: ['ledger', 'double-entry', 'audit']
    });
  }

  /**
   * Evaluates compliance against target standards for a system proposal.
   */
  public async verifyProposal(targetId: string, proposalDescription: string): Promise<boolean> {
    const text = proposalDescription.toLowerCase();
    let allPassed = true;
    const failures: string[] = [];

    for (const std of this.standards.values()) {
      const keywordCheck = std.requiredKeywords.every(k => text.includes(k.toLowerCase()));
      
      const log: AuditLog = {
        targetId,
        standardId: std.id,
        passed: keywordCheck,
        notes: keywordCheck 
          ? `Fully satisfied all keywords (${std.requiredKeywords.join(', ')})`
          : `Missing compliance terms from required list: [${std.requiredKeywords.filter(k => !text.includes(k.toLowerCase())).join(', ')}]`,
        checkedAt: new Date()
      };

      this.auditHistory.push(log);

      if (!keywordCheck) {
        allPassed = false;
        failures.push(std.name);
        
        await this.eventDispatcher.publish(
          createEnterpriseEvent({
            type: 'executive.compliance.failed',
            source: 'compliance-office',
            payload: { targetId, standardId: std.id, standardName: std.name, error: log.notes }
          })
        );
      }
    }

    if (allPassed) {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'executive.compliance.passed',
          source: 'compliance-office',
          payload: { targetId, notes: 'Proposal satisfies 100% of checked corporate compliance standards.' }
        })
      );
    }

    return allPassed;
  }

  /**
   * Adds a new compliance mandate.
   */
  public registerStandard(standard: ComplianceStandard): void {
    this.standards.set(standard.id, standard);
  }

  public getAuditLogsForTarget(targetId: string): AuditLog[] {
    return this.auditHistory.filter(l => l.targetId === targetId);
  }

  public getStandards(): ComplianceStandard[] {
    return Array.from(this.standards.values());
  }
}
