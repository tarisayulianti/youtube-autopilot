/**
 * @file evolution-history.ts
 * @description Helper managing chronological history logging and timelines.
 */

import { evolutionDb, EvolutionHistoryRecord } from "./evolution-db";

export class EvolutionHistoryService {
  public static log(action: EvolutionHistoryRecord["action"], candidateId?: string, description = "") {
    const record: EvolutionHistoryRecord = {
      id: `hist-evo-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      action,
      candidateId,
      description,
      timestamp: new Date().toISOString(),
    };
    evolutionDb.history.unshift(record);
    if (evolutionDb.history.length > 200) {
      evolutionDb.history.length = 200;
    }
  }

  public static getHistory(): EvolutionHistoryRecord[] {
    return evolutionDb.history;
  }
}
