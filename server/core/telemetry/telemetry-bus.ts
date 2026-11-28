/**
 * @file telemetry-bus.ts
 * @description Canonical facade and state controller of the Enterprise Telemetry Bus.
 * Enforces read-only state integrity and manages event stream operations.
 */

import { TelemetryEnvelope } from "../../connectors/core/telemetry-envelope";
import { 
  EnterpriseState, 
  EnterpriseStateAdapter 
} from "../../connectors/normalization/enterprise-state-adapter";
import { StandardNormalizedEntity } from "../../connectors/normalization/entity-mapper";
import { TelemetryDispatcher, TelemetryEventHandler } from "./telemetry-dispatcher";
import { TelemetryOrchestrator } from "./telemetry-orchestrator";
import { EnterpriseStateStore } from "../state/enterprise-state-store";
import { EnterpriseStateSync } from "../state/enterprise-state-sync";
import { isAutonomousEnginesEnabled } from "../../autonomous-engines.js";

export class TelemetryBus {
  private static instance: TelemetryBus | null = null;

  private constructor() {
    // HONESTY (butir 4): audit latar 5-menitan ini DULU autostart begitu
    // TelemetryBus pertama kali di-import/di-instansiasi. Auditnya
    // (TelemetryWatchdog.performStalenessAudit) hanya memindai timestamp
    // in-memory dan menaikkan insiden in-memory — tidak menulis apa pun
    // ke DB dan tidak menghasilkan indikator — jadi autostart-nya tidak
    // berguna saat engine otonom mati, dan intervalnya menahan proses
    // tetap hidup. Sekarang interval hanya jalan bila
    // AUTONOMOUS_ENGINES_ENABLED=1 (flag yang sama dengan kill-switch
    // engine otonom di server/autonomous-engines.ts). Pemanggilan
    // manual TelemetryOrchestrator.runBackgroundAudit() tidak digate:
    // itu tindakan eksplisit, bukan autostart.
    if (isAutonomousEnginesEnabled()) {
      setInterval(() => {
        try {
          TelemetryOrchestrator.runBackgroundAudit();
        } catch (err) {
          console.warn("Background Telemetry Watchdog audit error:", err);
        }
      }, 5 * 60 * 1000); // Audit connector staleness every 5 minutes
    }
  }

  /**
   * Singleton accessor for global system execution.
   */
  public static getInstance(): TelemetryBus {
    if (!TelemetryBus.instance) {
      TelemetryBus.instance = new TelemetryBus();
    }
    return TelemetryBus.instance;
  }

  /**
   * Safe, read-only getter to fetch the current Enterprise State snapshot.
   */
  public getEnterpriseState(): EnterpriseState {
    return EnterpriseStateStore.getInstance().getCurrentState();
  }

  /**
   * Mutates and recalculates the central Enterprise State based on standard entities.
   * Only the Telemetry Bus is permitted to call this method.
   */
  public updateEnterpriseState(entities: StandardNormalizedEntity[]): EnterpriseState {
    const snapshot = EnterpriseStateSync.syncEntities(
      entities,
      "telemetry_bus",
      "Telemetry Bus streaming ingestion merge"
    );
    return snapshot.state;
  }

  /**
   * Ingests a new event from a connector, running it through the complete pipeline.
   */
  public async publish(envelope: TelemetryEnvelope): Promise<TelemetryEnvelope> {
    return await TelemetryOrchestrator.ingest(envelope);
  }

  /**
   * Subscribes a handler to a specific telemetry topic.
   */
  public subscribe(topic: string, handler: TelemetryEventHandler): string {
    return TelemetryDispatcher.subscribe(topic, handler);
  }

  /**
   * Unsubscribes a handler by its subscription ID.
   */
  public unsubscribe(subId: string): boolean {
    return TelemetryDispatcher.unsubscribe(subId);
  }

  /**
   * Broadcasts an event to all generic subscribers.
   */
  public broadcast(envelope: TelemetryEnvelope): void {
    TelemetryDispatcher.broadcast(envelope);
  }

  /**
   * Replays recent history of ingested envelopes.
   */
  public replay(count?: number): TelemetryEnvelope[] {
    return TelemetryDispatcher.replay(count);
  }

  /**
   * Takes an in-memory snapshot of current event buffer states.
   */
  public snapshot(): TelemetryEnvelope[] {
    return TelemetryDispatcher.snapshot();
  }

  /**
   * Utility to reset everything (highly useful for sandbox or testing).
   */
  public clearAllState(): void {
    EnterpriseStateStore.getInstance().resetToBaseline();
    TelemetryDispatcher.clearState();
  }
}
