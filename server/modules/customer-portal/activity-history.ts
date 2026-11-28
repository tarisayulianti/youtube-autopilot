/**
 * SPRINT C9.3 — Enterprise Customer Portal
 * Activity History & Audit Log (Append-only, Immutable)
 */

import { portalDb, PortalActivityLog } from "./portal-db";

export class ActivityHistoryEngine {
  public static getLogs(limit: number = 100): PortalActivityLog[] {
    return portalDb.getActivityHistory(limit);
  }

  public static logAction(actor: string, action: string, details: Record<string, any>): PortalActivityLog {
    return portalDb.addActivity(actor, action, details);
  }
}
