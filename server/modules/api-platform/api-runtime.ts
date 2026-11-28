/**
 * SPRINT C9.5 — Enterprise Public API Platform & SDK
 * API Runtime Background Daemon
 */

import { apiDb } from "./api-db";

export class ApiRuntime {
  private static timer: NodeJS.Timeout | null = null;
  private static isRunning = false;

  public static start() {
    if (this.isRunning) return;
    this.isRunning = true;
    console.log('[API Runtime] Background Daemon initialized.');

    this.timer = setInterval(() => {
      this.tick();
    }, 60000); // 60s background cycle
  }

  public static stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.isRunning = false;
    console.log('[API Runtime] Background Daemon stopped.');
  }

  private static tick() {
    try {
      // 1. Expire expired API Keys
      const now = new Date();
      const keys = apiDb.getApiKeys();
      keys.forEach(k => {
        if (k.status === 'active' && k.expiresAt && new Date(k.expiresAt) < now) {
          k.status = 'revoked';
          apiDb.saveApiKey(k);
          console.log(`[API Runtime] Auto-revoked expired API key: ${k.id}`);
        }
      });

      // 2. Clear stale failure counts on webhooks if active
      const webhooks = apiDb.getWebhooks();
      webhooks.forEach(w => {
        if (w.status === 'active' && w.failureCount > 0) {
          w.failureCount = 0;
          apiDb.saveWebhook(w);
        }
      });
    } catch (err) {
      console.error('[API Runtime] Tick Error:', err);
    }
  }
}
