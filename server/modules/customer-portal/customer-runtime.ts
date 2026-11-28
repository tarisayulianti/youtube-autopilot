/**
 * SPRINT C9.3 — Enterprise Customer Portal
 * Customer Portal Runtime Daemon
 */

import { portalDb } from "./portal-db";

export class CustomerRuntime {
  private static timer: NodeJS.Timeout | null = null;
  private static isRunning = false;

  public static start(intervalMs: number = 60000) {
    if (this.isRunning) return;
    this.isRunning = true;
    console.log("[CUSTOMER_RUNTIME] Enterprise Customer Portal Runtime Started.");

    this.timer = setInterval(() => {
      this.tick();
    }, intervalMs);

    this.tick();
  }

  public static stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.isRunning = false;
    console.log("[CUSTOMER_RUNTIME] Enterprise Customer Portal Runtime Stopped.");
  }

  public static tick() {
    try {
      // Check for expired invitations
      const invitations = portalDb.getInvitations();
      const now = new Date();
      for (const inv of invitations) {
        if (inv.status === 'pending' && new Date(inv.expiresAt) < now) {
          inv.status = 'expired';
          portalDb.saveInvitation(inv);
        }
      }
    } catch (err: any) {
      console.error("[CUSTOMER_RUNTIME] Error during runtime tick:", err.message);
    }
  }

  public static getStatus() {
    return {
      isRunning: this.isRunning,
      timestamp: new Date().toISOString()
    };
  }
}
