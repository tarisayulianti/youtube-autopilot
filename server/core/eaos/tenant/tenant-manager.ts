/**
 * @file tenant-manager.ts
 * @description EAOS v2 Tenant Manager.
 * Registers, activates, suspends, archives, deletes, and restores enterprise tenants.
 *
 * @architecture Enterprise SaaS Operating System
 * @cohesion High - Exclusively coordinates tenant status, creation, and metadata lifecycles.
 * @coupling Low - Leverages TenantRepository for storage and EventDispatcher for messaging.
 */

import { TenantRepository, Tenant, SubscriptionTier, TenantStatus } from './tenant-repository';
import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export class TenantManager {
  private static instance: TenantManager;
  private repository: TenantRepository;
  private dispatcher: EventDispatcher;

  constructor(
    repository: TenantRepository = TenantRepository.getInstance(),
    dispatcher: EventDispatcher = EventDispatcher.getInstance()
  ) {
    this.repository = repository;
    this.dispatcher = dispatcher;
    this.seedDefaultTenant();
  }

  public static getInstance(): TenantManager {
    if (!TenantManager.instance) {
      TenantManager.instance = new TenantManager();
    }
    return TenantManager.instance;
  }

  /**
   * Seeds the default root tenant if not present
   */
  private async seedDefaultTenant(): Promise<void> {
    const rootId = 'tenant_enterprise_root';
    const existing = await this.repository.findById(rootId);
    if (!existing) {
      await this.registerTenant({
        id: rootId,
        name: 'Root Enterprise',
        organizationProfile: {
          domain: 'enterprise.root',
          industry: 'Technology',
          size: 1000,
          billingEmail: 'billing@enterprise.root'
        },
        subscriptionTier: 'enterprise',
        region: 'us-central1',
        timezone: 'UTC',
        metadata: { isSystemRoot: true }
      });
    }
  }

  /**
   * Registers a new tenant
   */
  public async registerTenant(params: {
    id?: string;
    name: string;
    organizationProfile?: Tenant['organizationProfile'];
    subscriptionTier?: SubscriptionTier;
    region?: string;
    timezone?: string;
    metadata?: Record<string, any>;
  }): Promise<Tenant> {
    const id = params.id || `tenant_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
    const now = new Date();

    const tenant: Tenant = {
      id,
      name: params.name,
      organizationProfile: params.organizationProfile || {},
      subscriptionTier: params.subscriptionTier || 'free',
      status: 'active',
      region: params.region || 'us-central1',
      timezone: params.timezone || 'UTC',
      metadata: params.metadata || {},
      createdAt: now,
      updatedAt: now
    };

    const saved = await this.repository.save(tenant);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'tenant.manager.registered',
      source: 'tenant-manager',
      payload: { tenantId: saved.id, name: saved.name }
    }));

    return saved;
  }

  /**
   * Retrieves a tenant by ID
   */
  public async getTenant(id: string): Promise<Tenant | null> {
    return this.repository.findById(id);
  }

  /**
   * Lists all registered tenants
   */
  public async listTenants(): Promise<Tenant[]> {
    return this.repository.findAll();
  }

  /**
   * Updates tenant status and persists changes
   */
  private async updateStatus(id: string, status: TenantStatus, eventType: string): Promise<Tenant | null> {
    const tenant = await this.repository.findById(id);
    if (!tenant) return null;

    tenant.status = status;
    tenant.updatedAt = new Date();
    const saved = await this.repository.save(tenant);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: eventType,
      source: 'tenant-manager',
      payload: { tenantId: id, status }
    }));

    return saved;
  }

  /**
   * Activates a tenant
   */
  public async activateTenant(id: string): Promise<Tenant | null> {
    return this.updateStatus(id, 'active', 'tenant.manager.activated');
  }

  /**
   * Suspends a tenant
   */
  public async suspendTenant(id: string): Promise<Tenant | null> {
    return this.updateStatus(id, 'suspended', 'tenant.manager.suspended');
  }

  /**
   * Archives a tenant
   */
  public async archiveTenant(id: string): Promise<Tenant | null> {
    return this.updateStatus(id, 'archived', 'tenant.manager.archived');
  }

  /**
   * Deletes a tenant (Soft or permanent deletion abstracted)
   */
  public async deleteTenant(id: string): Promise<boolean> {
    const tenant = await this.repository.findById(id);
    if (!tenant) return false;

    // Soft delete status update
    tenant.status = 'deleted';
    tenant.updatedAt = new Date();
    await this.repository.save(tenant);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'tenant.manager.deleted',
      source: 'tenant-manager',
      payload: { tenantId: id }
    }));

    return true;
  }

  /**
   * Restores a deleted or archived tenant back to active status
   */
  public async restoreTenant(id: string): Promise<Tenant | null> {
    return this.updateStatus(id, 'active', 'tenant.manager.restored');
  }
}
