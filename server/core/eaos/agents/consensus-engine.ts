/**
 * @file consensus-engine.ts
 * @description EAOS v2 Agent Consensus Engine.
 * Manages distributed voting schemes, majority calculations, tie resolutions, and executive override patterns.
 *
 * @architecture Enterprise Autonomous Multi-Agent Platform
 * @cohesion High - Exclusively coordinates vote processing and consensus determinations.
 * @coupling Low - Interfaces with the existing AgentDatabase and EventDispatcher.
 */

import { agentDb, AgentConsensusRecord } from '../../../modules/agent-orchestrator/agent-db';
import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type ConsensusRuleType = 'majority' | 'weighted' | 'unanimous';

export interface EnterpriseConsensusRecord extends AgentConsensusRecord {
  ruleType: ConsensusRuleType;
  confidenceScore?: number;
  voterWeights?: Record<string, number>;
}

export class AgentConsensusEngine {
  private static instance: AgentConsensusEngine;
  private db: typeof agentDb;
  private dispatcher: EventDispatcher;

  constructor(
    db: typeof agentDb = agentDb,
    dispatcher: EventDispatcher = EventDispatcher.getInstance()
  ) {
    this.db = db;
    this.dispatcher = dispatcher;
  }

  public static getInstance(): AgentConsensusEngine {
    if (!AgentConsensusEngine.instance) {
      AgentConsensusEngine.instance = new AgentConsensusEngine();
    }
    return AgentConsensusEngine.instance;
  }

  /**
   * Proposes a new topic for voting and registers consensus metadata
   */
  public async proposeConsensus(params: {
    consensusId?: string;
    topic: string;
    proposal: string;
    ruleType?: ConsensusRuleType;
    voterWeights?: Record<string, number>;
  }): Promise<EnterpriseConsensusRecord> {
    const consensusId = params.consensusId || `con_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
    const record: EnterpriseConsensusRecord = {
      consensusId,
      topic: params.topic,
      proposal: params.proposal,
      votes: {},
      status: 'PENDING',
      resolution: 'Proposal launched. Awaiting votes.',
      ruleType: params.ruleType || 'majority',
      voterWeights: params.voterWeights || {},
      createdAt: new Date().toISOString()
    };

    this.db.consensus.set(consensusId, record);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.consensus.proposed',
      source: 'consensus-engine',
      payload: { consensusId, topic: record.topic }
    }));

    return record;
  }

  /**
   * Casts a vote from an agent onto an active consensus topic
   */
  public async castVote(consensusId: string, agentId: string, vote: 'APPROVE' | 'REJECT'): Promise<boolean> {
    const record = this.db.consensus.get(consensusId) as EnterpriseConsensusRecord;
    if (!record || record.status !== 'PENDING') return false;

    record.votes[agentId] = vote;

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.consensus.vote_cast',
      source: 'consensus-engine',
      payload: { consensusId, agentId, vote }
    }));

    return true;
  }

  /**
   * Evaluates active votes based on the topic's consensus rules
   */
  public async evaluateConsensus(consensusId: string): Promise<EnterpriseConsensusRecord | null> {
    const record = this.db.consensus.get(consensusId) as EnterpriseConsensusRecord;
    if (!record || record.status !== 'PENDING') return null;

    const voters = Object.keys(record.votes);
    if (voters.length === 0) {
      return record;
    }

    let approved = false;
    let confidenceScore = 0;
    const totalVotersCount = voters.length;

    if (record.ruleType === 'unanimous') {
      const allApprove = voters.every(v => record.votes[v] === 'APPROVE');
      approved = allApprove;
      const approveCount = voters.filter(v => record.votes[v] === 'APPROVE').length;
      confidenceScore = (approveCount / totalVotersCount) * 100;
      record.resolution = approved
        ? 'Unanimously approved.'
        : `Rejected. Only ${approveCount} of ${totalVotersCount} approved.`;
    } else if (record.ruleType === 'weighted') {
      let totalWeight = 0;
      let approvedWeight = 0;

      for (const voter of voters) {
        const weight = record.voterWeights?.[voter] ?? 1;
        totalWeight += weight;
        if (record.votes[voter] === 'APPROVE') {
          approvedWeight += weight;
        }
      }

      const ratio = approvedWeight / totalWeight;
      approved = ratio > 0.5;
      confidenceScore = ratio * 100;
      record.resolution = approved
        ? `Approved by weighted decision (${(ratio * 100).toFixed(1)}%).`
        : `Rejected by weighted decision (${(ratio * 100).toFixed(1)}%).`;
    } else {
      // Majority voting
      const approveCount = voters.filter(v => record.votes[v] === 'APPROVE').length;
      const ratio = approveCount / totalVotersCount;
      approved = ratio > 0.5;
      confidenceScore = ratio * 100;

      // Tie resolution logic
      if (ratio === 0.5) {
        const ceoVote = record.votes['agent-ceo'];
        if (ceoVote) {
          approved = ceoVote === 'APPROVE';
          record.resolution = `Majority tie. Resolved by CEO override: ${ceoVote}.`;
        } else {
          approved = false;
          record.resolution = 'Majority tie. No CEO override available, proposal rejected.';
        }
      } else {
        record.resolution = approved
          ? `Approved by majority vote (${approveCount}/${totalVotersCount}).`
          : `Rejected by majority vote (${approveCount}/${totalVotersCount}).`;
      }
    }

    record.status = approved ? 'APPROVED' : 'REJECTED';
    record.confidenceScore = confidenceScore;
    record.resolvedAt = new Date().toISOString();

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.consensus.resolved',
      source: 'consensus-engine',
      payload: { consensusId, status: record.status, confidenceScore, resolution: record.resolution }
    }));

    return record;
  }
}
