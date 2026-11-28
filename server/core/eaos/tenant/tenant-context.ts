/**
 * @file tenant-context.ts
 * @description EAOS v2 Tenant Context.
 * Manages thread-safe asynchronous execution contexts per tenant using AsyncLocalStorage.
 *
 * @architecture Enterprise SaaS Operating System
 * @cohesion High - Exclusively preserves request-level tenant parameters with zero leakage.
 * @coupling Low - Free of direct database or networking dependencies.
 */

import { AsyncLocalStorage } from 'async_hooks';

export interface TenantContextPayload {
  tenantId: string;
  organizationId?: string;
  workspaceId?: string;
  environment: 'development' | 'staging' | 'production';
  activeUser?: {
    id: string;
    email: string;
    roles: string[];
  };
  activeRuntime?: string;
  activePolicies: string[];
}

export class TenantContext {
  private static storage = new AsyncLocalStorage<TenantContextPayload>();

  /**
   * Runs a callback function within a specific tenant context.
   */
  public static run<T>(context: TenantContextPayload, callback: () => T): T {
    return this.storage.run(context, callback);
  }

  /**
   * Retrieves the current active tenant context.
   */
  public static getContext(): TenantContextPayload | undefined {
    return this.storage.getStore();
  }

  /**
   * Resolves the current Tenant ID, falling back to safe defaults if unbound.
   */
  public static getTenantId(): string {
    const store = this.storage.getStore();
    return store?.tenantId || 'tenant_enterprise_root';
  }

  /**
   * Resolves the current Organization ID
   */
  public static getOrganizationId(): string | undefined {
    const store = this.storage.getStore();
    return store?.organizationId;
  }

  /**
   * Resolves the current Workspace ID
   */
  public static getWorkspaceId(): string | undefined {
    const store = this.storage.getStore();
    return store?.workspaceId;
  }

  /**
   * Resolves the active environment
   */
  public static getEnvironment(): string {
    const store = this.storage.getStore();
    return store?.environment || 'production';
  }

  /**
   * Resolves the active user
   */
  public static getActiveUser() {
    const store = this.storage.getStore();
    return store?.activeUser;
  }

  /**
   * Resolves the active runtime ID
   */
  public static getActiveRuntime(): string | undefined {
    const store = this.storage.getStore();
    return store?.activeRuntime;
  }

  /**
   * Resolves active policy rules assigned to this context
   */
  public static getActivePolicies(): string[] {
    const store = this.storage.getStore();
    return store?.activePolicies || [];
  }
}
