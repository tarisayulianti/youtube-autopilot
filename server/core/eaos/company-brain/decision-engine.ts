/**
 * @file decision-engine.ts
 * @description EAOS v2 Company Brain Central Decision Engine.
 * Evaluates execution requests, validates organizational policies, assigns priorities,
 * selects execution strategies, and issues standard execution decisions.
 *
 * @architecture Enterprise Operating System Kernel
 * @cohesion High - Strictly coordinates operational decisions and strategy selections.
 * @coupling Low - Direct integration with PolicyEngine via Dependency Injection.
 *
 * Purpose:
 *   Acts as the central decision authority across EAOS, ensuring unified, policy-governed system behaviors.
 *
 * Responsibilities:
 *   - Accept request evaluations (e.g., job scheduling, resource allocations).
 *   - Collaborate with PolicyEngine to validate compliance, access, and conflicts.
 *   - Select optimum execution strategy (sequential, concurrent, circuit-broken, retry-deferred).
 *   - Emit signed Decision Objects via EventDispatcher.
 *
 * Dependencies:
 *   - event-contract.ts
 *   - event-dispatcher.ts
 *   - policy-engine.ts
 *
 * Lifecycle:
 *   - Initialized at system startup. Standard DI registration in Kernel.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';
import { PolicyEngine } from './policy-engine';

export interface DecisionRequest {
  id: string;
  source: string;
  domain: string; // e.g., 'runtime', 'agent', 'billing', 'release'
  action: string; // e.g., 'spawn_agent', 'scale_runtime', 'execute_transaction'
  params: any;
  priority: 'low' | 'normal' | 'high' | 'critical';
  context: Record<string, any>;
}

export interface DecisionObject {
  id: string;
  requestId: string;
  decision: 'approved' | 'rejected' | 'deferred';
  reason: string;
  strategy: 'sequential' | 'concurrent' | 'fail_fast' | 'retry_backoff' | 'bypass';
  priority: 'low' | 'normal' | 'high' | 'critical';
  allocatedResources: string[];
  expiresAt: Date;
  metadata: Record<string, any>;
  timestamp: Date;
}

export class DecisionEngine {
  private static instance: DecisionEngine;
  private dispatcher: EventDispatcher;
  private policyEngine: PolicyEngine;

  constructor(
    dispatcher: EventDispatcher = EventDispatcher.getInstance(),
    policyEngine: PolicyEngine = PolicyEngine.getInstance()
  ) {
    this.dispatcher = dispatcher;
    this.policyEngine = policyEngine;
  }

  public static getInstance(): DecisionEngine {
    if (!DecisionEngine.instance) {
      DecisionEngine.instance = new DecisionEngine();
    }
    return DecisionEngine.instance;
  }

  /**
   * Processes a decision request and generates an authorized DecisionObject.
   */
  public async evaluate(request: DecisionRequest): Promise<DecisionObject> {
    const decisionId = `dec_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000); // Default 10 min expiry

    // 1. Evaluate policy compliance using PolicyEngine
    const policyResult = await this.policyEngine.evaluate({
      subject: request.source,
      action: request.action,
      resource: request.domain,
      context: {
        ...request.context,
        priority: request.priority
      }
    });

    let decisionStatus: 'approved' | 'rejected' | 'deferred' = 'approved';
    let strategy: 'sequential' | 'concurrent' | 'fail_fast' | 'retry_backoff' | 'bypass' = 'concurrent';
    let reason = policyResult.reason;

    if (!policyResult.allowed) {
      decisionStatus = 'rejected';
      strategy = 'fail_fast';
    } else {
      // Choose strategy based on priority and domain constraints
      if (request.priority === 'critical') {
        strategy = 'sequential'; // Strict ordered processing for critical operations
      } else if (request.domain === 'billing' || request.domain === 'release') {
        strategy = 'sequential';
      } else if (request.priority === 'low') {
        strategy = 'retry_backoff';
      }
    }

    const decision: DecisionObject = {
      id: decisionId,
      requestId: request.id,
      decision: decisionStatus,
      reason,
      strategy,
      priority: request.priority,
      allocatedResources: policyResult.grantedScopes || [],
      expiresAt,
      metadata: {
        evaluatedPolicies: policyResult.policiesChecked,
        contextScore: policyResult.metadata?.contextScore || 1.0
      },
      timestamp: now
    };

    // 2. Publish decision to Enterprise EventDispatcher
    await this.dispatcher.publish(createEnterpriseEvent({
      type: `company_brain.decision.${decisionStatus}`,
      source: 'company-brain.decision-engine',
      payload: decision
    }));

    return decision;
  }
}
