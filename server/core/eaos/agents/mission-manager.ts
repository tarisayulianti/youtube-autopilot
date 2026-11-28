/**
 * @file mission-manager.ts
 * @description EAOS v2 Agent Mission Manager.
 * Governs high-level multi-agent workflows, managing multi-stage objectives, timelines, and recovery schemes.
 *
 * @architecture Enterprise Autonomous Multi-Agent Platform
 * @cohesion High - Strictly maps mission structures, objective evaluations, and timeline recording.
 * @coupling Low - Free from direct DB mappings, coordinates via standard events over EventDispatcher.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface MissionObjective {
  id: string;
  name: string;
  description: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
}

export interface MissionStage {
  id: string;
  name: string;
  description: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  assignedAgentId?: string;
  dependencies: string[];
  tasks: string[];
}

export interface MissionTimelineEvent {
  timestamp: string;
  stageId?: string;
  event: string;
  details: string;
}

export interface AgentMission {
  missionId: string;
  name: string;
  description: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  objectives: MissionObjective[];
  stages: MissionStage[];
  timeline: MissionTimelineEvent[];
  createdAt: string;
  updatedAt: string;
}

export class AgentMissionManager {
  private static instance: AgentMissionManager;
  private dispatcher: EventDispatcher;
  private missions: Map<string, AgentMission> = new Map();

  constructor(dispatcher: EventDispatcher = EventDispatcher.getInstance()) {
    this.dispatcher = dispatcher;
  }

  public static getInstance(): AgentMissionManager {
    if (!AgentMissionManager.instance) {
      AgentMissionManager.instance = new AgentMissionManager();
    }
    return AgentMissionManager.instance;
  }

  /**
   * Registers a new Mission containing objectives, stages, and execution templates
   */
  public async createMission(params: {
    missionId?: string;
    name: string;
    description: string;
    objectives: Omit<MissionObjective, 'status'>[];
    stages: Omit<MissionStage, 'status' | 'tasks'>[];
  }): Promise<AgentMission> {
    const missionId = params.missionId || `mis_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
    const now = new Date().toISOString();

    const mission: AgentMission = {
      missionId,
      name: params.name,
      description: params.description,
      status: 'PENDING',
      objectives: params.objectives.map(o => ({ ...o, status: 'PENDING' })),
      stages: params.stages.map(s => ({ ...s, status: 'PENDING', tasks: [] })),
      timeline: [{
        timestamp: now,
        event: 'MISSION_CREATED',
        details: `Mission "${params.name}" initialized.`
      }],
      createdAt: now,
      updatedAt: now
    };

    this.missions.set(missionId, mission);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.mission.created',
      source: 'mission-manager',
      payload: { missionId, name: mission.name }
    }));

    return mission;
  }

  /**
   * Retrieves an active Mission by ID
   */
  public async getMission(missionId: string): Promise<AgentMission | null> {
    const mission = this.missions.get(missionId);
    return mission ? { ...mission } : null;
  }

  /**
   * Lists all active or historical Missions
   */
  public async listMissions(): Promise<AgentMission[]> {
    return Array.from(this.missions.values());
  }

  /**
   * Triggers the start of a mission, launching initial dependency-free stages
   */
  public async startMission(missionId: string): Promise<boolean> {
    const mission = this.missions.get(missionId);
    if (!mission || mission.status !== 'PENDING') return false;

    mission.status = 'RUNNING';
    mission.updatedAt = new Date().toISOString();
    mission.timeline.push({
      timestamp: mission.updatedAt,
      event: 'MISSION_STARTED',
      details: 'Mission execution initiated.'
    });

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.mission.started',
      source: 'mission-manager',
      payload: { missionId }
    }));

    await this.triggerNextStages(mission);

    return true;
  }

  /**
   * Progresses and updates a stage's status, evaluating dependencies recursively
   */
  public async updateStageStatus(missionId: string, stageId: string, status: MissionStage['status'], details?: string): Promise<boolean> {
    const mission = this.missions.get(missionId);
    if (!mission) return false;

    const stage = mission.stages.find(s => s.id === stageId);
    if (!stage) return false;

    stage.status = status;
    mission.updatedAt = new Date().toISOString();
    mission.timeline.push({
      timestamp: mission.updatedAt,
      stageId,
      event: `STAGE_${status}`,
      details: details || `Stage "${stage.name}" changed status to ${status}.`
    });

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.mission.stage_updated',
      source: 'mission-manager',
      payload: { missionId, stageId, status }
    }));

    if (status === 'COMPLETED') {
      await this.triggerNextStages(mission);
    } else if (status === 'FAILED') {
      await this.handleMissionFailure(mission, stageId, details || 'Stage execution failed');
    }

    return true;
  }

  private async triggerNextStages(mission: AgentMission): Promise<void> {
    const pendingStages = mission.stages.filter(s => s.status === 'PENDING');
    if (pendingStages.length === 0) {
      const allDone = mission.stages.every(s => s.status === 'COMPLETED');
      if (allDone) {
        mission.status = 'COMPLETED';
        mission.updatedAt = new Date().toISOString();
        mission.timeline.push({
          timestamp: mission.updatedAt,
          event: 'MISSION_COMPLETED',
          details: 'All objectives and stages met successfully.'
        });

        mission.objectives.forEach(o => o.status = 'COMPLETED');

        await this.dispatcher.publish(createEnterpriseEvent({
          type: 'agent.mission.completed',
          source: 'mission-manager',
          payload: { missionId: mission.missionId }
        }));
      }
      return;
    }

    for (const stage of pendingStages) {
      const dependenciesMet = stage.dependencies.every(depId => {
        const depStage = mission.stages.find(s => s.id === depId);
        return depStage && depStage.status === 'COMPLETED';
      });

      if (dependenciesMet) {
        stage.status = 'RUNNING';
        mission.timeline.push({
          timestamp: new Date().toISOString(),
          stageId: stage.id,
          event: 'STAGE_RUNNING',
          details: `Stage "${stage.name}" running.`
        });

        await this.dispatcher.publish(createEnterpriseEvent({
          type: 'agent.mission.stage_started',
          source: 'mission-manager',
          payload: { missionId: mission.missionId, stageId: stage.id }
        }));
      }
    }
  }

  private async handleMissionFailure(mission: AgentMission, failedStageId: string, errorMsg: string): Promise<void> {
    mission.status = 'FAILED';
    mission.updatedAt = new Date().toISOString();
    mission.timeline.push({
      timestamp: mission.updatedAt,
      stageId: failedStageId,
      event: 'MISSION_FAILED',
      details: `Recovery initiated. Failed stage: ${failedStageId}. Error: ${errorMsg}`
    });

    mission.objectives.forEach(o => {
      if (o.status === 'PENDING' || o.status === 'IN_PROGRESS') {
        o.status = 'FAILED';
      }
    });

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'agent.mission.failed',
      source: 'mission-manager',
      priority: 'high',
      payload: { missionId: mission.missionId, failedStageId, errorMsg }
    }));
  }
}
