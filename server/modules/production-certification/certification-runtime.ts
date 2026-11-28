/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Daemon Background Runtime
 */

import { CertificationEngine } from "./certification-engine";

export class CertificationRuntime {
  private static intervalId: NodeJS.Timeout | null = null;
  private static isRunning = false;

  public static start(): void {
    if (this.isRunning) {
      console.log("[RUNTIME] Production Certification daemon is already active.");
      return;
    }

    this.isRunning = true;
    console.log("[RUNTIME] Production Certification Daemon starting... (60s evaluation interval)");

    // Trigger initial compliance scan immediately on server startup
    try {
      CertificationEngine.triggerCertification();
      console.log("[RUNTIME] Production Certification completed initial auto-validation run successfully.");
    } catch (err) {
      console.error("[RUNTIME] Initial certification validation failure:", err);
    }

    // Set recurring 60s background verification heartbeat
    this.intervalId = setInterval(() => {
      this.tick();
    }, 60000);
  }

  public static stop(): void {
    if (!this.isRunning) {
      return;
    }

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    this.isRunning = false;
    console.log("[RUNTIME] Production Certification Daemon stopped.");
  }

  private static tick(): void {
    try {
      CertificationEngine.triggerCertification();
    } catch (err) {
      console.error("[RUNTIME] Periodic background certification check failed:", err);
    }
  }

  public static getStatus(): { active: boolean; intervalMs: number } {
    return {
      active: this.isRunning,
      intervalMs: 60000
    };
  }
}
