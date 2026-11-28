/**
 * @file sales-manager.ts
 * @description Enterprise Sales Manager for EAOS v2.
 * Administers sales leads, deal opportunities, quotations, sales pipelines, and revenue velocity metrics.
 *
 * @architecture Enterprise Business Operating Layer
 * @cohesion High - Focused on sales pipeline progression, lead lifecycle, quotations, and revenue tracking.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type DealStage = 'LEAD' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'CLOSED_WON' | 'CLOSED_LOST';

export interface SalesLead {
  id: string;
  companyName: string;
  contactEmail: string;
  estimatedValue: number;
  stage: DealStage;
  assignedAgentId?: string;
  createdAt: Date;
}

export interface Quotation {
  id: string;
  leadId: string;
  amount: number;
  lineItems: Array<{ description: string; unitPrice: number; quantity: number }>;
  approved: boolean;
  issuedAt: Date;
}

export class SalesManager {
  private static instance: SalesManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private leads: Map<string, SalesLead> = new Map();
  private quotations: Map<string, Quotation> = new Map();

  private constructor() {
    this.seedDefaultLeads();
  }

  public static getInstance(): SalesManager {
    if (!SalesManager.instance) {
      SalesManager.instance = new SalesManager();
    }
    return SalesManager.instance;
  }

  private seedDefaultLeads(): void {
    this.leads.set('lead-101', {
      id: 'lead-101',
      companyName: 'Acme Enterprise Global',
      contactEmail: 'procurement@acme.com',
      estimatedValue: 120000,
      stage: 'PROPOSAL',
      createdAt: new Date()
    });
  }

  /**
   * Registers a new sales lead inside the commercial pipeline.
   */
  public async createLead(data: Omit<SalesLead, 'id' | 'stage' | 'createdAt'>): Promise<SalesLead> {
    const lead: SalesLead = {
      ...data,
      id: `lead-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      stage: 'LEAD',
      createdAt: new Date()
    };

    this.leads.set(lead.id, lead);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'sales.lead.created',
        source: 'sales-manager',
        payload: { leadId: lead.id, companyName: lead.companyName, estimatedValue: lead.estimatedValue }
      })
    );

    return lead;
  }

  /**
   * Updates lead stage inside the pipeline.
   */
  public async updateLeadStage(id: string, stage: DealStage): Promise<boolean> {
    const lead = this.leads.get(id);
    if (!lead) return false;

    lead.stage = stage;
    this.leads.set(id, lead);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'sales.pipeline.updated',
        source: 'sales-manager',
        payload: { leadId: id, companyName: lead.companyName, stage, estimatedValue: lead.estimatedValue }
      })
    );

    return true;
  }

  /**
   * Issues a quotation for a deal.
   */
  public createQuotation(leadId: string, lineItems: Array<{ description: string; unitPrice: number; quantity: number }>): Quotation {
    const amount = lineItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const quotation: Quotation = {
      id: `quote-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      leadId,
      amount,
      lineItems,
      approved: true,
      issuedAt: new Date()
    };

    this.quotations.set(quotation.id, quotation);
    return quotation;
  }

  public getTotalPipelineValue(): number {
    return Array.from(this.leads.values())
      .filter(l => l.stage !== 'CLOSED_LOST')
      .reduce((sum, l) => sum + l.estimatedValue, 0);
  }

  public getLead(id: string): SalesLead | null {
    return this.leads.get(id) || null;
  }

  public listLeads(): SalesLead[] {
    return Array.from(this.leads.values());
  }
}
