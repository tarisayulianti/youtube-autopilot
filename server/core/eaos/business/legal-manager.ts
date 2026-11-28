/**
 * @file legal-manager.ts
 * @description Enterprise Legal & Compliance Manager for EAOS v2.
 * Oversees legal contracts, legal review approvals, regulatory documentation, and legal risk assessments.
 *
 * @architecture Enterprise Business Operating Layer
 * @cohesion High - Focused on contract terms review, legal approvals, liability risks, and regulatory compliance.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface LegalContract {
  id: string;
  title: string;
  counterparty: string;
  jurisdiction: string;
  status: 'DRAFT' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'EXECUTED';
  riskRating: 'LOW' | 'MEDIUM' | 'HIGH';
  reviewedBy?: string;
  reviewedAt?: Date;
}

export class LegalManager {
  private static instance: LegalManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private contracts: Map<string, LegalContract> = new Map();

  private constructor() {
    this.seedDefaultContracts();
  }

  public static getInstance(): LegalManager {
    if (!LegalManager.instance) {
      LegalManager.instance = new LegalManager();
    }
    return LegalManager.instance;
  }

  private seedDefaultContracts(): void {
    this.contracts.set('leg-con-01', {
      id: 'leg-con-01',
      title: 'Master Services Agreement - Global Enterprise License',
      counterparty: 'Acme Enterprise Global',
      jurisdiction: 'Delaware, USA',
      status: 'APPROVED',
      riskRating: 'LOW',
      reviewedBy: 'Chief Legal Counsel',
      reviewedAt: new Date()
    });
  }

  /**
   * Submits a legal contract for formal review.
   */
  public submitContract(title: string, counterparty: string, jurisdiction = 'Delaware, USA'): LegalContract {
    const contract: LegalContract = {
      id: `leg-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      title,
      counterparty,
      jurisdiction,
      status: 'UNDER_REVIEW',
      riskRating: 'MEDIUM'
    };

    this.contracts.set(contract.id, contract);
    return contract;
  }

  /**
   * Reviews and approves or rejects a legal contract.
   */
  public async reviewContract(contractId: string, approved: boolean, reviewer: string, riskRating: LegalContract['riskRating'] = 'LOW'): Promise<LegalContract | null> {
    const contract = this.contracts.get(contractId);
    if (!contract) return null;

    contract.status = approved ? 'APPROVED' : 'REJECTED';
    contract.riskRating = riskRating;
    contract.reviewedBy = reviewer;
    contract.reviewedAt = new Date();
    this.contracts.set(contractId, contract);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'legal.contract.reviewed',
        source: 'legal-manager',
        payload: { contractId, title: contract.title, status: contract.status, riskRating: contract.riskRating, reviewer }
      })
    );

    return contract;
  }

  public getContract(id: string): LegalContract | null {
    return this.contracts.get(id) || null;
  }

  public listContracts(): LegalContract[] {
    return Array.from(this.contracts.values());
  }
}
