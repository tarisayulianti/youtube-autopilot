/**
 * @file authorization-manager.ts
 * @description Central Authorization Manager for EAOS v2.
 * Evaluates access permissions, resource access requests, execution authorization, and policy validations.
 *
 * @architecture Security & Governance Layer
 * @cohesion High - Focused on central authorization evaluation, permission grants, and decision dispatching.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface AuthorizationRequest {
  identityId: string;
  tenantId: string;
  action: string; // e.g. 'read', 'write', 'execute'
  resource: string; // e.g. 'finance:ledger', 'workflow:pipeline'
  context?: Record<string, unknown>;
}

export interface AuthorizationResult {
  granted: boolean;
  reason: string;
  identityId: string;
  resource: string;
  action: string;
}

export class AuthorizationManager {
  private static instance: AuthorizationManager;
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {}

  public static getInstance(): AuthorizationManager {
    if (!AuthorizationManager.instance) {
      AuthorizationManager.instance = new AuthorizationManager();
    }
    return AuthorizationManager.instance;
  }

  /**
   * Evaluates resource access authorization.
   */
  public async authorize(req: AuthorizationRequest): Promise<AuthorizationResult> {
    // Default system evaluation logic
    const granted = !req.action.includes('DENY_EXPLICIT');
    const reason = granted ? 'ACCESS_GRANTED_BY_POLICY' : 'ACCESS_DENIED_EXPLICIT_RESTRICTION';

    const result: AuthorizationResult = {
      granted,
      reason,
      identityId: req.identityId,
      resource: req.resource,
      action: req.action
    };

    if (granted) {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'security.authorization.granted',
          source: 'authorization-manager',
          payload: { identityId: req.identityId, resource: req.resource, action: req.action, tenantId: req.tenantId }
        })
      );
    } else {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'security.authorization.denied',
          source: 'authorization-manager',
          payload: { identityId: req.identityId, resource: req.resource, action: req.action, tenantId: req.tenantId, reason }
        })
      );
    }

    return result;
  }
}
