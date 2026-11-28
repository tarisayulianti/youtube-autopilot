/**
 * SPRINT C9.8 — Enterprise Identity Federation & Access Governance Platform
 * Access Governance Policy Engine (RBAC, ABAC, PBAC)
 */

import { identityDb } from './identity-db';

export interface PolicyRule {
  id: string;
  name: string;
  effect: 'ALLOW' | 'DENY';
  roles: string[];
  resources: string[];
  actions: string[];
  conditions?: Record<string, any>;
}

export class IdentityPolicyEngine {
  private policies: Map<string, PolicyRule> = new Map();

  constructor() {
    this.seedPolicies();
  }

  private seedPolicies() {
    const pol1: PolicyRule = {
      id: 'pol-ceo-full-access',
      name: 'CEO Executive Override Policy',
      effect: 'ALLOW',
      roles: ['CEO', 'CEO_AGENT'],
      resources: ['*'],
      actions: ['*']
    };

    const pol2: PolicyRule = {
      id: 'pol-sre-infra-access',
      name: 'SRE Infrastructure Management Policy',
      effect: 'ALLOW',
      roles: ['SRE', 'CTO'],
      resources: ['/api/cloud/*', '/api/deployments/*'],
      actions: ['read', 'write', 'deploy', 'failover']
    };

    this.policies.set(pol1.id, pol1);
    this.policies.set(pol2.id, pol2);
  }

  public evaluatePolicy(role: string, resource: string, action: string): { decision: 'ALLOW' | 'DENY'; matchedPolicy?: string } {
    for (const pol of this.policies.values()) {
      const roleMatch = pol.roles.includes('*') || pol.roles.includes(role);
      const resMatch = pol.resources.includes('*') || pol.resources.some((r) => resource.startsWith(r.replace('*', '')));
      const actMatch = pol.actions.includes('*') || pol.actions.includes(action);

      if (roleMatch && resMatch && actMatch) {
        return { decision: pol.effect, matchedPolicy: pol.name };
      }
    }

    return { decision: 'DENY', matchedPolicy: 'Default Deny Governance Fallback' };
  }

  public getPolicies(): PolicyRule[] {
    return Array.from(this.policies.values());
  }
}

export const identityPolicyEngine = new IdentityPolicyEngine();
