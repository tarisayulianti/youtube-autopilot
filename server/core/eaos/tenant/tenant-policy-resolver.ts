/**
 * @file tenant-policy-resolver.ts
 * @description EAOS v2 Tenant Policy Resolver.
 * Resolves effective security policies in a deterministic hierarchical priority order:
 * Global -> Enterprise -> Tenant -> Department -> User.
 *
 * @architecture Enterprise SaaS Operating System
 * @cohesion High - Dedicated to merging and resolving multi-layered policy permissions.
 * @coupling Low - Publishes state transitions via EventDispatcher.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type PolicyTier = 'global' | 'enterprise' | 'tenant' | 'department' | 'user';

export interface TenantPolicyRule {
  id: string;
  tier: PolicyTier;
  tenantId?: string;
  departmentId?: string;
  userId?: string;
  name: string;
  subject: string;   // e.g., 'agent.*', 'worker.*', '*'
  action: string;    // e.g., 'spawn', 'execute', '*'
  resource: string;  // e.g., 'runtime', 'billing', '*'
  effect: 'allow' | 'deny';
  priority: number;  // Priority offset within the tier
  condition?: (context: any) => boolean;
}

export interface PolicyResolutionRequest {
  tenantId: string;
  departmentId?: string;
  userId?: string;
  subject: string;
  action: string;
  resource: string;
  context?: Record<string, any>;
}

export interface PolicyResolutionResult {
  allowed: boolean;
  reason: string;
  effectiveRulesChecked: string[];
  resolvedAt: Date;
}

export class TenantPolicyResolver {
  private static instance: TenantPolicyResolver;
  private dispatcher: EventDispatcher;
  private rules: Map<string, TenantPolicyRule> = new Map();

  // Tier Weights to ensure absolute deterministic evaluation hierarchy
  private readonly tierWeights: Record<PolicyTier, number> = {
    global: 10000,
    enterprise: 8000,
    tenant: 6000,
    department: 4000,
    user: 2000
  };

  constructor(dispatcher: EventDispatcher = EventDispatcher.getInstance()) {
    this.dispatcher = dispatcher;
    this.loadDefaultTenantPolicies();
  }

  public static getInstance(): TenantPolicyResolver {
    if (!TenantPolicyResolver.instance) {
      TenantPolicyResolver.instance = new TenantPolicyResolver();
    }
    return TenantPolicyResolver.instance;
  }

  /**
   * Registers a policy rule in the resolver.
   */
  public registerRule(rule: TenantPolicyRule): void {
    this.rules.set(rule.id, rule);
  }

  /**
   * Resolves effective policies for a given context and request.
   * Rules are sorted by (Tier Weight + Offset Priority) descending.
   */
  public async resolve(request: PolicyResolutionRequest): Promise<PolicyResolutionResult> {
    const context = request.context || {};
    const rulesChecked: string[] = [];

    // Filter rules that match the request scope hierarchy
    const applicableRules = Array.from(this.rules.values()).filter(rule => {
      // 1. Validate Tenant context
      if (rule.tier === 'tenant' && rule.tenantId !== request.tenantId) {
        return false;
      }
      // 2. Validate Department context
      if (rule.tier === 'department' && (rule.tenantId !== request.tenantId || rule.departmentId !== request.departmentId)) {
        return false;
      }
      // 3. Validate User context
      if (rule.tier === 'user' && (rule.tenantId !== request.tenantId || rule.userId !== request.userId)) {
        return false;
      }
      return true;
    });

    // Sort rules by overall weight descending (highest priority rules evaluate first)
    const sortedRules = applicableRules.sort((a, b) => {
      const weightA = this.tierWeights[a.tier] + a.priority;
      const weightB = this.tierWeights[b.tier] + b.priority;
      return weightB - weightA;
    });

    let finalEffect: 'allow' | 'deny' = 'deny';
    let triggeredReason = 'No matching policy found. Default deny active.';

    for (const rule of sortedRules) {
      if (this.matchesRule(request, rule)) {
        rulesChecked.push(`${rule.id} [${rule.tier}]`);

        // Check dynamic conditions
        if (rule.condition && !rule.condition(context)) {
          continue;
        }

        finalEffect = rule.effect;
        triggeredReason = `Resolved by rule: ${rule.name} (${rule.tier} tier)`;
        break; // First match wins
      }
    }

    const result: PolicyResolutionResult = {
      allowed: finalEffect === 'allow',
      reason: triggeredReason,
      effectiveRulesChecked: rulesChecked,
      resolvedAt: new Date()
    };

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'tenant.policy.resolved',
      source: 'tenant-policy-resolver',
      payload: { request, result }
    }));

    return result;
  }

  /**
   * Rule matcher helper supports wildcards.
   */
  private matchesRule(request: PolicyResolutionRequest, rule: TenantPolicyRule): boolean {
    const matchSubject = rule.subject === '*' || request.subject === rule.subject || request.subject.startsWith(rule.subject.replace('*', ''));
    const matchAction = rule.action === '*' || request.action === rule.action;
    const matchResource = rule.resource === '*' || request.resource === rule.resource;

    return matchSubject && matchAction && matchResource;
  }

  /**
   * Seed default system and tenant policies.
   */
  private loadDefaultTenantPolicies(): void {
    // 1. Global Emergency lockdown bypass for SRE
    this.registerRule({
      id: 'pol_global_sre_bypass',
      tier: 'global',
      name: 'Global SRE Overrule Bypass',
      subject: 'sre-console',
      action: '*',
      resource: '*',
      effect: 'allow',
      priority: 1000
    });

    // 2. Tenant Enterprise Root full administrative bypass
    this.registerRule({
      id: 'pol_tenant_root_admin',
      tier: 'tenant',
      tenantId: 'tenant_enterprise_root',
      name: 'Root Tenant Core Permissions',
      subject: '*',
      action: '*',
      resource: '*',
      effect: 'allow',
      priority: 500
    });

    // 3. Standard tenant billing isolation
    this.registerRule({
      id: 'pol_tenant_standard_billing',
      tier: 'enterprise',
      name: 'Standard Tenant Billing Enforcement',
      subject: '*',
      action: 'view',
      resource: 'billing',
      effect: 'allow',
      priority: 100
    });
  }
}
