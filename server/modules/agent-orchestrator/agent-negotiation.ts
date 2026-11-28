/**
 * @file agent-negotiation.ts
 * @description Negotiation state controls for agent coordination.
 */

import { agentDb, AgentNegotiationRecord, AgentMessage } from "./agent-db";
import { AgentRegistry } from "./agent-registry";

export class AgentNegotiation {
  public static proposeNegotiation(initiatorId: string, targetId: string, taskId: string, details: string): AgentNegotiationRecord {
    const negId = `neg-${Math.random().toString(36).substr(2, 9)}`;
    const record: AgentNegotiationRecord = {
      negotiationId: negId,
      initiatorAgentId: initiatorId,
      targetAgentId: targetId,
      taskId,
      status: "PROPOSED",
      details,
      createdAt: new Date().toISOString()
    };

    agentDb.negotiations.set(negId, record);

    // Record inter-agent discussion message
    const msg: AgentMessage = {
      messageId: `msg-${Math.random().toString(36).substr(2, 9)}`,
      senderId: initiatorId,
      receiverId: targetId,
      content: `[NEGOTIATION PROPOSAL]: ${details} for task ${taskId}`,
      type: "NEGOTIATION",
      timestamp: new Date().toISOString()
    };
    agentDb.messages.push(msg);

    this.logHistory(initiatorId, "NEGOTIATION_PROPOSED", `Initiated negotiation proposal with target: ${targetId}`);
    return record;
  }

  public static decideNegotiation(negId: string, decision: "ACCEPTED" | "REJECTED" | "DELEGATED" | "ESCALATED", feedback: string): boolean {
    const record = agentDb.negotiations.get(negId);
    if (!record) return false;

    record.status = decision;

    // Record reply message
    const msg: AgentMessage = {
      messageId: `msg-${Math.random().toString(36).substr(2, 9)}`,
      senderId: record.targetAgentId,
      receiverId: record.initiatorAgentId,
      content: `[NEGOTIATION DECISION]: ${decision}. Reason: ${feedback}`,
      type: "NEGOTIATION",
      timestamp: new Date().toISOString()
    };
    agentDb.messages.push(msg);

    this.logHistory(record.targetAgentId, `NEGOTIATION_${decision}`, `Resolved negotiation '${negId}' as ${decision}`);
    return true;
  }

  private static logHistory(agentId: string, event: string, details: string) {
    agentDb.history.push({
      historyId: `hist-${Math.random().toString(36).substr(2, 9)}`,
      agentId,
      event,
      details,
      timestamp: new Date().toISOString()
    });
  }
}
