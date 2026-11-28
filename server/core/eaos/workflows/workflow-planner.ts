/**
 * @file workflow-planner.ts
 * @description EAOS v2 Workflow Planner.
 * Transforms broad strategic Enterprise Goals into structured multi-stage AgentMissions,
 * Workflow definitions, tasks list, optimal Agent Assignments, and executable Plans.
 *
 * @architecture Enterprise Autonomous Workflow Engine
 * @cohesion High - Strictly maps logical transformations from Goals down to concrete execution templates.
 * @coupling Low - Depends on AgentMissionManager, AgentCapabilityManager, and WorkflowRegistry.
 */

import { AgentMissionManager, AgentMission } from '../agents/mission-manager';
import { AgentCapabilityManager } from '../agents/capability-manager';
import { WorkflowRegistry, WorkflowDefinition, WorkflowStep } from './workflow-registry';

export interface EnterpriseGoal {
  goalId: string;
  description: string;
  category: string;
  targetDeadline?: string;
}

export interface ExecutionPlan {
  planId: string;
  goalId: string;
  missionId: string;
  workflowId: string;
  assignments: {
    stepId: string;
    capability: string;
    agentId: string;
    priority: string;
  }[];
  generatedAt: string;
}

export class WorkflowPlanner {
  private static instance: WorkflowPlanner;
  private missionManager: AgentMissionManager;
  private capabilityManager: AgentCapabilityManager;
  private registry: WorkflowRegistry;

  constructor(
    missionManager: AgentMissionManager = AgentMissionManager.getInstance(),
    capabilityManager: AgentCapabilityManager = AgentCapabilityManager.getInstance(),
    registry: WorkflowRegistry = WorkflowRegistry.getInstance()
  ) {
    this.missionManager = missionManager;
    this.capabilityManager = capabilityManager;
    this.registry = registry;
  }

  public static getInstance(): WorkflowPlanner {
    if (!WorkflowPlanner.instance) {
      WorkflowPlanner.instance = new WorkflowPlanner();
    }
    return WorkflowPlanner.instance;
  }

  /**
   * Automatically plans complete mission and workflow structures to meet an abstract enterprise Goal
   */
  public async planGoal(goal: EnterpriseGoal): Promise<ExecutionPlan> {
    const planId = `pln_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
    const workflowId = `wf_planned_${goal.goalId}`;
    const missionId = `mis_planned_${goal.goalId}`;

    // 1. Analyze and map Goal capabilities dynamically based on descriptions/categories
    const capabilitySequence = this.deduceCapabilities(goal.description, goal.category);

    // 2. Resolve Agent Assignments using capability matching and performance ranking
    const assignments: ExecutionPlan['assignments'] = [];
    const workflowSteps: WorkflowStep[] = [];

    for (let i = 0; i < capabilitySequence.length; i++) {
      const cap = capabilitySequence[i];
      const stepId = `step_planned_${i + 1}`;
      const candidates = await this.capabilityManager.rankAgentsForCapabilities([cap]);
      
      const assignedAgentId = candidates.length > 0 
        ? candidates[0].agentId 
        : 'agent-executive'; // Fallback to supervisor

      assignments.push({
        stepId,
        capability: cap,
        agentId: assignedAgentId,
        priority: 'HIGH'
      });

      workflowSteps.push({
        id: stepId,
        name: `Automated Task for ${cap.toLowerCase().replace('_', ' ')}`,
        type: 'task',
        agentCapabilities: [cap],
        assignedAgentId,
        nextStepId: i < capabilitySequence.length - 1 ? `step_planned_${i + 2}` : undefined
      });
    }

    // 3. Register WorkflowDefinition in the Registry
    const workflowDef: WorkflowDefinition = {
      workflowId,
      name: `Planned Workflow for: "${goal.description.substring(0, 40)}..."`,
      version: '1.0.0',
      owner: 'agent-executive',
      category: goal.category,
      status: 'ACTIVE',
      dependencies: [],
      steps: workflowSteps,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await this.registry.registerWorkflow(workflowDef);

    // 4. Construct high-level AgentMission objectives and stages
    await this.missionManager.createMission({
      missionId,
      name: `Planned Mission: ${goal.description.substring(0, 30)}`,
      description: goal.description,
      objectives: capabilitySequence.map((cap, index) => ({
        id: `obj_${index + 1}`,
        name: `Accomplish ${cap}`,
        description: `Ensure the multi-agent system satisfies ${cap} capability benchmarks.`
      })),
      stages: capabilitySequence.map((cap, index) => ({
        id: `stage_${index + 1}`,
        name: `Stage ${index + 1}: ${cap}`,
        description: `Execute workflow steps associated with ${cap}`,
        dependencies: index > 0 ? [`stage_${index}`] : [],
        assignedAgentId: assignments[index].agentId
      }))
    });

    return {
      planId,
      goalId: goal.goalId,
      missionId,
      workflowId,
      assignments,
      generatedAt: new Date().toISOString()
    };
  }

  private deduceCapabilities(description: string, category: string): string[] {
    const caps: string[] = [];
    const descLower = description.toLowerCase();

    // Dynamically spot required enterprise capabilities from goal text
    if (descLower.includes('research') || descLower.includes('search') || descLower.includes('fact-check')) {
      caps.push('WEB_RESEARCH');
    }
    if (descLower.includes('script') || descLower.includes('write') || descLower.includes('copywrite')) {
      caps.push('SCRIPT_WRITING');
    }
    if (descLower.includes('voice') || descLower.includes('audio') || descLower.includes('synthesize')) {
      caps.push('AUDIO_SYNTHESIS');
    }
    if (descLower.includes('composite') || descLower.includes('render') || descLower.includes('ffmpeg')) {
      caps.push('VIDEO_COMPOSITING');
    }
    if (descLower.includes('upload') || descLower.includes('publish') || descLower.includes('youtube')) {
      caps.push('YOUTUBE_UPLOAD');
    }

    // Fallbacks based on category if text didn't match keywords
    if (caps.length === 0) {
      if (category === 'CONTENT') {
        caps.push('WEB_RESEARCH', 'SCRIPT_WRITING', 'VIDEO_COMPOSITING');
      } else if (category === 'FINANCE') {
        caps.push('REVENUE_PROJECTION', 'BUDGET_APPROVAL');
      } else {
        caps.push('SUPERVISE', 'COORDINATE_RESOURCES');
      }
    }

    return caps;
  }
}
