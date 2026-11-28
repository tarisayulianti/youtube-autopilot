/**
 * @file rbac-engine.ts
 * @description Role-Based Access Control (RBAC) permissions verification engine.
 */

export type PlatformRole = "SUPER_ADMIN" | "CEO" | "OPERATOR" | "ANALYST" | "VIEWER" | "API_CLIENT";

export type SecurityPermission =
  | "publish_video"
  | "delete_video"
  | "regenerate_assets"
  | "modify_strategy"
  | "approve_budget"
  | "export_reports"
  | "manage_users"
  | "manage_api_keys"
  | "execute_readiness_scan"
  | "trigger_backup"
  | "manage_secrets"
  | "view_analytics";

const ROLE_PERMISSIONS_MAP: Record<PlatformRole, SecurityPermission[]> = {
  SUPER_ADMIN: [
    "publish_video",
    "delete_video",
    "regenerate_assets",
    "modify_strategy",
    "approve_budget",
    "export_reports",
    "manage_users",
    "manage_api_keys",
    "execute_readiness_scan",
    "trigger_backup",
    "manage_secrets",
    "view_analytics"
  ],
  CEO: [
    "publish_video",
    "regenerate_assets",
    "modify_strategy",
    "approve_budget",
    "export_reports",
    "execute_readiness_scan",
    "view_analytics"
  ],
  OPERATOR: [
    "publish_video",
    "regenerate_assets",
    "export_reports",
    "view_analytics"
  ],
  ANALYST: [
    "export_reports",
    "view_analytics"
  ],
  VIEWER: [
    "view_analytics"
  ],
  API_CLIENT: [
    "publish_video",
    "export_reports",
    "view_analytics"
  ]
};

class RBACEngine {
  private static instance: RBACEngine;

  private constructor() {}

  public static getInstance(): RBACEngine {
    if (!RBACEngine.instance) {
      RBACEngine.instance = new RBACEngine();
    }
    return RBACEngine.instance;
  }

  public hasPermission(role: PlatformRole, permission: SecurityPermission): boolean {
    const granted = ROLE_PERMISSIONS_MAP[role] || [];
    return granted.includes(permission);
  }

  public getRolePermissions(role: PlatformRole): SecurityPermission[] {
    return ROLE_PERMISSIONS_MAP[role] || [];
  }

  public getAllRoles(): PlatformRole[] {
    return ["SUPER_ADMIN", "CEO", "OPERATOR", "ANALYST", "VIEWER", "API_CLIENT"];
  }
}

export const rbacEngine = RBACEngine.getInstance();
