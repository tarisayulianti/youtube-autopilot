/**
 * @file agent-message-bus.ts
 * @description Enterprise Autonomous Operating System (EAOS) v2 Agent Communication Layer.
 * Brokers all asynchronous, safe communication between AI agents, maintaining total isolation.
 *
 * @architecture Enterprise Messaging Foundation
 * @cohesion High - Strictly coordinates agent collaboration semantics.
 * @coupling Low - Wraps EventDispatcher to handle message delivery.
 *
 * Purpose:
 *   Removes direct coupling between agent codebases. Every coordination step is fully serializable.
 *
 * Responsibilities:
 *   - Standard direct messaging, broadcast, request/reply.
 *   - Coordinate structural multi-agent Consensus and Negotiation protocols.
 *   - Facilitate task escalations to executive models.
 *
 * Dependencies:
 *   - event-contract.ts
 *   - event-dispatcher.ts
 *   - event-subscriber.ts
 *
 * Lifecycle:
 *   - Standard lifecycle bound to Kernel container.
 *
 * Integration Notes:
 *   - Adapts to AgentOrchestrator without requiring re-writes of agent completion models.
 *
 * Future Extension Notes:
 *   - Distributed gRPC/Websocket clustering for scaling cross-server agents.
 */

import { EnterpriseEvent, createEnterpriseEvent } from './event-contract';
import { EventDispatcher } from './event-dispatcher';
import { EventSubscriberManager } from './event-subscriber';

export interface AgentMessagePayload {
  senderId: string;
  recipientId: string; // '*' for broadcast
  subject: string;
  body: any;
  contextId?: string;
}

export class AgentMessageBus {
  private static instance: AgentMessageBus;
  private dispatcher: EventDispatcher;
  private subscriberManager: EventSubscriberManager;
  private pendingRequests: Map<string, (response: any) => void> = new Map();

  constructor(
    dispatcher: EventDispatcher = EventDispatcher.getInstance(),
    subscriberManager: EventSubscriberManager = EventSubscriberManager.getInstance()
  ) {
    this.dispatcher = dispatcher;
    this.subscriberManager = subscriberManager;

    // Listen to agent replies
    this.subscriberManager.register('agent.reply', (event) => {
      const { requestId, payload } = event.payload;
      const resolver = this.pendingRequests.get(requestId);
      if (resolver) {
        resolver(payload);
        this.pendingRequests.delete(requestId);
      }
    });
  }

  public static getInstance(): AgentMessageBus {
    if (!AgentMessageBus.instance) {
      AgentMessageBus.instance = new AgentMessageBus();
    }
    return AgentMessageBus.instance;
  }

  /**
   * Sends a simple direct message
   */
  public async sendMessage(senderId: string, recipientId: string, subject: string, body: any, contextId?: string): Promise<void> {
    const event = createEnterpriseEvent({
      type: 'agent.message',
      source: senderId,
      target: recipientId,
      payload: { senderId, recipientId, subject, body, contextId } as AgentMessagePayload
    });
    await this.dispatcher.publish(event);
  }

  /**
   * Broadcasts a message to all active agents
   */
  public async broadcast(senderId: string, subject: string, body: any, contextId?: string): Promise<void> {
    const event = createEnterpriseEvent({
      type: 'agent.broadcast',
      source: senderId,
      target: '*',
      payload: { senderId, recipientId: '*', subject, body, contextId } as AgentMessagePayload
    });
    await this.dispatcher.publish(event);
  }

  /**
   * Request-Reply Pattern for synchronous agent requests
   */
  public async request(senderId: string, recipientId: string, subject: string, body: any, contextId?: string, timeoutMs = 30000): Promise<any> {
    const requestId = `req_${Math.random().toString(36).substring(2, 11)}_${Date.now()}`;
    const event = createEnterpriseEvent({
      type: 'agent.request',
      source: senderId,
      target: recipientId,
      payload: { senderId, recipientId, subject, body, contextId, requestId }
    });

    const replyPromise = new Promise((resolve, reject) => {
      const timeoutRef = setTimeout(() => {
        if (this.pendingRequests.delete(requestId)) {
          reject(new Error(`[AgentMessageBus] Request from ${senderId} to ${recipientId} timed out after ${timeoutMs}ms.`));
        }
      }, timeoutMs);

      this.pendingRequests.set(requestId, (response) => {
        clearTimeout(timeoutRef);
        resolve(response);
      });
    });

    await this.dispatcher.publish(event);
    return replyPromise;
  }

  /**
   * Utility for sending replies to requests
   */
  public async reply(senderId: string, recipientId: string, requestId: string, payload: any): Promise<void> {
    const event = createEnterpriseEvent({
      type: 'agent.reply',
      source: senderId,
      target: recipientId,
      payload: { requestId, payload }
    });
    await this.dispatcher.publish(event);
  }

  /**
   * Triggers a Consensus gathering across multiple recipient agents
   */
  public async initiateConsensus(senderId: string, recipients: string[], proposal: any): Promise<Record<string, any>> {
    const consensusId = `con_${Math.random().toString(36).substring(2, 11)}`;
    const responses: Record<string, any> = {};

    const event = createEnterpriseEvent({
      type: 'agent.consensus.proposal',
      source: senderId,
      target: '*',
      payload: { consensusId, proposal, recipients }
    });

    // We can collect replies. Let's register a temporary subscriber to collect responses
    const subId = this.subscriberManager.register('agent.consensus.vote', (evt) => {
      const { cid, voterId, vote } = evt.payload;
      if (cid === consensusId && recipients.includes(voterId)) {
        responses[voterId] = vote;
      }
    });

    await this.dispatcher.publish(event);

    // Wait for a short duration to collect responses (e.g., 2 seconds)
    await new Promise(resolve => setTimeout(resolve, 2000));

    this.subscriberManager.remove(subId);
    return responses;
  }

  /**
   * Initiates multi-agent Negotiation slotting
   */
  public async negotiate(senderId: string, recipientId: string, proposal: any): Promise<void> {
    const event = createEnterpriseEvent({
      type: 'agent.negotiation',
      source: senderId,
      target: recipientId,
      payload: { proposal }
    });
    await this.dispatcher.publish(event);
  }

  /**
   * Escalates state upwards
   */
  public async escalate(senderId: string, level: 'SRE' | 'CEO' | 'BOARD', issue: string, diagnosticData: any): Promise<void> {
    const event = createEnterpriseEvent({
      type: 'agent.escalation',
      source: senderId,
      target: level,
      priority: 'critical',
      payload: { issue, diagnosticData }
    });
    await this.dispatcher.publish(event);
  }
}
