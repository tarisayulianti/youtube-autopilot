/**
 * @file tenant-repository.ts
 * @description EAOS v2 Tenant Persistence Abstraction.
 * Decouples business logic from direct database writes with the Repository Pattern.
 *
 * @architecture Enterprise SaaS Operating System
 * @cohesion High - Strictly maps tenant persistence operations.
 * @coupling Low - Communicates using decoupled structures and event dispatchers.
 */

import fs from 'fs';
import path from 'path';
import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type SubscriptionTier = 'free' | 'growth' | 'enterprise' | 'custom';
export type TenantStatus = 'active' | 'suspended' | 'archived' | 'deleted';

export interface Tenant {
  id: string;
  name: string;
  organizationProfile: {
    domain?: string;
    industry?: string;
    size?: number;
    billingEmail?: string;
    [key: string]: any;
  };
  subscriptionTier: SubscriptionTier;
  status: TenantStatus;
  region: string;
  timezone: string;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITenantRepository {
  findById(id: string): Promise<Tenant | null>;
  findAll(): Promise<Tenant[]>;
  save(tenant: Tenant): Promise<Tenant>;
  delete(id: string): Promise<boolean>;
}

export class TenantRepository implements ITenantRepository {
  private static instance: TenantRepository;
  private filePath: string;
  private dataDir: string;
  private dispatcher: EventDispatcher;

  constructor(dispatcher: EventDispatcher = EventDispatcher.getInstance()) {
    this.dataDir = path.join(process.cwd(), 'data');
    this.filePath = path.join(this.dataDir, 'tenants_db.json');
    this.dispatcher = dispatcher;
    this.ensureFileExists();
  }

  public static getInstance(): TenantRepository {
    if (!TenantRepository.instance) {
      TenantRepository.instance = new TenantRepository();
    }
    return TenantRepository.instance;
  }

  private ensureFileExists(): void {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
    if (!fs.existsSync(this.filePath)) {
      this.writeToDisk([]);
    }
  }

  private readFromDisk(): Tenant[] {
    try {
      if (!fs.existsSync(this.filePath)) {
        return [];
      }
      const content = fs.readFileSync(this.filePath, 'utf-8');
      const data = JSON.parse(content);
      return data.map((t: any) => ({
        ...t,
        createdAt: new Date(t.createdAt),
        updatedAt: new Date(t.updatedAt)
      }));
    } catch (err) {
      console.error('[TenantRepository] Failed to read tenants database:', err);
      return [];
    }
  }

  private writeToDisk(tenants: Tenant[]): void {
    const tempPath = this.filePath + '.tmp';
    const backupPath = this.filePath + '.bak';
    try {
      if (fs.existsSync(this.filePath)) {
        fs.copyFileSync(this.filePath, backupPath);
      }
      fs.writeFileSync(tempPath, JSON.stringify(tenants, null, 2), 'utf-8');
      fs.renameSync(tempPath, this.filePath);
    } catch (err) {
      console.error('[TenantRepository] Failed to write tenants database, rolling back:', err);
      if (fs.existsSync(backupPath)) {
        fs.copyFileSync(backupPath, this.filePath);
      }
    }
  }

  public async findById(id: string): Promise<Tenant | null> {
    const tenants = this.readFromDisk();
    const tenant = tenants.find(t => t.id === id);
    return tenant ? { ...tenant } : null;
  }

  public async findAll(): Promise<Tenant[]> {
    return this.readFromDisk();
  }

  public async save(tenant: Tenant): Promise<Tenant> {
    const tenants = this.readFromDisk();
    const index = tenants.findIndex(t => t.id === tenant.id);

    const updatedTenant = {
      ...tenant,
      updatedAt: new Date()
    };

    if (index !== -1) {
      tenants[index] = updatedTenant;
    } else {
      tenants.push(updatedTenant);
    }

    this.writeToDisk(tenants);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'tenant.repository.saved',
      source: 'tenant-repository',
      payload: { tenantId: tenant.id, status: tenant.status }
    }));

    return updatedTenant;
  }

  public async delete(id: string): Promise<boolean> {
    const tenants = this.readFromDisk();
    const origLength = tenants.length;
    const filtered = tenants.filter(t => t.id !== id);

    if (filtered.length !== origLength) {
      this.writeToDisk(filtered);
      await this.dispatcher.publish(createEnterpriseEvent({
        type: 'tenant.repository.deleted',
        source: 'tenant-repository',
        payload: { tenantId: id }
      }));
      return true;
    }

    return false;
  }
}
