/**
 * @file procurement-manager.ts
 * @description Enterprise Procurement Manager for EAOS v2.
 * Administers vendor relations, purchasing orders, contract agreements, enterprise assets, and inventory requests.
 *
 * @architecture Enterprise Business Operating Layer
 * @cohesion High - Focused on vendor tracking, purchase requisitions, and contract approvals.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface Vendor {
  id: string;
  name: string;
  serviceCategory: string;
  contractStatus: 'ACTIVE' | 'PENDING_REVIEW' | 'EXPIRED';
}

export interface PurchaseRequest {
  id: string;
  vendorId: string;
  itemDescription: string;
  amount: number;
  status: 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'FULFILLED';
  requestedBy: string;
  createdAt: Date;
}

export class ProcurementManager {
  private static instance: ProcurementManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private vendors: Map<string, Vendor> = new Map();
  private requests: Map<string, PurchaseRequest> = new Map();

  private constructor() {
    this.seedDefaultProcurement();
  }

  public static getInstance(): ProcurementManager {
    if (!ProcurementManager.instance) {
      ProcurementManager.instance = new ProcurementManager();
    }
    return ProcurementManager.instance;
  }

  private seedDefaultProcurement(): void {
    this.vendors.set('ven-01', {
      id: 'ven-01',
      name: 'Google Cloud Infrastructure Services',
      serviceCategory: 'Cloud Compute & Storage',
      contractStatus: 'ACTIVE'
    });
  }

  /**
   * Submits a purchase or inventory requisition request.
   */
  public async createPurchaseRequest(vendorId: string, itemDescription: string, amount: number, requestedBy: string): Promise<PurchaseRequest> {
    const req: PurchaseRequest = {
      id: `preq-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      vendorId,
      itemDescription,
      amount,
      status: 'SUBMITTED',
      requestedBy,
      createdAt: new Date()
    };

    this.requests.set(req.id, req);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'procurement.request.created',
        source: 'procurement-manager',
        payload: { requestId: req.id, vendorId, itemDescription, amount, requestedBy }
      })
    );

    return req;
  }

  /**
   * Approves a procurement contract or purchase order.
   */
  public async approveContract(requestId: string): Promise<boolean> {
    const req = this.requests.get(requestId);
    if (!req) return false;

    req.status = 'APPROVED';
    this.requests.set(requestId, req);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'procurement.contract.approved',
        source: 'procurement-manager',
        payload: { requestId, vendorId: req.vendorId, amount: req.amount }
      })
    );

    return true;
  }

  public getPurchaseRequest(id: string): PurchaseRequest | null {
    return this.requests.get(id) || null;
  }

  public listVendors(): Vendor[] {
    return Array.from(this.vendors.values());
  }

  public listRequests(): PurchaseRequest[] {
    return Array.from(this.requests.values());
  }
}
