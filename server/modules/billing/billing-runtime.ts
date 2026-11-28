/**
 * SPRINT C9.2 — Enterprise Billing & Subscription Platform
 * Billing Runtime - Background Daemon Process & Automatic Cron Ticks
 */

import { TrialEngine } from "./trial-engine";
import { RenewalEngine } from "./renewal-engine";
import { QuotaSyncEngine } from "./quota-sync";
import { SubscriptionEngine } from "./subscription-engine";

export class BillingRuntime {
  private static timer: NodeJS.Timeout | null = null;
  private static isRunning = false;

  public static start(intervalMs: number = 60000) {
    if (this.isRunning) return;
    this.isRunning = true;
    console.log("[BILLING_RUNTIME] Enterprise Billing Runtime Started.");

    this.timer = setInterval(() => {
      this.tick();
    }, intervalMs);

    // Initial tick
    this.tick();
  }

  public static stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.isRunning = false;
    console.log("[BILLING_RUNTIME] Enterprise Billing Runtime Stopped.");
  }

  public static tick() {
    try {
      // 1. Check & Expire Trials
      TrialEngine.checkAndExpireTrials();

      // 2. Process Renewals & Generate Invoices
      RenewalEngine.processUpcomingRenewals();

      // 3. Sync Quotas for Active Subscriptions
      const activeSubs = SubscriptionEngine.getAllSubscriptions().filter(s => s.status === 'active' || s.status === 'trialing');
      for (const sub of activeSubs) {
        if (sub.workspaceId) {
          QuotaSyncEngine.syncWorkspaceQuota(sub.organizationId, sub.workspaceId);
        }
      }
    } catch (err: any) {
      console.error("[BILLING_RUNTIME] Error during runtime tick:", err.message);
    }
  }

  public static getStatus() {
    return {
      isRunning: this.isRunning,
      timestamp: new Date().toISOString()
    };
  }
}
