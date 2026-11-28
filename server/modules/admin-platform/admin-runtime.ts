/**
 * SPRINT C9.4 — Enterprise Admin Platform
 * Background Runtime Daemon for Admin Operations
 */

import { adminDb } from "./admin-db";

export class AdminRuntime {
  private static timer: NodeJS.Timeout | null = null;
  private static isRunning = false;

  public static start(intervalMs: number = 60000) {
    if (this.isRunning) return;
    this.isRunning = true;
    console.log("[ADMIN_RUNTIME] Master Enterprise Admin Platform Runtime Started.");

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
    console.log("[ADMIN_RUNTIME] Master Enterprise Admin Platform Runtime Stopped.");
  }

  public static tick() {
    try {
      // Auto-expire announcements
      const now = new Date();
      const announcements = adminDb.getAnnouncements();
      for (const ann of announcements) {
        if (ann.expiresAt && new Date(ann.expiresAt) < now && ann.isActive) {
          ann.isActive = false;
          adminDb.saveAnnouncement(ann);
        }
      }
    } catch (err: any) {
      console.error("[ADMIN_RUNTIME] Error during runtime tick:", err.message);
    }
  }

  public static getStatus() {
    return {
      isRunning: this.isRunning,
      timestamp: new Date().toISOString()
    };
  }
}
