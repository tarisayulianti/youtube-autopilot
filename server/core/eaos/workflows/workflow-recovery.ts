/**
 * @file workflow-recovery.ts
 * @description EAOS v2 Workflow Recovery Engine.
 * Implements fault-tolerance, compensation routines, automatic retries, manual state repair, and step-skipping capabilities.
 *
 * @architecture Enterprise Autonomous Workflow Engine
 * @cohesion High - Strictly coordinates failure mitigation, state restoration, and manual intervention handlers.
 * @coupling Low - Integrates with WorkflowEngine, WorkflowRegistry, and central system recovery handlers.
 */

import { WorkflowEngine, WorkflowInstance } from './workflow-engine';
import { WorkflowRegistry } from './workflow-registry';
import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export class WorkflowRecoveryEngine {
  private static instance: WorkflowRecoveryEngine;
  private workflowEngine: WorkflowEngine;
  private registry: WorkflowRegistry;
  private dispatcher: EventDispatcher;

  constructor(
    workflowEngine: WorkflowEngine = WorkflowEngine.getInstance(),
    registry: WorkflowRegistry = WorkflowRegistry.getInstance(),
    dispatcher: EventDispatcher = EventDispatcher.getInstance()
  ) {
    this.workflowEngine = workflowEngine;
    this.registry = registry;
    this.dispatcher = dispatcher;
  }

  public static getInstance(): WorkflowRecoveryEngine {
    if (!WorkflowRecoveryEngine.instance) {
      WorkflowRecoveryEngine.instance = new WorkflowRecoveryEngine();
    }
    return WorkflowRecoveryEngine.instance;
  }

  /**
   * Cold start recovery of workflow instances. Converts interrupted running workflows into retriable states.
   */
  public async recoverInterruptedWorkflows(): Promise<void> {
    console.log('[WorkflowRecoveryEngine] Restoring workflow state integrity checks...');
    const instances = await this.workflowEngine.listWorkflowInstances();
    let recoverCount = 0;

    for (const instance of instances) {
      if (instance.status === 'RUNNING' || instance.status === 'COMPENSATING') {
        console.warn(`[WorkflowRecoveryEngine] Found interrupted workflow execution "${instance.instanceId}". Setting to PAUSED for recovery.`);
        instance.status = 'PAUSED';
        instance.updatedAt = new Date().toISOString();
        recoverCount++;

        await this.dispatcher.publish(createEnterpriseEvent({
          type: 'workflow.recovered',
          source: 'workflow-recovery',
          payload: { instanceId: instance.instanceId, recoveredStatus: 'PAUSED', reason: 'System reboot/interruption recovery' }
        }));
      }
    }

    if (recoverCount > 0) {
      console.log(`[WorkflowRecoveryEngine] Gracefully reconciled and recovered ${recoverCount} interrupted workflow instances.`);
    }
  }

  /**
   * Resumes workflow execution from where it was paused or interrupted
   */
  public async resume(instanceId: string): Promise<boolean> {
    const instance = await this.workflowEngine.getWorkflowInstance(instanceId);
    if (!instance) return false;

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'workflow.resumed',
      source: 'workflow-recovery',
      payload: { instanceId, action: 'resume' }
    }));

    return this.workflowEngine.resumeWorkflow(instanceId);
  }

  /**
   * Completely restarts a workflow execution from step 1, discarding intermediate state variables
   */
  public async restart(instanceId: string): Promise<boolean> {
    const instance = await this.workflowEngine.getWorkflowInstance(instanceId);
    if (!instance) return false;

    const workflowId = instance.workflowId;
    const originalVars = { ...instance.variables, loopCount: 0 };
    
    // De-register/mark canceled the current instance
    instance.status = 'CANCELLED';
    instance.updatedAt = new Date().toISOString();

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'workflow.failed',
      source: 'workflow-recovery',
      payload: { instanceId, action: 'restart_triggered', reason: 'Manual restart requested.' }
    }));

    // Start a fresh workflow execution run
    await this.workflowEngine.startWorkflow(workflowId, originalVars);
    return true;
  }

  /**
   * Reverts workflow state variables to the original state
   */
  public async rollback(instanceId: string): Promise<boolean> {
    const instance = await this.workflowEngine.getWorkflowInstance(instanceId);
    if (!instance) return false;

    instance.variables = { loopCount: 0 };
    instance.status = 'PAUSED';
    instance.updatedAt = new Date().toISOString();

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'workflow.recovered',
      source: 'workflow-recovery',
      payload: { instanceId, action: 'rollback' }
    }));

    return true;
  }

  /**
   * Skips a failing workflow step, advancing execution directly to the next logical step
   */
  public async skipFailedStep(instanceId: string, stepId: string): Promise<boolean> {
    const instance = await this.workflowEngine.getWorkflowInstance(instanceId);
    if (!instance) return false;

    const stepState = instance.stepStatuses[stepId];
    if (!stepState) return false;

    stepState.status = 'SKIPPED';
    stepState.completedAt = new Date().toISOString();
    stepState.result = { skipped: true };

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'workflow.recovered',
      source: 'workflow-recovery',
      payload: { instanceId, stepId, action: 'skip_failed_step' }
    }));

    // Transition to the next step
    const workflow = await this.registry.getWorkflow(instance.workflowId);
    const step = workflow?.steps.find(s => s.id === stepId);

    instance.status = 'RUNNING';
    if (step && step.nextStepId) {
      setImmediate(() => this.workflowEngine.executeStep(instanceId, step.nextStepId!));
    } else {
      // Complete workflow if there are no subsequent steps
      instance.status = 'COMPLETED';
      instance.updatedAt = new Date().toISOString();
    }

    return true;
  }

  /**
   * Executes a manual override, injecting customized outcomes for a specified step
   */
  public async manualOverride(instanceId: string, stepId: string, result: Record<string, any>): Promise<boolean> {
    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'workflow.recovered',
      source: 'workflow-recovery',
      payload: { instanceId, stepId, action: 'manual_override', result }
    }));

    return this.workflowEngine.manualOverrideStep(instanceId, stepId, result);
  }
}
