/**
 * @file agent-state.ts
 * 
 * PURPOSE:
 * Manages the persistence and re-hydration of the multi-agent orchestration database, including
 * agent metadata, active/completed tasks, executions, communication messages, consensus votes, and negotiations.
 * 
 * RESPONSIBILITIES:
 * - Serialize the Map-based and Array-based AgentDatabase memory state into flat JSON envelopes.
 * - De-serialize agent records, restoring memory maps cleanly on system boot.
 * - Implement robust state tracking for continuous multi-agent coordination survival across process lifecycles.
 * 
 * LIFECYCLE:
 * Restored on start before the dynamic agents supervisor triggers, and regularly written after task state changes.
 * 
 * DEPENDENCIES:
 * - PersistentState for file transaction handling.
 * - AgentDatabase types/instance from agent-db.ts.
 * 
 * FUTURE EXTENSION NOTES:
 * - Direct transition layer to Firestore Collections (e.g. /tenants/{id}/agents, /tasks).
 */

import { PersistentState } from './persistent-state';
import { 
  Agent, 
  AgentTask, 
  AgentExecution, 
  AgentHistoryRecord, 
  AgentMessage, 
  AgentConsensusRecord, 
  AgentNegotiationRecord, 
  AgentMetricsRecord 
} from '../../modules/agent-orchestrator/agent-db';

export interface AgentStateData {
  agents: Agent[];
  tasks: AgentTask[];
  executions: AgentExecution[];
  history: AgentHistoryRecord[];
  messages: AgentMessage[];
  consensus: AgentConsensusRecord[];
  negotiations: AgentNegotiationRecord[];
  metrics: AgentMetricsRecord[];
  lastSavedAt: string;
}

export class AgentStateStore {
  private static instance: AgentStateStore;
  private persistentState = PersistentState.getInstance();
  private readonly stateKey = 'agent';
  private readonly stateVersion = '1.0.0';

  private constructor() {}

  public static getInstance(): AgentStateStore {
    if (!AgentStateStore.instance) {
      AgentStateStore.instance = new AgentStateStore();
    }
    return AgentStateStore.instance;
  }

  /**
   * Persists the active AgentDatabase state to disk
   */
  public async save(agentDb: any): Promise<void> {
    const payload: AgentStateData = {
      agents: Array.from(agentDb.agents.values()),
      tasks: Array.from(agentDb.tasks.values()),
      executions: agentDb.executions || [],
      history: agentDb.history || [],
      messages: agentDb.messages || [],
      consensus: Array.from(agentDb.consensus.values()),
      negotiations: Array.from(agentDb.negotiations.values()),
      metrics: Array.from(agentDb.metrics.values()),
      lastSavedAt: new Date().toISOString()
    };

    await this.persistentState.save<AgentStateData>(this.stateKey, payload, this.stateVersion);
  }

  /**
   * Restores historical agent states into the active in-memory AgentDatabase
   */
  public async load(agentDb: any): Promise<void> {
    const payload = await this.persistentState.load<AgentStateData>(this.stateKey, this.stateVersion);
    if (!payload) {
      console.log('[AgentStateStore] No saved agent states found. Operating on default seeded agent configurations.');
      return;
    }

    // Rehydrate agents Map
    if (payload.agents) {
      agentDb.agents.clear();
      payload.agents.forEach((agent: Agent) => agentDb.agents.set(agent.agentId, agent));
    }

    // Rehydrate tasks Map
    if (payload.tasks) {
      agentDb.tasks.clear();
      payload.tasks.forEach((task: AgentTask) => agentDb.tasks.set(task.taskId, task));
    }

    // Rehydrate consensus Map
    if (payload.consensus) {
      agentDb.consensus.clear();
      payload.consensus.forEach((c: AgentConsensusRecord) => agentDb.consensus.set(c.consensusId, c));
    }

    // Rehydrate negotiations Map
    if (payload.negotiations) {
      agentDb.negotiations.clear();
      payload.negotiations.forEach((n: AgentNegotiationRecord) => agentDb.negotiations.set(n.negotiationId, n));
    }

    // Rehydrate metrics Map
    if (payload.metrics) {
      agentDb.metrics.clear();
      payload.metrics.forEach((m: AgentMetricsRecord) => agentDb.metrics.set(m.agentId, m));
    }

    // Rehydrate standard arrays
    agentDb.executions = payload.executions || [];
    agentDb.history = payload.history || [];
    agentDb.messages = payload.messages || [];

    console.log(`[AgentStateStore] Restored ${agentDb.agents.size} agents and ${agentDb.tasks.size} agent tasks from disk.`);
  }
}
