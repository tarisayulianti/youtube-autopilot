/**
 * @file tax-manager.ts
 * @description Enterprise Tax Manager for EAOS v2.
 * Administers corporate tax compliance, VAT, GST, Sales Tax, Withholding tax rules, calculations, and reporting.
 *
 * @architecture Enterprise Financial ERP Layer
 * @cohesion High - Focused on jurisdiction tax rates, itemized tax computations, and regulatory filing support.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type TaxType = 'VAT' | 'GST' | 'SALES_TAX' | 'CORPORATE_TAX' | 'WITHHOLDING';

export interface TaxRule {
  id: string;
  jurisdiction: string;
  type: TaxType;
  ratePct: number;
  active: boolean;
}

export interface TaxCalculationResult {
  jurisdiction: string;
  type: TaxType;
  taxableAmount: number;
  ratePct: number;
  taxAmount: number;
}

export class TaxManager {
  private static instance: TaxManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private taxRules: Map<string, TaxRule> = new Map();

  private constructor() {
    this.seedDefaultTaxRules();
  }

  public static getInstance(): TaxManager {
    if (!TaxManager.instance) {
      TaxManager.instance = new TaxManager();
    }
    return TaxManager.instance;
  }

  private seedDefaultTaxRules(): void {
    this.taxRules.set('tax-vat-us', { id: 'tax-vat-us', jurisdiction: 'US-DELAWARE', type: 'CORPORATE_TAX', ratePct: 8.7, active: true });
    this.taxRules.set('tax-vat-eu', { id: 'tax-vat-eu', jurisdiction: 'EU-GLOBAL', type: 'VAT', ratePct: 20.0, active: true });
    this.taxRules.set('tax-gst-sg', { id: 'tax-gst-sg', jurisdiction: 'SINGAPORE', type: 'GST', ratePct: 9.0, active: true });
  }

  /**
   * Computes tax liability for a given amount and jurisdiction.
   */
  public async calculateTax(amount: number, jurisdiction = 'US-DELAWARE', taxType: TaxType = 'CORPORATE_TAX'): Promise<TaxCalculationResult> {
    const matchingRule = Array.from(this.taxRules.values()).find(
      r => r.jurisdiction === jurisdiction && r.type === taxType && r.active
    ) || { ratePct: 10.0 };

    const taxAmount = (amount * matchingRule.ratePct) / 100;

    const result: TaxCalculationResult = {
      jurisdiction,
      type: taxType,
      taxableAmount: amount,
      ratePct: matchingRule.ratePct,
      taxAmount
    };

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'finance.tax.calculated',
        source: 'tax-manager',
        payload: { jurisdiction, taxType, taxableAmount: amount, taxAmount, ratePct: matchingRule.ratePct }
      })
    );

    return result;
  }

  public listRules(): TaxRule[] {
    return Array.from(this.taxRules.values());
  }
}
