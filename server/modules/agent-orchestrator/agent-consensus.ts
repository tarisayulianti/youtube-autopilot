/**
 * @file agent-consensus.ts
 * @description Consensus and voting protocols for AI agent agreements.
 */

import { agentDb, AgentConsensusRecord, AgentMessage } from "./agent-db";
import { AgentRegistry } from "./agent-registry";

export class AgentConsensus {
  public static initiateProposal(topic: string, proposal: string): AgentConsensusRecord {
    const conId = `con-${Math.random().toString(36).substr(2, 9)}`;
    const record: AgentConsensusRecord = {
      consensusId: conId,
      topic,
      proposal,
      votes: {},
      status: "PENDING",
      resolution: "Proposal initiated. Awaiting agent evaluations.",
      createdAt: new Date().toISOString()
    };

    agentDb.consensus.set(conId, record);

    // Broadcast voting proposal
    agentDb.messages.push({
      messageId: `msg-${Math.random().toString(36).substr(2, 9)}`,
      senderId: "SYSTEM",
      receiverId: "ALL",
      content: `[CONSENSUS REQUIRED]: ${topic} - ${proposal}`,
      type: "VOTE",
      timestamp: new Date().toISOString()
    });

    this.logHistory("SYSTEM", "CONSENSUS_INIT", `Consensus voting proposal started: ${topic}`);
    return record;
  }

  public static castVote(consensusId: string, agentId: string, vote: "APPROVE" | "REJECT"): boolean {
    const record = agentDb.consensus.get(consensusId);
    if (!record || record.status !== "PENDING") return false;

    record.votes[agentId] = vote;

    // Record vote message
    agentDb.messages.push({
      messageId: `msg-${Math.random().toString(36).substr(2, 9)}`,
      senderId: agentId,
      receiverId: "ALL",
      content: `[VOTE CASTED]: Agent '${agentId}' voted ${vote} on proposal: ${consensusId}`,
      type: "VOTE",
      timestamp: new Date().toISOString()
    });

    this.evaluateConsensus(consensusId);
    return true;
  }

  public static forceCEOOverride(consensusId: string, decision: "APPROVED" | "REJECTED", feedback: string): boolean {
    const record = agentDb.consensus.get(consensusId);
    if (!record) return false;

    record.status = decision === "APPROVED" ? "APPROVED" : "REJECTED";
    record.resolution = `CEO OVERRIDE: ${feedback}`;
    record.resolvedAt = new Date().toISOString();

    agentDb.messages.push({
      messageId: `msg-${Math.random().toString(36).substr(2, 9)}`,
      senderId: "agent-ceo",
      receiverId: "ALL",
      content: `[CEO OVERRIDE FORCE-RESOLVED]: Proposal ${consensusId} set to ${record.status}. Remarks: ${feedback}`,
      type: "VOTE",
      timestamp: new Date().toISOString()
    });

    this.logHistory("agent-ceo", "CEO_OVERRIDE", `CEO overrode proposal '${consensusId}' to status '${record.status}'`);
    return true;
  }

  private static evaluateConsensus(consensusId: string): void {
    const record = agentDb.consensus.get(consensusId);
    if (!record || record.status !== "PENDING") return;

    const votesCast = Object.values(record.votes);
    const activeCount = AgentRegistry.listAgents().filter(a => a.status !== "PAUSED").length;

    // Require votes from at least 30% of active agents to determine consensus
    if (votesCast.length >= Math.max(3, Math.floor(activeCount * 0.3))) {
      const approves = votesCast.filter(v => v === "APPROVE").length;
      const total = votesCast.length;

      if (approves / total >= 0.5) {
        record.status = "APPROVED";
        record.resolution = `Autonomous majority consensus reached. (${approves}/${total} approvals).`;
      } else {
        record.status = "REJECTED";
        record.resolution = `Proposal failed to clear majority margin. (${approves}/${total} approvals).`;
      }
      record.resolvedAt = new Date().toISOString();

      agentDb.messages.push({
        messageId: `msg-${Math.random().toString(36).substr(2, 9)}`,
        senderId: "SYSTEM",
        receiverId: "ALL",
        content: `[CONSENSUS COMPLETE]: Proposal ${consensusId} resolved as ${record.status}`,
        type: "VOTE",
        timestamp: new Date().toISOString()
      });
    }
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
