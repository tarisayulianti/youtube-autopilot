/**
 * SPRINT C9.2 — Enterprise Billing & Subscription Platform
 * Database & In-Memory Persistence Store
 */

export type PlanTier = 'FREE' | 'STARTER' | 'PRO' | 'BUSINESS' | 'ENTERPRISE' | 'CUSTOM';
export type BillingCycle = 'Monthly' | 'Quarterly' | 'Yearly' | 'Lifetime' | 'Custom';
export type SubscriptionStatus =
  | 'active'
  | 'trialing'
  | 'suspended'
  | 'paused'
  | 'cancelled'
  | 'expired'
  | 'past_due';

export type InvoiceStatus = 'draft' | 'issued' | 'paid' | 'cancelled' | 'refunded' | 'void';
export type PaymentMethodType = 'cash' | 'transfer' | 'stripe' | 'paddle' | 'lemonsqueezy' | 'midtrans' | 'xendit' | 'manual';
export type LicenseType = 'workspace' | 'organization' | 'enterprise' | 'seat' | 'developer' | 'trial';

export interface PlanLimits {
  maxSeats: number;
  maxWorkspaces: number;
  maxStorageGb: number;
  maxAiTokens: number;
  maxVoiceMinutes: number;
  maxImageGen: number;
  maxVideoRender: number;
  maxVideoUploads: number;
  maxKnowledgeGraphNodes: number;
  maxApiCallsPerDay: number;
  maxWorkerHours: number;
  maxBandwidthGb: number;
  maxGpuMinutes: number;
  maxCpuCoreHours: number;
  maxMemoryGbHours: number;
}

export interface Plan {
  id: string;
  name: string;
  tier: PlanTier;
  cycle: BillingCycle;
  priceUSD: number;
  limits: PlanLimits;
  features: string[];
  isActive: boolean;
  createdAt: string;
}

export interface SeatAssignment {
  userId: string;
  userEmail: string;
  role: string;
  assignedAt: string;
}

export interface Subscription {
  id: string;
  organizationId: string;
  tenantId: string;
  workspaceId?: string;
  planId: string;
  planTier: PlanTier;
  cycle: BillingCycle;
  status: SubscriptionStatus;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  trialEnd?: string;
  seats: {
    maxSeats: number;
    usedSeats: number;
    assignments: SeatAssignment[];
  };
  autoRenew: boolean;
  cancelAtPeriodEnd: boolean;
  metadata: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface License {
  id: string;
  licenseKey: string;
  type: LicenseType;
  organizationId: string;
  tenantId: string;
  workspaceId?: string;
  planTier: PlanTier;
  issuedAt: string;
  expiresAt: string;
  maxSeats: number;
  features: string[];
  status: 'active' | 'revoked' | 'expired';
}

export interface InvoiceItem {
  description: string;
  amountUSD: number;
  quantity: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  organizationId: string;
  subscriptionId: string;
  amountDueUSD: number;
  amountPaidUSD: number;
  status: InvoiceStatus;
  items: InvoiceItem[];
  dueDate: string;
  paidAt?: string;
  pdfUrl?: string;
  createdAt: string;
}

export interface PaymentTransaction {
  id: string;
  invoiceId: string;
  organizationId: string;
  amountUSD: number;
  paymentMethod: PaymentMethodType;
  status: 'succeeded' | 'pending' | 'failed' | 'refunded';
  transactionReference: string;
  metadata: Record<string, any>;
  timestamp: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountPercentage: number;
  fixedDiscountUSD: number;
  validUntil: string;
  maxRedemptions: number;
  redemptionCount: number;
  isActive: boolean;
}

export interface UsageMeterData {
  organizationId: string;
  workspaceId: string;
  storageBytes: number;
  aiTokens: number;
  voiceMinutes: number;
  imageGenCount: number;
  videoRenderMinutes: number;
  videoUploadCount: number;
  knowledgeGraphNodes: number;
  apiCallsCount: number;
  workerSeconds: number;
  bandwidthBytes: number;
  gpuSeconds: number;
  cpuSeconds: number;
  memoryByteSeconds: number;
  lastUpdated: string;
}

export interface QuotaLedgerEntry {
  id: string;
  organizationId: string;
  workspaceId: string;
  subscriptionId: string;
  metric: string;
  allocated: number;
  consumed: number;
  remaining: number;
  syncTimestamp: string;
}

export interface LedgerEntry {
  id: string;
  entityId: string;
  action: string;
  details: Record<string, any>;
  timestamp: string;
}

class BillingDatabase {
  private plans: Map<string, Plan> = new Map();
  private subscriptions: Map<string, Subscription> = new Map();
  private licenses: Map<string, License> = new Map();
  private invoices: Map<string, Invoice> = new Map();
  private payments: PaymentTransaction[] = [];
  private coupons: Map<string, Coupon> = new Map();
  private usageMeters: Map<string, UsageMeterData> = new Map();
  private quotaLedger: QuotaLedgerEntry[] = [];
  private ledger: LedgerEntry[] = [];

