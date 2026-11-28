/**
 * @file policy-engine.ts
 * @description EAOS v2 Company Brain Policy Engine.
 * Evaluates, validates, versions, and overrides organizational rules and priorities.
 *
 * @architecture Enterprise Operating System Kernel
 * @cohesion High - Dedicated purely to security, ABAC/RBAC validation, and rule conflicts.
 * @coupling Low - Highly isolated structure with no database level coupling.
 *
 * Purpose:
 *   Ensures every execution path satisfies the governing organizational policies and parameters.
 *
 * Responsibilities:
 *   - Load, validate, and version policy directives.
 *   - Evaluate access rules, role assignments, and execution priorities.
 *   - Support policy override flags and global "Emergency Policy" modes.
 *   - Future-proof with RBAC and ABAC dynamic attributes.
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

export interface PolicyRule {
  id: string;
  name: string;
  version: string;
  subject: string; // e.g., 'agent.*', 'worker.*', 'user'
  action: string;  // e.g., '*', 'spawn', 'kill'
  resource: string; // e.g., 'runtime', 'billing'
  effect: 'allow' | 'deny';
  priority: number; // Order of evaluation
  condition?: (context: any) => boolean;
}

export interface PolicyEvaluationRequest {
  subject: string;
  action: string;
  resource: string;
  context?: Record<string, any>;
}

export interface PolicyEvaluationResult {
  allowed: boolean;
  reason: string;
  policiesChecked: string[];
  grantedScopes: string[];
  metadata?: Record<string, any>;
}

export class PolicyEngine {
  private static instance: PolicyEngine;
  private dispatcher: EventDispatcher;
  private policies: Map<string, PolicyRule> = new Map();
  private emergencyMode = false;
  private emergencyPolicyRef: PolicyRule | null = null;

  constructor(dispatcher: EventDispatcher = EventDispatcher.getInstance()) {
    this.dispatcher = dispatcher;
    this.loadDefaultPolicies();
  }

  public static getInstance(): PolicyEngine {
    if (!PolicyEngine.instance) {
      PolicyEngine.instance = new PolicyEngine();
    }
    return PolicyEngine.instance;
  }

  /**
   * Evaluates if a request complies with the active policies.
   */
  public async evaluate(request: PolicyEvaluationRequest): Promise<PolicyEvaluationResult> {
    const policiesChecked: string[] = [];
    const context = request.context || {};

    // 1. Check Emergency Mode
    if (this.emergencyMode) {
      await this.dispatcher.publish(createEnterpriseEvent({
        type: 'company_brain.policy.emergency_triggered',
        source: 'company-brain.policy-engine',
        payload: { request }
      }));
      return {
        allowed: false,
        reason: 'Emergency lock-down policy is active. All non-essential operations are halted.',
        policiesChecked: ['EMERGENCY_GLOBAL_POLICY'],
        grantedScopes: []
      };
    }

    // Sort policies by priority descending (highest priority rules evaluate first)
    const sortedPolicies = Array.from(this.policies.values())
      .sort((a, b) => b.priority - a.priority);

    let finalEffect: 'allow' | 'deny' = 'deny';
    let triggeredReason = 'No matching policy found. Default deny active.';
    const scopes: string[] = [];

    for (const rule of sortedPolicies) {
      if (this.matchesRule(request, rule)) {
        policiesChecked.push(`${rule.name}@${rule.version}`);

        // Evaluate dynamic conditions (ABAC/RBAC attributes)
        if (rule.condition && !rule.condition(context)) {
          continue;
        }

        finalEffect = rule.effect;
        triggeredReason = `Matches policy rule: ${rule.name}`;
        if (rule.effect === 'allow') {
          scopes.push(`${rule.resource}:${rule.action}`);
        }
        break; // First match wins based on priority
      }
    }

    const result: PolicyEvaluationResult = {
      allowed: finalEffect === 'allow',
      reason: triggeredReason,
      policiesChecked,
      grantedScopes: scopes,
      metadata: {
        timestamp: new Date().toISOString(),
        contextScore: context.priority === 'critical' ? 1.5 : 1.0
      }
    };

    return result;
  }

  /**
   * Registers a new policy rule
   */
  public registerPolicy(rule: PolicyRule): void {
    this.policies.set(rule.id, rule);
  }

  /**
   * Removes or overrides a policy rule
   */
  public overridePolicy(id: string, rule: Partial<PolicyRule>): boolean {
    const existing = this.policies.get(id);
    if (!existing) return false;

    this.policies.set(id, {
      ...existing,
      ...rule,
      version: `${parseFloat(existing.version) + 0.1}` // Increment patch/minor
    });

    return true;
  }

  /**
   * Enforces global emergency lock-down mode.
   */
  public setEmergencyMode(active: boolean): void {
    this.emergencyMode = active;
    this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.policy.emergency_changed',
      source: 'company-brain.policy-engine',
      payload: { emergencyMode: active }
    })).catch(err => {
      console.error('[PolicyEngine] Failed to publish emergency mode change:', err);
    });
  }

  /**
   * Rule matcher helper supports simple prefix / suffix and wildcard matching.
   */
  private matchesRule(request: PolicyEvaluationRequest, rule: PolicyRule): boolean {
    const matchSubject = rule.subject === '*' || request.subject === rule.subject || request.subject.startsWith(rule.subject.replace('*', ''));
    const matchAction = rule.action === '*' || request.action === rule.action;
    const matchResource = rule.resource === '*' || request.resource === rule.resource;

    return matchSubject && matchAction && matchResource;
  }

  /**
   * Loads seed corporate enterprise policies.
   */
  private loadDefaultPolicies(): void {
    // 1. Root Security Bypass Rule (Super SRE)
    this.registerPolicy({
      id: 'pol_sre_root',
      name: 'SRE root access policy',
      version: '1.0.0',
      subject: 'sre-console',
      action: '*',
      resource: '*',
      effect: 'allow',
      priority: 1000
    });

    // 2. Worker Execution Rule
    this.registerPolicy({
      id: 'pol_worker_run',
      name: 'Standard worker processing permissions',
      version: '1.0.0',
      subject: 'worker-manager',
      action: 'execute',
      resource: 'runtime',
      effect: 'allow',
      priority: 100
    });

    // 3. Agent Autonomy Boundaries
    this.registerPolicy({
      id: 'pol_agent_spawn',
      name: 'Agent spawning boundaries',
      version: '1.0.0',
      subject: 'agent.*',
      action: 'spawn',
      resource: 'agent',
      effect: 'allow',
      priority: 50,
      condition: (ctx) => ctx.priority !== 'low' // Cannot spawn sub-agents on low priority tasks
    });
  }

  public clear(): void {
    this.policies.clear();
    this.emergencyMode = false;
  }
}
