/**
 * @file negotiation-engine.ts
 * @description EAOS v2 Agent Negotiation Engine.
 * Manages proposals, counter-proposals, acceptances, rejections, escalations, and history trails.
 *
 * @architecture Enterprise Autonomous Multi-Agent Platform
 * @cohesion High - Exclusively coordinates structural bid negotiations and status transitions.
 * @coupling Low - Interfaces with the existing AgentDatabase and EventDispatcher.
 */

import { agentDb, AgentNegotiationRecord } from '../../../modules/agent-orchestrator/agent-db';
import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface EnterpriseNegotiationRecord extends AgentNegotiationRecord {
  history: {
    step: number;
    from: string;
    to: string;
    action: "PROPOSE" | "COUNTER_PROPOSE" | "ACCEPT" | "REJECT" | "ESCALATE";
    details: string;
    timestamp: string;
  }[];
  timeoutMs?: number;
  retryCount?: number;
}

export class AgentNegotiationEngine {
  private static instance: AgentNegotiationEngine;
  private db: typeof agentDb;
  private dispatcher: EventDispatcher;

  constructor(
    db: typeof agentDb = agentDb,
    dispatcher: EventDispatcher = EventDispatcher.getInstance()
  ) {
    this.db = db;
    this.dispatcher = dispatcher;
  }

  public static getInstance(): AgentNegotiationEngine {
    if (!AgentNegotiationEngine.instance) {
      AgentNegotiationEngine.instance = new AgentNegotiationEngine();
    }
    return AgentNegotiationEngine.instance;
  }

  /**
   * Starts a negotiation transaction
   */
  public async startNegotiation(params: {
    negotiationId?: string;
    initiatorAgentId: string;
    targetAgentId: string;
    taskId: string;
    details: string;
    timeoutMs?: number;
  }): Promise<EnterpriseNegotiationRecord> {
    const negotiationId = params.negotiationId || `neg_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
    const record: EnterpriseNegotiationRecord = {
      negotiationId,
      initiatorAgentId: params.initiatorAgentId,
      targetAgentId: params.targetAgentId,
      taskId: params.taskId,
      status: 'PROPOSED',
      details: params.details,
      createdAt: new Date().toISOString(),
      timeoutMs: params.timeoutMs,
      retryCount: 0,
      history: [{
        step: 1,
        from: params.initiatorAgentId,
        to: params.targetAgentId,
        action: 'PROPOSE',
        details: params.details,
        timestamp: new Date().toISOString()
      }]
    };

    this.db.negotiations.set(negotiationId, record);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.negotiation.started',
      source: 'negotiation-engine',
      payload: { negotiationId, taskId: params.taskId, initiator: params.initiatorAgentId }
    }));

    return record;
  }

  /**
   * Offers a counter-proposal within the active negotiation
   */
  public async proposeCounter(negotiationId: string, agentId: string, details: string): Promise<boolean> {
    const record = this.db.negotiations.get(negotiationId) as EnterpriseNegotiationRecord;
    if (!record || (record.status !== 'PROPOSED' && record.status !== 'DELEGATED')) return false;

    const from = agentId;
    const to = agentId === record.initiatorAgentId ? record.targetAgentId : record.initiatorAgentId;

    record.details = details;
    record.history.push({
      step: record.history.length + 1,
      from,
      to,
      action: 'COUNTER_PROPOSE',
      details,
      timestamp: new Date().toISOString()
    });

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.negotiation.counter_proposed',
      source: 'negotiation-engine',
      payload: { negotiationId, from, details }
    }));

    return true;
  }

  /**
   * Agrees to the proposal, closing negotiations as accepted
   */
  public async acceptNegotiation(negotiationId: string, agentId: string, details: string): Promise<boolean> {
    const record = this.db.negotiations.get(negotiationId) as EnterpriseNegotiationRecord;
    if (!record || record.status === 'ACCEPTED' || record.status === 'REJECTED') return false;

    const from = agentId;
    const to = agentId === record.initiatorAgentId ? record.targetAgentId : record.initiatorAgentId;

    record.status = 'ACCEPTED';
    record.history.push({
      step: record.history.length + 1,
      from,
      to,
      action: 'ACCEPT',
      details,
      timestamp: new Date().toISOString()
    });

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.negotiation.accepted',
      source: 'negotiation-engine',
      payload: { negotiationId, agentId, details }
    }));

    return true;
  }

  /**
   * Rejects the proposal, closing negotiations as rejected
   */
  public async rejectNegotiation(negotiationId: string, agentId: string, details: string): Promise<boolean> {
    const record = this.db.negotiations.get(negotiationId) as EnterpriseNegotiationRecord;
    if (!record || record.status === 'ACCEPTED' || record.status === 'REJECTED') return false;

    const from = agentId;
    const to = agentId === record.initiatorAgentId ? record.targetAgentId : record.initiatorAgentId;

    record.status = 'REJECTED';
    record.history.push({
      step: record.history.length + 1,
      from,
      to,
      action: 'REJECT',
      details,
      timestamp: new Date().toISOString()
    });

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.negotiation.rejected',
      source: 'negotiation-engine',
      payload: { negotiationId, agentId, details }
    }));

    return true;
  }

  /**
   * Escalates the negotiation to executive overseers (e.g., CEO Agent)
   */
  public async escalateNegotiation(negotiationId: string, agentId: string, details: string): Promise<boolean> {
    const record = this.db.negotiations.get(negotiationId) as EnterpriseNegotiationRecord;
    if (!record || record.status === 'ACCEPTED' || record.status === 'REJECTED') return false;

    record.status = 'ESCALATED';
    record.history.push({
      step: record.history.length + 1,
      from: agentId,
      to: 'agent-ceo',
      action: 'ESCALATE',
      details,
      timestamp: new Date().toISOString()
    });

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.negotiation.escalated',
      source: 'negotiation-engine',
      priority: 'high',
      payload: { negotiationId, escalatedBy: agentId, details }
    }));

    return true;
  }
}
