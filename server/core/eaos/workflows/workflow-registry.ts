/**
 * @file workflow-registry.ts
 * @description EAOS v2 Workflow Registry.
 * Coordinates workflow registration, versioning, status management, archiving, and dynamic discovery.
 *
 * @architecture Enterprise Autonomous Workflow Engine
 * @cohesion High - Strictly focuses on workflow definitions lifecycle and metadata querying.
 * @coupling Low - Interfaces with EventDispatcher and standard enterprise events.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface WorkflowStep {
  id: string;
  name: string;
  type: 'task' | 'conditional' | 'parallel' | 'loop' | 'sub_workflow';
  agentCapabilities?: string[];
  assignedAgentId?: string;
  payload?: Record<string, any>;
  nextStepId?: string;
  conditionalBranches?: {
    condition: string; // e.g. "result.status === 'success'" or a property expression
    nextStepId: string;
  }[];
  parallelStepIds?: string[];
  loopCondition?: string; // e.g. "loopCount < 3"
  loopStepId?: string;
  compensationStepId?: string;
}

export interface WorkflowDefinition {
  workflowId: string;
  name: string;
  version: string;
  owner: string;
  category: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  dependencies: string[];
  steps: WorkflowStep[];
  createdAt: string;
  updatedAt: string;
}

export class WorkflowRegistry {
  private static instance: WorkflowRegistry;
  private workflows: Map<string, WorkflowDefinition> = new Map();
  private dispatcher: EventDispatcher;

  constructor(dispatcher: EventDispatcher = EventDispatcher.getInstance()) {
    this.dispatcher = dispatcher;
    this.seedDefaultWorkflows();
  }

  public static getInstance(): WorkflowRegistry {
    if (!WorkflowRegistry.instance) {
      WorkflowRegistry.instance = new WorkflowRegistry();
    }
    return WorkflowRegistry.instance;
  }

  /**
   * Registers a new workflow version template
   */
  public async registerWorkflow(workflow: WorkflowDefinition): Promise<WorkflowDefinition> {
    this.workflows.set(workflow.workflowId, workflow);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'workflow.created',
      source: 'workflow-registry',
      payload: { workflowId: workflow.workflowId, name: workflow.name, version: workflow.version }
    }));

    return workflow;
  }

  /**
   * Discovers and retrieves a workflow definition by ID
   */
  public async getWorkflow(workflowId: string): Promise<WorkflowDefinition | null> {
    return this.workflows.get(workflowId) || null;
  }

  /**
   * Enables a workflow, switching its status to ACTIVE
   */
  public async enableWorkflow(workflowId: string): Promise<boolean> {
    return this.updateWorkflowStatus(workflowId, 'ACTIVE', 'workflow.resumed');
  }

  /**
   * Disables a workflow, switching its status to INACTIVE
   */
  public async disableWorkflow(workflowId: string): Promise<boolean> {
    return this.updateWorkflowStatus(workflowId, 'INACTIVE', 'workflow.paused');
  }

  /**
   * Archives a workflow, changing its status to ARCHIVED
   */
  public async archiveWorkflow(workflowId: string): Promise<boolean> {
    return this.updateWorkflowStatus(workflowId, 'ARCHIVED', 'workflow.paused');
  }

  /**
   * Restores a workflow back to ACTIVE state
   */
  public async restoreWorkflow(workflowId: string): Promise<boolean> {
    return this.updateWorkflowStatus(workflowId, 'ACTIVE', 'workflow.resumed');
  }

  /**
   * Lists all workflows in the system
   */
  public async listWorkflows(): Promise<WorkflowDefinition[]> {
    return Array.from(this.workflows.values());
  }

  /**
   * Discovers workflows dynamically by category
   */
  public async discoverWorkflowsByCategory(category: string): Promise<WorkflowDefinition[]> {
    return this.listWorkflows().then(list => list.filter(wf => wf.category === category));
  }

  private async updateWorkflowStatus(
    workflowId: string, 
    status: WorkflowDefinition['status'], 
    eventType: string
  ): Promise<boolean> {
    const wf = this.workflows.get(workflowId);
    if (!wf) return false;

    wf.status = status;
    wf.updatedAt = new Date().toISOString();

    await this.dispatcher.publish(createEnterpriseEvent({
      type: eventType,
      source: 'workflow-registry',
      payload: { workflowId, status }
    }));

    return true;
  }

  private seedDefaultWorkflows(): void {
    const seedWf: WorkflowDefinition = {
      workflowId: 'wf-video-production',
      name: 'Automated Video Production & Publishing Pipeline',
      version: '1.0.0',
      owner: 'agent-executive',
      category: 'CONTENT',
      status: 'ACTIVE',
      dependencies: [],
      steps: [
        {
          id: 'step-research',
          name: 'Trend Research',
          type: 'task',
          agentCapabilities: ['WEB_RESEARCH'],
          payload: { query: 'autonomous multi-agent operating systems' },
          nextStepId: 'step-script'
        },
        {
          id: 'step-script',
          name: 'Script Writing',
          type: 'task',
          agentCapabilities: ['SCRIPT_WRITING'],
          nextStepId: 'step-audio'
        },
        {
          id: 'step-audio',
          name: 'Voice Generation',
          type: 'task',
          agentCapabilities: ['AUDIO_SYNTHESIS'],
          nextStepId: 'step-compositing'
        },
        {
          id: 'step-compositing',
          name: 'Video Compositing',
          type: 'task',
          agentCapabilities: ['VIDEO_COMPOSITING']
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.workflows.set(seedWf.workflowId, seedWf);
  }
}
