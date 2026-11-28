/**
 * SPRINT C9.2 — Enterprise Billing & Subscription Platform
 * Trial Engine - Free Evaluation & Conversion Management
 */

import { billingDb } from "./billing-db";
import { SubscriptionEngine } from "./subscription-engine";

export class TrialEngine {
  public static checkAndExpireTrials(): { checked: number; expired: number } {
    const subs = SubscriptionEngine.getAllSubscriptions();
    const now = new Date();
    let checked = 0;
    let expired = 0;

    for (const sub of subs) {
      if (sub.status === 'trialing' && sub.trialEnd) {
        checked++;
        if (new Date(sub.trialEnd) < now) {
          SubscriptionEngine.updateStatus(sub.id, 'expired', 'Free trial period expired');
          expired++;
        }
      }
    }

    return { checked, expired };
  }
}
