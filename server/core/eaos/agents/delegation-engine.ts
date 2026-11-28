/**
 * @file delegation-engine.ts
 * @description EAOS v2 Agent Delegation Engine.
 * Resolves optimal agent mappings for workflows, tracking failure escalations and backups.
 *
 * @architecture Enterprise Autonomous Multi-Agent Platform
 * @cohesion High - Strictly maps candidates, selects primary executors, and structures fallback chains.
 * @coupling Low - Interfaces with CapabilityManager and publishes events to EventDispatcher.
 */

import { agentDb, Agent } from '../../../modules/agent-orchestrator/agent-db';
import { AgentCapabilityManager } from './capability-manager';
import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface DelegationPlan {
  taskId: string;
  primaryAgentId: string;
  backupAgentId?: string;
  escalationPath: string[];
  delegatedAt: Date;
}

export class AgentDelegationEngine {
  private static instance: AgentDelegationEngine;
  private db: typeof agentDb;
  private capabilityManager: AgentCapabilityManager;
  private dispatcher: EventDispatcher;

  constructor(
    db: typeof agentDb = agentDb,
    capabilityManager: AgentCapabilityManager = AgentCapabilityManager.getInstance(),
    dispatcher: EventDispatcher = EventDispatcher.getInstance()
  ) {
    this.db = db;
    this.capabilityManager = capabilityManager;
    this.dispatcher = dispatcher;
  }

  public static getInstance(): AgentDelegationEngine {
    if (!AgentDelegationEngine.instance) {
      AgentDelegationEngine.instance = new AgentDelegationEngine();
    }
    return AgentDelegationEngine.instance;
  }

  /**
   * Plans the allocation of a task by finding matching capabilities and setting up fallback routes
   */
  public async determineDelegation(taskId: string, requiredCapabilities: string[]): Promise<DelegationPlan | null> {
    const rankedCandidates = await this.capabilityManager.rankAgentsForCapabilities(requiredCapabilities);

    // Filter candidates that are not suspended or critical
    const availableCandidates = rankedCandidates.filter(agent => 
      agent.status !== 'PAUSED' && agent.health !== 'CRITICAL'
    );

    if (availableCandidates.length === 0) {
      // Escalation pathway if zero candidates match criteria
      const plan: DelegationPlan = {
        taskId,
        primaryAgentId: 'agent-executive',
        backupAgentId: 'agent-ceo',
        escalationPath: ['agent-ceo'],
        delegatedAt: new Date()
      };

      await this.dispatcher.publish(createEnterpriseEvent({
        type: 'agent.delegation.escalated_at_birth',
        source: 'delegation-engine',
        priority: 'high',
        payload: { taskId, requiredCapabilities, plan }
      }));

      return plan;
    }

    const primaryAgentId = availableCandidates[0].agentId;
    const backupAgentId = availableCandidates[1]?.agentId || 'agent-executive';
    const escalationPath = ['agent-executive', 'agent-ceo'];

    const plan: DelegationPlan = {
      taskId,
      primaryAgentId,
      backupAgentId,
      escalationPath,
      delegatedAt: new Date()
    };

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.delegation.planned',
      source: 'delegation-engine',
      payload: { taskId, requiredCapabilities, plan }
    }));

    return plan;
  }

  /**
   * Commits the delegation by launching the assigned executor
   */
  public async executeDelegation(taskId: string, agentId: string): Promise<boolean> {
    const agent = this.db.agents.get(agentId);
    if (!agent || agent.status === 'PAUSED') {
      await this.dispatcher.publish(createEnterpriseEvent({
        type: 'agent.delegation.failed',
        source: 'delegation-engine',
        priority: 'high',
        payload: { taskId, agentId, reason: 'Agent is unavailable, suspended, or paused.' }
      }));
      return false;
    }

    agent.status = 'BUSY';
    agent.currentTask = taskId;

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.delegation.executed',
      source: 'delegation-engine',
      payload: { taskId, agentId }
    }));

    return true;
  }
}
