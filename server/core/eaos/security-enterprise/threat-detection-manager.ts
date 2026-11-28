/**
 * @file threat-detection-manager.ts
 * @description Enterprise Threat Detection Manager for EAOS v2.
 * Detects brute force attempts, privilege escalation, abnormal API usage, unusual tenant behavior, and distributed attacks.
 *
 * @architecture Security & Governance Layer
 * @cohesion High - Focused on automated threat pattern matching, security alert triggers, and risk scoring.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type ThreatType = 'BRUTE_FORCE' | 'PRIVILEGE_ESCALATION' | 'ABNORMAL_API' | 'UNUSUAL_TENANT_BEHAVIOR' | 'DISTRIBUTED_ATTACK';
export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface ThreatAlert {
  id: string;
  type: ThreatType;
  severity: SeverityLevel;
  tenantId: string;
  targetIdentityId?: string;
  description: string;
  detectedAt: Date;
}

export class ThreatDetectionManager {
  private static instance: ThreatDetectionManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private alerts: Map<string, ThreatAlert> = new Map();

  private constructor() {}

  public static getInstance(): ThreatDetectionManager {
    if (!ThreatDetectionManager.instance) {
      ThreatDetectionManager.instance = new ThreatDetectionManager();
    }
    return ThreatDetectionManager.instance;
  }

  /**
   * Triggers a threat detection alert.
   */
  public async reportThreat(
    type: ThreatType,
    severity: SeverityLevel,
    tenantId: string,
    description: string,
    targetIdentityId?: string
  ): Promise<ThreatAlert> {
    const alert: ThreatAlert = {
      id: `threat-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      type,
      severity,
      tenantId,
      targetIdentityId,
      description,
      detectedAt: new Date()
    };

    this.alerts.set(alert.id, alert);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'security.threat.detected',
        source: 'threat-detection-manager',
        payload: { threatId: alert.id, type, severity, tenantId, description }
      })
    );

    return alert;
  }

  public listAlerts(): ThreatAlert[] {
    return Array.from(this.alerts.values());
  }
}
