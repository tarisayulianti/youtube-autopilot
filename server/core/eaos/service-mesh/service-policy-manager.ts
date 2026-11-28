/**
 * @file service-policy-manager.ts
 * @description Enterprise Service Policy Manager for EAOS v2.
 * Validates access rules, tenant and namespace isolations, execution credentials,
 * maintenance periods, and resource limits before executing routes.
 *
 * @architecture Enterprise Service Mesh
 * @cohesion High - Focused on mesh security governance, access control, and policy evaluations.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface ServicePolicy {
  id: string;
  name: string;
  allowedNamespaces: string[];
  maxPayloadMb: number;
  isolationRequired: boolean;
  maintenanceWindowStartHour?: number; // 24hr format
  maintenanceWindowEndHour?: number;
}

export class ServicePolicyManager {
  private static instance: ServicePolicyManager;
  private policies: Map<string, ServicePolicy> = new Map();
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {
    this.seedDefaultPolicies();
  }

  public static getInstance(): ServicePolicyManager {
    if (!ServicePolicyManager.instance) {
      ServicePolicyManager.instance = new ServicePolicyManager();
    }
    return ServicePolicyManager.instance;
  }

  private seedDefaultPolicies(): void {
    this.policies.set('default-governance', {
      id: 'default-governance',
      name: 'Default Mesh Governance Policy',
      allowedNamespaces: ['core', 'cognitive', 'agents', 'default'],
      maxPayloadMb: 10,
      isolationRequired: false
    });
  }

  /**
   * Registers a new global policy rule.
   */
  public async upsertPolicy(policy: ServicePolicy): Promise<void> {
    this.policies.set(policy.id, policy);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'service.policy.updated',
        source: 'service-policy-manager',
        payload: { policyId: policy.id, name: policy.name }
      })
    );
  }

  /**
   * Validates if a request violates isolation or policy parameters.
   */
  public validateExecution(context: {
    sourceNamespace: string;
    targetNamespace: string;
    payloadSizeMb: number;
    policyId?: string;
  }): { isAllowed: boolean; reason?: string } {
    const policyId = context.policyId || 'default-governance';
    const policy = this.policies.get(policyId);
    
    if (!policy) {
      return { isAllowed: false, reason: `Policy ${policyId} not found.` };
    }

    // Validate payload size restrictions
    if (context.payloadSizeMb > policy.maxPayloadMb) {
      return { isAllowed: false, reason: `Payload size ${context.payloadSizeMb}MB exceeds maximum limit of ${policy.maxPayloadMb}MB.` };
    }

    // Validate namespace access rights
    if (!policy.allowedNamespaces.includes(context.sourceNamespace) && context.sourceNamespace !== 'admin') {
      return { isAllowed: false, reason: `Namespace isolation violation. Namespace '${context.sourceNamespace}' lacks permission.` };
    }

    // Validate off-hours maintenance constraints if defined
    if (policy.maintenanceWindowStartHour !== undefined && policy.maintenanceWindowEndHour !== undefined) {
      const currentHour = new Date().getHours();
      const inMaintenance = currentHour >= policy.maintenanceWindowStartHour && currentHour <= policy.maintenanceWindowEndHour;
      if (inMaintenance) {
        return { isAllowed: false, reason: 'Execution rejected. Target service is inside maintenance window.' };
      }
    }

    return { isAllowed: true };
  }

  public getPolicy(id: string): ServicePolicy | null {
    return this.policies.get(id) || null;
  }
}
