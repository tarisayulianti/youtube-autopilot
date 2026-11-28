/**
 * @file rbac-manager.ts
 * @description Role-Based Access Control (RBAC) Manager for EAOS v2.
 * Administers enterprise roles, groups, permission inheritances, and delegation mappings.
 *
 * @architecture Security & Governance Layer
 * @cohesion High - Focused on role definitions, permission mapping, and role hierarchy management.
 */

export interface RoleDefinition {
  name: string;
  description: string;
  permissions: string[];
  parentRole?: string;
}

export class RBACManager {
  private static instance: RBACManager;
  private roles: Map<string, RoleDefinition> = new Map();

  private constructor() {
    this.seedDefaultRoles();
  }

  public static getInstance(): RBACManager {
    if (!RBACManager.instance) {
      RBACManager.instance = new RBACManager();
    }
    return RBACManager.instance;
  }

  private seedDefaultRoles(): void {
    const defaults: RoleDefinition[] = [
      {
        name: 'ROLE_SUPER_ADMIN',
        description: 'Unrestricted enterprise super administration',
        permissions: ['*']
      },
      {
        name: 'ROLE_SECURITY_ADMIN',
        description: 'Security policies, keys, and audit management',
        permissions: ['security:*', 'audit:*']
      },
      {
        name: 'ROLE_FINANCE_MANAGER',
        description: 'General ledger, invoices, billing, and financial reports',
        permissions: ['finance:*']
      },
      {
        name: 'ROLE_USER',
        description: 'Standard enterprise application user',
        permissions: ['read:public', 'execute:task']
      }
    ];

    for (const r of defaults) {
      this.roles.set(r.name, r);
    }
  }

  /**
   * Registers a new role definition.
   */
  public addRole(role: RoleDefinition): RoleDefinition {
    this.roles.set(role.name, role);
    return role;
  }

  /**
   * Evaluates if a set of roles grants a specific required permission.
   */
  public hasPermission(userRoles: string[], requiredPermission: string): boolean {
    for (const roleName of userRoles) {
      const role = this.roles.get(roleName);
      if (role) {
        if (role.permissions.includes('*') || role.permissions.includes(requiredPermission)) {
          return true;
        }
        // Wildcard subsystem check (e.g., 'security:*')
        const scope = requiredPermission.split(':')[0];
        if (role.permissions.includes(`${scope}:*`)) {
          return true;
        }
      }
    }
    return false;
  }

  public listRoles(): RoleDefinition[] {
    return Array.from(this.roles.values());
  }
}
