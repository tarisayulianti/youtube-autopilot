/**
 * @file graph-history.ts
 * @description Ingests, lists, and audits modification timelines of nodes and relationships.
 */

import { graphDb, GraphHistoryRecord } from "./graph-db";

export class GraphHistoryAuditor {
  /**
   * Retrieves all historical revision events for the entire database ledger
   */
  public static getFullHistory(): GraphHistoryRecord[] {
    return graphDb.history;
  }

  /**
   * Retrieves specific revision changes for a single unique node
   */
  public static getNodeHistory(nodeId: string): GraphHistoryRecord[] {
    return graphDb.history.filter((rec) => rec.nodeId === nodeId);
  }

  /**
   * Appends a custom system history log for external diagnostic auditing
   */
  public static logExternalModification(nodeId: string, actionDesc: string) {
    const record: GraphHistoryRecord = {
      id: `hist-ext-${Date.now()}`,
      nodeId,
      previousVersion: 0,
      newVersion: 0,
      updatedFields: [`EXTERNAL: ${actionDesc}`],
      changedAt: new Date().toISOString(),
    };
    graphDb.history.push(record);
  }
}