  constructor() {
    this.seedDefaultData();
  }

  private seedDefaultData() {
    // 1. Seed Default Plans
    const defaultPlans: Plan[] = [
      {
        id: 'plan-free',
        name: 'Developer Free Tier',
        tier: 'FREE',
        cycle: 'Monthly',
        priceUSD: 0,
        limits: {
          maxSeats: 3,
          maxWorkspaces: 1,
          maxStorageGb: 10,
          maxAiTokens: 5000000,
          maxVoiceMinutes: 60,
          maxImageGen: 100,
          maxVideoRender: 30,
          maxVideoUploads: 10,
          maxKnowledgeGraphNodes: 5000,
          maxApiCallsPerDay: 10000,
          maxWorkerHours: 50,
          maxBandwidthGb: 50,
          maxGpuMinutes: 300,
          maxCpuCoreHours: 100,
          maxMemoryGbHours: 200
        },
        features: ['basic_brain', 'standard_agents', 'community_support'],
        isActive: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'plan-pro',
        name: 'Growth & Professional Tier',
        tier: 'PRO',
        cycle: 'Monthly',
        priceUSD: 299,
        limits: {
          maxSeats: 25,
          maxWorkspaces: 10,
          maxStorageGb: 250,
          maxAiTokens: 100000000,
          maxVoiceMinutes: 1000,
          maxImageGen: 2000,
          maxVideoRender: 500,
          maxVideoUploads: 200,
          maxKnowledgeGraphNodes: 100000,
          maxApiCallsPerDay: 500000,
          maxWorkerHours: 1000,
          maxBandwidthGb: 1000,
          maxGpuMinutes: 5000,
          maxCpuCoreHours: 2000,
          maxMemoryGbHours: 5000
        },
        features: ['company_brain', 'evolution_engine', 'decision_engine', 'content_factory', 'priority_support'],
        isActive: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'plan-enterprise',
        name: 'Enterprise Autonomous Suite',
        tier: 'ENTERPRISE',
        cycle: 'Yearly',
        priceUSD: 2499,
        limits: {
          maxSeats: 500,
          maxWorkspaces: 100,
          maxStorageGb: 5000,
          maxAiTokens: 2000000000,
          maxVoiceMinutes: 20000,
          maxImageGen: 50000,
          maxVideoRender: 10000,
          maxVideoUploads: 5000,
          maxKnowledgeGraphNodes: 2500000,
          maxApiCallsPerDay: 10000000,
          maxWorkerHours: 20000,
          maxBandwidthGb: 20000,
          maxGpuMinutes: 100000,
          maxCpuCoreHours: 50000,
          maxMemoryGbHours: 100000
        },
        features: ['full_autonomous_suite', 'unlimited_agents', 'custom_slas', 'dedicated_support', 'multi_region'],
        isActive: true,
        createdAt: new Date().toISOString()
      }
    ];

    for (const p of defaultPlans) {
      this.plans.set(p.id, p);
    }

    // 2. Seed Default Subscriptions
    const sub1: Subscription = {
      id: 'sub-enterprise-alpha',
      organizationId: 'org-enterprise-01',
      tenantId: 'tenant-prod-alpha',
      workspaceId: 'ws-hq-command',
      planId: 'plan-enterprise',
      planTier: 'ENTERPRISE',
      cycle: 'Yearly',
      status: 'active',
      currentPeriodStart: new Date(Date.now() - 30 * 86400000).toISOString(),
      currentPeriodEnd: new Date(Date.now() + 335 * 86400000).toISOString(),
      seats: {
        maxSeats: 500,
        usedSeats: 12,
        assignments: [
          { userId: 'usr-admin-01', userEmail: 'ceo@enterprise-ai.corp', role: 'super_admin', assignedAt: new Date().toISOString() }
        ]
      },
      autoRenew: true,
      cancelAtPeriodEnd: false,
      metadata: { billingContact: 'finance@enterprise-ai.corp' },
      createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.subscriptions.set(sub1.id, sub1);

    // 3. Seed Default Licenses
    const lic1: License = {
      id: 'lic-ent-01',
      licenseKey: 'ENT-SUITE-2026-X892-AIBRAIN',
      type: 'enterprise',
      organizationId: 'org-enterprise-01',
      tenantId: 'tenant-prod-alpha',
      workspaceId: 'ws-hq-command',
      planTier: 'ENTERPRISE',
      issuedAt: new Date(Date.now() - 30 * 86400000).toISOString(),
      expiresAt: new Date(Date.now() + 335 * 86400000).toISOString(),
      maxSeats: 500,
      features: ['company_brain', 'evolution', 'decision', 'content_factory'],
      status: 'active'
    };
    this.licenses.set(lic1.id, lic1);

    // 4. Seed Default Invoice & Payment
    const inv1: Invoice = {
      id: 'inv-2026-001',
      invoiceNumber: 'INV-2026-0801-01',
      organizationId: 'org-enterprise-01',
      subscriptionId: sub1.id,
      amountDueUSD: 2499,
      amountPaidUSD: 2499,
      status: 'paid',
      items: [
        { description: 'Enterprise Autonomous Suite - Annual Subscription', amountUSD: 2499, quantity: 1 }
      ],
      dueDate: new Date(Date.now() - 15 * 86400000).toISOString(),
      paidAt: new Date(Date.now() - 28 * 86400000).toISOString(),
      pdfUrl: '/api/invoices/inv-2026-001/pdf',
      createdAt: new Date(Date.now() - 30 * 86400000).toISOString()
    };
    this.invoices.set(inv1.id, inv1);

    this.payments.push({
      id: 'pay-tx-001',
      invoiceId: inv1.id,
      organizationId: 'org-enterprise-01',
      amountUSD: 2499,
      paymentMethod: 'stripe',
      status: 'succeeded',
      transactionReference: 'ch_3M410029X882910',
      metadata: { gateway: 'stripe_connect' },
      timestamp: new Date(Date.now() - 28 * 86400000).toISOString()
    });

    // 5. Seed Usage Meter
    const usageKey = 'org-enterprise-01:ws-hq-command';
    this.usageMeters.set(usageKey, {
      organizationId: 'org-enterprise-01',
      workspaceId: 'ws-hq-command',
      storageBytes: 128 * 1024 * 1024 * 1024,
      aiTokens: 84500000,
      voiceMinutes: 320,
      imageGenCount: 480,
      videoRenderMinutes: 1420,
      videoUploadCount: 94,
      knowledgeGraphNodes: 18500,
      apiCallsCount: 142000,
      workerSeconds: 86400 * 12,
      bandwidthBytes: 500 * 1024 * 1024 * 1024,
      gpuSeconds: 12000,
      cpuSeconds: 86400 * 4,
      memoryByteSeconds: 1024 * 1024 * 1024 * 86400 * 2,
      lastUpdated: new Date().toISOString()
    });

    this.addLedger('SYSTEM', 'BILLING_INITIALIZED', { status: 'Enterprise Billing & Subscription Platform Ready' });
  }

  // Plans
  public getPlans(): Plan[] {
    return Array.from(this.plans.values());
  }
  public getPlan(id: string): Plan | undefined {
    return this.plans.get(id);
  }
  public savePlan(plan: Plan): Plan {
    this.plans.set(plan.id, plan);
    return plan;
  }

  // Subscriptions
  public getSubscriptions(orgId?: string): Subscription[] {
    const list = Array.from(this.subscriptions.values());
    if (orgId) return list.filter(s => s.organizationId === orgId);
    return list;
  }
  public getSubscription(id: string): Subscription | undefined {
    return this.subscriptions.get(id);
  }
  public saveSubscription(sub: Subscription): Subscription {
    sub.updatedAt = new Date().toISOString();
    this.subscriptions.set(sub.id, sub);
    return sub;
  }

  // Licenses
  public getLicenses(orgId?: string): License[] {
    const list = Array.from(this.licenses.values());
    if (orgId) return list.filter(l => l.organizationId === orgId);
    return list;
  }
  public saveLicense(lic: License): License {
    this.licenses.set(lic.id, lic);
    return lic;
  }

  // Invoices
  public getInvoices(orgId?: string): Invoice[] {
    const list = Array.from(this.invoices.values());
    if (orgId) return list.filter(i => i.organizationId === orgId);
    return list;
  }
  public getInvoice(id: string): Invoice | undefined {
    return this.invoices.get(id);
  }
  public saveInvoice(inv: Invoice): Invoice {
    this.invoices.set(inv.id, inv);
    return inv;
  }

  // Payments
  public getPayments(orgId?: string): PaymentTransaction[] {
    if (orgId) return this.payments.filter(p => p.organizationId === orgId);
    return this.payments;
  }
  public addPayment(payment: PaymentTransaction): PaymentTransaction {
    this.payments.push(payment);
    return payment;
  }

  // Usage Meters
  public getUsageMeter(orgId: string, workspaceId: string): UsageMeterData | undefined {
    return this.usageMeters.get(`${orgId}:${workspaceId}`);
  }
  public saveUsageMeter(data: UsageMeterData): UsageMeterData {
    this.usageMeters.set(`${data.organizationId}:${data.workspaceId}`, data);
    return data;
  }

  // Ledger
  public getLedger(limit: number = 100): LedgerEntry[] {
    return this.ledger.slice(-limit).reverse();
  }
  public addLedger(entityId: string, action: string, details: Record<string, any>): LedgerEntry {
    const entry: LedgerEntry = {
      id: `ldg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      entityId,
      action,
      details,
      timestamp: new Date().toISOString()
    };
    this.ledger.push(entry);
    return entry;
  }
}

export const billingDb = new BillingDatabase();
