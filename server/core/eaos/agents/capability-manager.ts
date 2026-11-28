/**
 * @file capability-manager.ts
 * @description EAOS v2 Agent Capability Manager.
 * Governs capability indexing, complex multi-capability matching, and suitability ranking.
 *
 * @architecture Enterprise Autonomous Multi-Agent Platform
 * @cohesion High - Strictly coordinates capability discovery and suitability metrics.
 * @coupling Low - Communicates via standard events and the existing AgentDatabase.
 */

import { agentDb, Agent } from '../../../modules/agent-orchestrator/agent-db';
import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export class AgentCapabilityManager {
  private static instance: AgentCapabilityManager;
  private db: typeof agentDb;
  private dispatcher: EventDispatcher;

  constructor(
    db: typeof agentDb = agentDb,
    dispatcher: EventDispatcher = EventDispatcher.getInstance()
  ) {
    this.db = db;
    this.dispatcher = dispatcher;
  }

  public static getInstance(): AgentCapabilityManager {
    if (!AgentCapabilityManager.instance) {
      AgentCapabilityManager.instance = new AgentCapabilityManager();
    }
    return AgentCapabilityManager.instance;
  }

  /**
   * Retrieves all capabilities mapped to an agent
   */
  public async getCapabilitiesOfAgent(agentId: string): Promise<string[]> {
    const agent = this.db.agents.get(agentId);
    return agent ? agent.capabilities : [];
  }

  /**
   * Dynamically updates/appends an agent's registered capabilities
   */
  public async updateCapabilities(agentId: string, capabilities: string[]): Promise<boolean> {
    const agent = this.db.agents.get(agentId);
    if (!agent) return false;

    agent.capabilities = capabilities;

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.capability.updated',
      source: 'capability-manager',
      payload: { agentId, capabilities }
    }));

    return true;
  }

  /**
   * Discovers all agents possessing a specific capability
   */
  public async discoverAgentsWithCapability(capability: string): Promise<Agent[]> {
    return Array.from(this.db.agents.values()).filter(agent => 
      agent.capabilities.includes(capability)
    );
  }

  /**
   * Matches agents possessing ALL required capabilities
   */
  public async matchCapabilities(requiredCapabilities: string[]): Promise<Agent[]> {
    return Array.from(this.db.agents.values()).filter(agent => 
      requiredCapabilities.every(cap => agent.capabilities.includes(cap))
    );
  }

  /**
   * Capability Ranking: Retrieves matching candidates and ranks them by performance indicators
   */
  public async rankAgentsForCapabilities(requiredCapabilities: string[]): Promise<Agent[]> {
    const matched = await this.matchCapabilities(requiredCapabilities);

    return matched.sort((a, b) => {
      // 1. Higher success rate wins
      if (b.successRate !== a.successRate) {
        return b.successRate - a.successRate;
      }
      // 2. Lower operational load wins
      if (a.load !== b.load) {
        return a.load - b.load;
      }
      // 3. Higher reliability rating wins
      return b.reliability - a.reliability;
    });
  }
}
