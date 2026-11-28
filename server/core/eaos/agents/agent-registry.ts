/**
 * @file agent-registry.ts
 * @description EAOS v2 Agent Registry.
 * Coordinates agent registration, metadata verification, and structural lifecycle management.
 *
 * @architecture Enterprise Autonomous Multi-Agent Platform
 * @cohesion High - Strictly maps registration, verification, and status monitoring.
 * @coupling Low - Decoupled from transport layers, uses EventDispatcher and the existing AgentDatabase.
 */

import { agentDb, Agent } from '../../../modules/agent-orchestrator/agent-db';
import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export class AgentRegistry {
  private static instance: AgentRegistry;
  private db: typeof agentDb;
  private dispatcher: EventDispatcher;

  constructor(
    db: typeof agentDb = agentDb,
    dispatcher: EventDispatcher = EventDispatcher.getInstance()
  ) {
    this.db = db;
    this.dispatcher = dispatcher;
  }

  public static getInstance(): AgentRegistry {
    if (!AgentRegistry.instance) {
      AgentRegistry.instance = new AgentRegistry();
    }
    return AgentRegistry.instance;
  }

  /**
   * Registers a new agent in the global orchestrator system
   */
  public async registerAgent(agent: Omit<Agent, 'averageRuntimeMs' | 'load' | 'reliability' | 'successRate'> & Partial<Pick<Agent, 'averageRuntimeMs' | 'load' | 'reliability' | 'successRate'>>): Promise<Agent> {
    const fullAgent: Agent = {
      load: 0,
      reliability: 100,
      successRate: 100,
      averageRuntimeMs: 0,
      ...agent
    };

    this.db.agents.set(fullAgent.agentId, fullAgent);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.registry.registered',
      source: 'agent-registry',
      payload: { agentId: fullAgent.agentId, name: fullAgent.name }
    }));

    return fullAgent;
  }

  /**
   * Discovers and retrieves an active agent by ID
   */
  public async discoverAgent(agentId: string): Promise<Agent | null> {
    return this.db.agents.get(agentId) || null;
  }

  /**
   * Lists all active or registered agents
   */
  public async listAgents(): Promise<Agent[]> {
    return Array.from(this.db.agents.values());
  }

  /**
   * Activates an agent
   */
  public async activateAgent(agentId: string): Promise<boolean> {
    const agent = this.db.agents.get(agentId);
    if (!agent) return false;

    agent.status = 'IDLE';
    agent.health = 'HEALTHY';

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.registry.activated',
      source: 'agent-registry',
      payload: { agentId }
    }));

    return true;
  }

  /**
   * Suspends an agent's scheduling lifecycle
   */
  public async suspendAgent(agentId: string): Promise<boolean> {
    const agent = this.db.agents.get(agentId);
    if (!agent) return false;

    agent.status = 'PAUSED';

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.registry.suspended',
      source: 'agent-registry',
      payload: { agentId }
    }));

    return true;
  }

  /**
   * Removes an agent from the registry
   */
  public async removeAgent(agentId: string): Promise<boolean> {
    const deleted = this.db.agents.delete(agentId);
    if (deleted) {
      await this.dispatcher.publish(createEnterpriseEvent({
        type: 'agent.registry.removed',
        source: 'agent-registry',
        payload: { agentId }
      }));
    }
    return deleted;
  }
}
