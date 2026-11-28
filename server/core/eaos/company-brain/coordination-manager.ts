/**
 * @file coordination-manager.ts
 * @description EAOS v2 Company Brain Coordination Manager.
 * Orchestrates tasks, runs, recoveries, schedulers, and collaborative negotiations between agents and workers.
 *
 * @architecture Enterprise Operating System Kernel
 * @cohesion High - Strictly coordinates cross-subsystem execution procedures.
 * @coupling Low - Orchestrates using event publishing and subscriber registrations.
 *
 * Purpose:
 *   Acts as the central operational conductor, eliminating direct coupling between distinct components.
 *
 * Responsibilities:
 *   - Coordinate Agents, Departments, Runtimes, Schedulers, and Workers.
 *   - Integrate and orchestrate planning, billing, publishing, and automated SRE recoveries.
 *   - Ensure zero direct multi-subsystem communication outside this orchestrator manager.
 *
 * Dependencies:
 *   - event-contract.ts
 *   - event-dispatcher.ts
 *   - event-scheduler.ts
 *   - agent-message-bus.ts
 *
 * Lifecycle:
 *   - Initialized at system startup. Standard DI registration in Kernel.
 */

import { EventDispatcher } from '../event-dispatcher';
import { EventScheduler } from '../event-scheduler';
import { AgentMessageBus } from '../agent-message-bus';
import { createEnterpriseEvent } from '../event-contract';

export class CoordinationManager {
  private static instance: CoordinationManager;
  private dispatcher: EventDispatcher;
  private scheduler: EventScheduler;
  private messageBus: AgentMessageBus;

  constructor(
    dispatcher: EventDispatcher = EventDispatcher.getInstance(),
    scheduler: EventScheduler = EventScheduler.getInstance(),
    messageBus: AgentMessageBus = AgentMessageBus.getInstance()
  ) {
    this.dispatcher = dispatcher;
    this.scheduler = scheduler;
    this.messageBus = messageBus;
  }

  public static getInstance(): CoordinationManager {
    if (!CoordinationManager.instance) {
      CoordinationManager.instance = new CoordinationManager();
    }
    return CoordinationManager.instance;
  }

  /**
   * Orchestrates a multi-agent billing planning routine.
   */
  public async coordinateBillingAndPlanning(tenantId: string, billingDetails: any): Promise<void> {
    // 1. Publish planning and allocation events
    const planningEvent = createEnterpriseEvent({
      type: 'company_brain.coordination.plan_started',
      source: 'company-brain.coordination-manager',
      payload: { tenantId, billingDetails }
    });
    await this.dispatcher.publish(planningEvent);

    // 2. Negotiate resource metrics via AgentMessageBus
    await this.messageBus.sendMessage(
      'billing-orchestrator',
      'finance-agent',
      'resource_allocation_request',
      { tenantId, details: billingDetails }
    );

    // 3. Schedule a deferred cost-auditing checkpoint event
    const auditEvent = createEnterpriseEvent({
      type: 'company_brain.coordination.billing_audit',
      source: 'company-brain.coordination-manager',
      payload: { tenantId }
    });
    
    // Schedule audit checkpoint in 5 seconds (simulation time)
    this.scheduler.scheduleDeferred(auditEvent, new Date(Date.now() + 5000));
  }

  /**
   * Orchestrates cross-runtime agent deployments
   */
  public async coordinateAgentDeployment(agentId: string, targetRuntimeId: string): Promise<void> {
    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.coordination.deployment_initiated',
      source: 'company-brain.coordination-manager',
      payload: { agentId, targetRuntimeId }
    }));

    // Trigger runtime setup via Event Bus message
    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'runtime.agent.attach',
      source: 'company-brain.coordination-manager',
      target: targetRuntimeId,
      payload: { agentId }
    }));
  }

  /**
   * Triggers an automated SRE recovery flow.
   */
  public async coordinateRecovery(failedRuntimeId: string, recoveryReason: string): Promise<void> {
    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.coordination.recovery_triggered',
      source: 'company-brain.coordination-manager',
      priority: 'critical',
      payload: { failedRuntimeId, recoveryReason }
    }));

    // Escalates critical diagnostic issues upstream to executive layer
    await this.messageBus.escalate(
      'coordination-manager',
      'SRE',
      `Runtime failure detected on ${failedRuntimeId}`,
      { recoveryReason, timestamp: new Date().toISOString() }
    );
  }
}
