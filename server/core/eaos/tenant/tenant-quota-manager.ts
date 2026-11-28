/**
 * @file tenant-quota-manager.ts
 * @description EAOS v2 Tenant Quota Manager.
 * Governs resource limits, active consumption, validations, reservations, and forecasts per tenant.
 *
 * @architecture Enterprise SaaS Operating System
 * @cohesion High - Focused completely on multi-tenant capacity limits and quota reservations.
 * @coupling Low - Publishes threshold warnings and allocation events on EventDispatcher.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface QuotaLimits {
  storage: number;       // bytes
  apiCalls: number;      // count
  workers: number;       // active worker limit
  aiRequests: number;    // count
  renderingJobs: number; // active render jobs limit
  memory: number;        // bytes
  cpu: number;           // cpu shares/units
  runtimeCount: number;  // active runtimes limit
}

export interface QuotaUsage {
  storage: number;
  apiCalls: number;
  workers: number;
  aiRequests: number;
  renderingJobs: number;
  memory: number;
  cpu: number;
  runtimeCount: number;
}

export interface QuotaReservation {
  id: string;
  tenantId: string;
  resource: keyof QuotaLimits;
  amount: number;
  createdAt: Date;
  expiresAt: Date;
}

export class TenantQuotaManager {
  private static instance: TenantQuotaManager;
  private dispatcher: EventDispatcher;

  // Active tenant quotas (In-Memory stores, syncable to DB in production)
  private limits: Map<string, QuotaLimits> = new Map();
  private usage: Map<string, QuotaUsage> = new Map();
  private reservations: Map<string, QuotaReservation> = new Map();

  // Standard Seed Quota Limits per subscription tier
  private readonly defaultLimits: Record<string, QuotaLimits> = {
    free: {
      storage: 1024 * 1024 * 100, // 100 MB
      apiCalls: 1000,
      workers: 2,
      aiRequests: 100,
      renderingJobs: 5,
      memory: 1024 * 1024 * 256,  // 256 MB
      cpu: 1,
      runtimeCount: 1
    },
    growth: {
      storage: 1024 * 1024 * 1024 * 10, // 10 GB
      apiCalls: 50000,
      workers: 10,
      aiRequests: 2500,
      renderingJobs: 50,
      memory: 1024 * 1024 * 1024 * 2,  // 2 GB
      cpu: 4,
      runtimeCount: 5
    },
    enterprise: {
      storage: 1024 * 1024 * 1024 * 500, // 500 GB
      apiCalls: 1000000,
      workers: 50,
      aiRequests: 100000,
      renderingJobs: 1000,
      memory: 1024 * 1024 * 1024 * 32,  // 32 GB
      cpu: 32,
      runtimeCount: 20
    }
  };

  constructor(dispatcher: EventDispatcher = EventDispatcher.getInstance()) {
    this.dispatcher = dispatcher;
    this.seedDefaultLimits();
  }

  public static getInstance(): TenantQuotaManager {
    if (!TenantQuotaManager.instance) {
      TenantQuotaManager.instance = new TenantQuotaManager();
    }
    return TenantQuotaManager.instance;
  }

  /**
   * Initializes default quota mappings
   */
  private seedDefaultLimits(): void {
    const rootId = 'tenant_enterprise_root';
    this.setLimits(rootId, this.defaultLimits.enterprise);
  }

  /**
   * Defines explicit resource quota limits for a tenant.
   */
  public setLimits(tenantId: string, limits: QuotaLimits): void {
    this.limits.set(tenantId, limits);
  }

  /**
   * Gets quota limits for a tenant.
   */
  public getLimits(tenantId: string): QuotaLimits {
    return this.limits.get(tenantId) || this.defaultLimits.free;
  }

  /**
   * Gets usage profile for a tenant.
   */
  public getUsage(tenantId: string): QuotaUsage {
    if (!this.usage.has(tenantId)) {
      this.usage.set(tenantId, {
        storage: 0,
        apiCalls: 0,
        workers: 0,
        aiRequests: 0,
        renderingJobs: 0,
        memory: 0,
        cpu: 0,
        runtimeCount: 0
      });
    }
    return this.usage.get(tenantId)!;
  }

  /**
   * Validates if allocating a resource complies with current limits
   */
  public validateQuota(tenantId: string, resource: keyof QuotaLimits, amount: number): boolean {
    const limits = this.getLimits(tenantId);
    const currentUsage = this.getUsage(tenantId);

    // Calculate active reserved amount of this resource
    let reservedAmount = 0;
    const now = new Date();
    for (const res of this.reservations.values()) {
      if (res.tenantId === tenantId && res.resource === resource && res.expiresAt > now) {
        reservedAmount += res.amount;
      }
    }

    const projectedUsage = currentUsage[resource] + reservedAmount + amount;
    return projectedUsage <= limits[resource];
  }

  /**
   * Reserves resource quota for an operation
   */
  public async reserveQuota(
    tenantId: string,
    resource: keyof QuotaLimits,
    amount: number,
    ttlMs = 60000
  ): Promise<string | null> {
    if (!this.validateQuota(tenantId, resource, amount)) {
      await this.dispatcher.publish(createEnterpriseEvent({
        type: 'tenant.quota.allocation_failed',
        source: 'tenant-quota-manager',
        payload: { tenantId, resource, amount }
      }));
      return null;
    }

    const reservationId = `res_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
    const reservation: QuotaReservation = {
      id: reservationId,
      tenantId,
      resource,
      amount,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + ttlMs)
    };

    this.reservations.set(reservationId, reservation);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'tenant.quota.reserved',
      source: 'tenant-quota-manager',
      payload: { tenantId, reservationId, resource, amount }
    }));

    return reservationId;
  }

  /**
   * Commits and applies a previously reserved quota to active consumption
   */
  public async commitQuota(reservationId: string): Promise<boolean> {
    const res = this.reservations.get(reservationId);
    if (!res || res.expiresAt < new Date()) {
      return false;
    }

    const usage = this.getUsage(res.tenantId);
    usage[res.resource] += res.amount;
    this.usage.set(res.tenantId, usage);

    this.reservations.delete(reservationId);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'tenant.quota.consumed',
      source: 'tenant-quota-manager',
      payload: { tenantId: res.tenantId, resource: res.resource, amount: res.amount }
    }));

    // Trigger Warning Event if consumption exceeds 90% threshold
    const limits = this.getLimits(res.tenantId);
    if (usage[res.resource] > limits[res.resource] * 0.9) {
      await this.dispatcher.publish(createEnterpriseEvent({
        type: 'tenant.quota.threshold_warning',
        source: 'tenant-quota-manager',
        priority: 'high',
        payload: { tenantId: res.tenantId, resource: res.resource, usagePercentage: (usage[res.resource] / limits[res.resource]) * 100 }
      }));
    }

    return true;
  }

  /**
   * Releases resource quota back to the pool
   */
  public async releaseQuota(tenantId: string, resource: keyof QuotaLimits, amount: number): Promise<void> {
    const usage = this.getUsage(tenantId);
    usage[resource] = Math.max(0, usage[resource] - amount);
    this.usage.set(tenantId, usage);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'tenant.quota.released',
      source: 'tenant-quota-manager',
      payload: { tenantId, resource, amountReleased: amount }
    }));
  }

  /**
   * Releases an uncommitted quota reservation
   */
  public releaseReservation(reservationId: string): void {
    this.reservations.delete(reservationId);
  }

  /**
   * Simulates/forecasts future resource exhaustion limits based on active usage velocity and growth factors.
   */
  public forecastQuota(tenantId: string, resource: keyof QuotaLimits, velocityPerDay: number): { daysRemaining: number; dateOfExhaustion: Date } {
    const limits = this.getLimits(tenantId);
    const currentUsage = this.getUsage(tenantId);

    const remaining = limits[resource] - currentUsage[resource];
    if (remaining <= 0) {
      return { daysRemaining: 0, dateOfExhaustion: new Date() };
    }

    if (velocityPerDay <= 0) {
      return { daysRemaining: Infinity, dateOfExhaustion: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365 * 10) }; // 10 Years
    }

    const daysRemaining = remaining / velocityPerDay;
    const dateOfExhaustion = new Date(Date.now() + daysRemaining * 24 * 60 * 60 * 1000);

    return { daysRemaining, dateOfExhaustion };
  }
}
