/**
 * SPRINT C10 — Production Release Platform
 * Background Daemon Loop & SRE Lifecycle Manager
 */
import { ReleaseEngine } from "./release-engine";

export class ReleaseRuntime {
  private static intervalId: NodeJS.Timeout | null = null;
  private static isActive = false;

  public static start(intervalMs = 60000): void {
    if (this.isActive) return;
    this.isActive = true;

    console.log("[RELEASE DAEMON] Starting SRE Production Release validation daemon loop...");
    
    // Execute immediate validation pass
    try {
      ReleaseEngine.executeSuite();
    } catch (err) {
      console.error("[RELEASE DAEMON] Failed during initial validation pass:", err);
    }

    this.intervalId = setInterval(() => {
      try {
        ReleaseEngine.executeSuite();
      } catch (err) {
        console.error("[RELEASE DAEMON] Error executing background validation sweep:", err);
      }
    }, intervalMs);
  }

  public static stop(): void {
    if (!this.isActive) return;
    this.isActive = false;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    console.log("[RELEASE DAEMON] Production Release validation daemon stopped.");
  }
}
