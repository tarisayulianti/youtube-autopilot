/**
 * @file identity-manager.ts
 * @description Enterprise Identity Manager for EAOS v2.
 * Oversees enterprise, service, runtime, agent, and tenant identities.
 *
 * @architecture Security & Governance Layer
 * @cohesion High - Focused on identity lifecycle, type classification, and tenant identity association.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type IdentityType = 'USER' | 'SERVICE' | 'RUNTIME' | 'AGENT' | 'TENANT';

export interface EnterpriseIdentity {
  id: string;
  name: string;
  type: IdentityType;
  tenantId: string;
  roles: string[];
  attributes: Record<string, unknown>;
  active: boolean;
  createdAt: Date;
}

export class IdentityManager {
  private static instance: IdentityManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private identities: Map<string, EnterpriseIdentity> = new Map();

  private constructor() {
    this.seedDefaultIdentities();
  }

  public static getInstance(): IdentityManager {
    if (!IdentityManager.instance) {
      IdentityManager.instance = new IdentityManager();
    }
    return IdentityManager.instance;
  }

  private seedDefaultIdentities(): void {
    const defaults: EnterpriseIdentity[] = [
      {
        id: 'id-sys-admin',
        name: 'Enterprise System Admin',
        type: 'USER',
        tenantId: 'tenant-global-01',
        roles: ['ROLE_SUPER_ADMIN', 'ROLE_SECURITY_ADMIN'],
        attributes: { department: 'Security', region: 'us-central1' },
        active: true,
        createdAt: new Date()
      },
      {
        id: 'id-agent-cognitive',
        name: 'Autonomous Cognitive Agent',
        type: 'AGENT',
        tenantId: 'tenant-global-01',
        roles: ['ROLE_AGENT_RUNNER'],
        attributes: { subsystem: 'cognition' },
        active: true,
        createdAt: new Date()
      }
    ];

    for (const iden of defaults) {
      this.identities.set(iden.id, iden);
    }
  }

  /**
   * Registers a new enterprise identity.
   */
  public async createIdentity(
    name: string,
    type: IdentityType,
    tenantId = 'tenant-global-01',
    roles: string[] = ['ROLE_USER'],
    attributes: Record<string, unknown> = {}
  ): Promise<EnterpriseIdentity> {
    const identity: EnterpriseIdentity = {
      id: `id-${type.toLowerCase()}-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      name,
      type,
      tenantId,
      roles,
      attributes,
      active: true,
      createdAt: new Date()
    };

    this.identities.set(identity.id, identity);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'security.identity.created',
        source: 'identity-manager',
        payload: { identityId: identity.id, name, type, tenantId }
      })
    );

    return identity;
  }

  public getIdentity(id: string): EnterpriseIdentity | null {
    return this.identities.get(id) || null;
  }

  public listIdentities(): EnterpriseIdentity[] {
    return Array.from(this.identities.values());
  }
}
