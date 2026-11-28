/**
 * @file cost-center-manager.ts
 * @description Enterprise Cost Center Manager for EAOS v2.
 * Administers corporate cost centers, business unit operational costs, and shared cost allocations.
 *
 * @architecture Enterprise Financial ERP Layer
 * @cohesion High - Focused on organizational cost centers, cost allocation keys, and expense attribution.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface CostCenter {
  id: string;
  code: string;
  name: string;
  department: string;
  manager: string;
  budgetCap: number;
  currentExpense: number;
  active: boolean;
}

export class CostCenterManager {
  private static instance: CostCenterManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private costCenters: Map<string, CostCenter> = new Map();

  private constructor() {
    this.seedDefaultCostCenters();
  }

  public static getInstance(): CostCenterManager {
    if (!CostCenterManager.instance) {
      CostCenterManager.instance = new CostCenterManager();
    }
    return CostCenterManager.instance;
  }

  private seedDefaultCostCenters(): void {
    const defaults: CostCenter[] = [
      { id: 'cc-eng', code: 'CC-101', name: 'Engineering & R&D', department: 'Engineering', manager: 'VP of Engineering', budgetCap: 2000000, currentExpense: 480000, active: true },
      { id: 'cc-mkt', code: 'CC-201', name: 'Global Marketing', department: 'Marketing', manager: 'Chief Marketing Officer', budgetCap: 800000, currentExpense: 190000, active: true },
      { id: 'cc-ops', code: 'CC-301', name: 'Infrastructure & Cloud Ops', department: 'Operations', manager: 'VP of Operations', budgetCap: 1200000, currentExpense: 310000, active: true }
    ];

    for (const cc of defaults) {
      this.costCenters.set(cc.id, cc);
    }
  }

  /**
   * Registers a new Cost Center.
   */
  public async createCostCenter(code: string, name: string, department: string, manager: string, budgetCap: number): Promise<CostCenter> {
    const cc: CostCenter = {
      id: `cc-${department.toLowerCase()}-${code.toLowerCase()}`,
      code,
      name,
      department,
      manager,
      budgetCap,
      currentExpense: 0,
      active: true
    };

    this.costCenters.set(cc.id, cc);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'finance.ledger.posted',
        source: 'cost-center-manager',
        payload: { action: 'COST_CENTER_CREATED', costCenterId: cc.id, code, name }
      })
    );

    return cc;
  }

  public getCostCenter(id: string): CostCenter | null {
    return this.costCenters.get(id) || null;
  }

  public listCostCenters(): CostCenter[] {
    return Array.from(this.costCenters.values());
  }
}
