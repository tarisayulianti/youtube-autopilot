/**
 * @file tenant-namespace.ts
 * @description EAOS v2 Tenant Namespace.
 * Generates and validates isolated namespacing boundaries for runtimes, agents, queues, events, memories, cache, logs, and policies.
 *
 * @architecture Enterprise SaaS Operating System
 * @cohesion High - Exclusively focuses on cryptographic/prefix isolating namespace boundaries.
 * @coupling Low - Utilizes static string parsers and TenantContext resolution helpers.
 */

import { TenantContext } from './tenant-context';

export type NamespaceCategory = 'runtime' | 'agent' | 'queue' | 'events' | 'memory' | 'cache' | 'logs' | 'policies';

export class TenantNamespace {
  /**
   * Generates a fully qualified namespaced identifier for a category.
   */
  public static getNamespaceFor(category: NamespaceCategory, key: string, tenantId?: string): string {
    const resolvedTenantId = tenantId || TenantContext.getTenantId();
    return `${resolvedTenantId}:${category}:${key}`;
  }

  /**
   * Parses a namespaced identifier into its constituent components.
   */
  public static parseNamespace(namespacedKey: string): { tenantId: string; category: NamespaceCategory; key: string } {
    const parts = namespacedKey.split(':');
    if (parts.length < 3) {
      throw new Error(`[TenantNamespace] Invalid namespaced identifier: ${namespacedKey}`);
    }
    const tenantId = parts[0];
    const category = parts[1] as NamespaceCategory;
    const key = parts.slice(2).join(':');

    return { tenantId, category, key };
  }

  /**
   * Validates if a namespaced identifier belongs to the requested tenant, preventing cross-tenant visibility leaks.
   */
  public static isAllowed(namespacedKey: string, tenantId?: string): boolean {
    const targetTenantId = tenantId || TenantContext.getTenantId();
    try {
      const parsed = this.parseNamespace(namespacedKey);
      return parsed.tenantId === targetTenantId;
    } catch {
      // If it's not namespaced, allow system fallback or deny
      return false;
    }
  }

  /**
   * Scope-filters an array of namespaced items, keeping only those allowed for the active tenant context.
   */
  public static filterByTenant<T extends { id: string }>(items: T[], tenantId?: string): T[] {
    const targetTenantId = tenantId || TenantContext.getTenantId();
    return items.filter(item => {
      try {
        const parsed = this.parseNamespace(item.id);
        return parsed.tenantId === targetTenantId;
      } catch {
        // Un-namespaced elements belong only to the system root
        return targetTenantId === 'tenant_enterprise_root';
      }
    });
  }
}
