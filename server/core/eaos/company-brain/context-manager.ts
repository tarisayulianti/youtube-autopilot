/**
 * @file context-manager.ts
 * @description EAOS v2 Company Brain Context Manager.
 * Governs active multi-dimensional execution contexts (Mission, Tenant, Runtime, Department, Agent, User, Incident).
 *
 * @architecture Enterprise Operating System Kernel
 * @cohesion High - Strictly coordinates trace vectors and active execution targets.
 * @coupling Low - Publishes context state transitions on the EventDispatcher.
 *
 * Purpose:
 *   Acts as the central execution metadata dictionary, allowing agents and runtimes to perform context-aware decisions.
 *
 * Responsibilities:
 *   - Track current high-level contexts (tenant boundaries, missions, active strategies).
 *   - Register incident contexts (SRE warnings, lockdowns, failsafes).
 *   - Feed traceability logs to security frameworks and decision pipelines.
 *
 * Dependencies:
 *   - event-contract.ts
 *   - event-dispatcher.ts
 *
 * Lifecycle:
 *   - Initialized at system startup. Standard DI registration in Kernel.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface ExecutionContext {
  missionId: string;
  tenantId: string;
  runtimeId?: string;
  departmentId?: string;
  agentId?: string;
  userId?: string;
  strategyId?: string;
  activeIncidentId?: string;
  releaseId?: string;
  metadata: Record<string, any>;
  updatedAt: Date;
}

export class ContextManager {
  private static instance: ContextManager;
  private dispatcher: EventDispatcher;
  private currentContext: ExecutionContext;

  constructor(dispatcher: EventDispatcher = EventDispatcher.getInstance()) {
    this.dispatcher = dispatcher;
    this.currentContext = {
      missionId: 'mission_default_bootstrap',
      tenantId: 'tenant_enterprise_root',
      metadata: {},
      updatedAt: new Date()
    };
  }

  public static getInstance(): ContextManager {
    if (!ContextManager.instance) {
      ContextManager.instance = new ContextManager();
    }
    return ContextManager.instance;
  }

  /**
   * Retrieves the current active global context
   */
  public getContext(): ExecutionContext {
    return { ...this.currentContext };
  }

  /**
   * Updates any active execution context keys
   */
  public async updateContext(updates: Partial<ExecutionContext>): Promise<ExecutionContext> {
    const original = { ...this.currentContext };
    
    this.currentContext = {
      ...this.currentContext,
      ...updates,
      updatedAt: new Date()
    };

    // Publish context transition event
    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.context.transitioned',
      source: 'company-brain.context-manager',
      payload: {
        previous: original,
        current: this.currentContext,
        changedKeys: Object.keys(updates)
      }
    }));

    return this.currentContext;
  }

  /**
   * Triggers a specific Incident state lock
   */
  public async setIncident(incidentId: string, metadata: Record<string, any> = {}): Promise<ExecutionContext> {
    return this.updateContext({
      activeIncidentId: incidentId,
      metadata: {
        ...this.currentContext.metadata,
        incidentDetails: metadata,
        incidentTimestamp: new Date().toISOString()
      }
    });
  }

  /**
   * Clears active incident context (Recovery step)
   */
  public async clearIncident(): Promise<ExecutionContext> {
    const updatedMetadata = { ...this.currentContext.metadata };
    delete updatedMetadata.incidentDetails;
    delete updatedMetadata.incidentTimestamp;

    return this.updateContext({
      activeIncidentId: undefined,
      metadata: updatedMetadata
    });
  }

  /**
   * Resets active execution context to seed defaults
   */
  public async reset(): Promise<ExecutionContext> {
    this.currentContext = {
      missionId: 'mission_default_bootstrap',
      tenantId: 'tenant_enterprise_root',
      metadata: {},
      updatedAt: new Date()
    };
    return this.currentContext;
  }
}
