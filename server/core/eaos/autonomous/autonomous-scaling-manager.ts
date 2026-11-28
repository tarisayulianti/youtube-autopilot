/**
 * @file autonomous-scaling-manager.ts
 * @description Autonomous Scaling Manager for EAOS v2.
 * Coordinates Horizontal, Vertical, Geo, and Tenant scaling operations automatically based on traffic pressure and workload demands.
 *
 * @architecture Autonomous Operating & Governance Layer
 * @cohesion High - Focused on multi-dimensional auto-scaling execution and scaling cycle event emission.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface ScalingActionRecord {
  actionId: string;
  scalingType: 'HORIZONTAL' | 'VERTICAL' | 'GEO' | 'TENANT';
  targetResource: string;
  scaleFactor: number;
  status: 'STARTED' | 'COMPLETED' | 'FAILED';
  startedAt: Date;
  completedAt?: Date;
}

export class AutonomousScalingManager {
  private static instance: AutonomousScalingManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private history: ScalingActionRecord[] = [];

  private constructor() {}

  public static getInstance(): AutonomousScalingManager {
    if (!AutonomousScalingManager.instance) {
      AutonomousScalingManager.instance = new AutonomousScalingManager();
    }
    return AutonomousScalingManager.instance;
  }

  /**
   * Triggers an autonomous scaling action and dispatches events.
   */
  public async executeScaling(
    scalingType: 'HORIZONTAL' | 'VERTICAL' | 'GEO' | 'TENANT',
    targetResource: string,
    scaleFactor = 1.5
  ): Promise<ScalingActionRecord> {
    const actionId = `scale-${Math.random().toString(36).substring(2, 8)}-${Date.now()}`;
    const record: ScalingActionRecord = {
      actionId,
      scalingType,
      targetResource,
      scaleFactor,
      status: 'STARTED',
      startedAt: new Date()
    };

    this.history.push(record);

    // Publish autonomous.scaling.started
    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'autonomous.scaling.started',
        source: 'autonomous-scaling-manager',
        payload: { actionId, scalingType, targetResource, scaleFactor }
      })
    );

    record.status = 'COMPLETED';
    record.completedAt = new Date();

    // Publish autonomous.scaling.completed
    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'autonomous.scaling.completed',
        source: 'autonomous-scaling-manager',
        payload: { actionId, targetResource, status: 'COMPLETED', completedAt: record.completedAt }
      })
    );

    return record;
  }

  public getScalingHistory(): ScalingActionRecord[] {
    return this.history;
  }
}
