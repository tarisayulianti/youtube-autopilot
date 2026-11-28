/**
 * @file strategy-office.ts
 * @description Long-term Corporate Strategy Office for EAOS v2.
 * Coordinates master roadmap validation, strategic initiative launches, investment priorities, and key corporate objectives.
 *
 * @architecture Enterprise Executive Governance Layer
 * @cohesion High - Strictly focuses on roadmap updates, initiative states, and target projections.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface StrategicInitiative {
  id: string;
  name: string;
  focusArea: string;
  status: 'PROPOSED' | 'ACTIVE' | 'SUSPENDED' | 'COMPLETED';
  investmentPriority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  estimatedCost: number;
}

export class StrategyOffice {
  private static instance: StrategyOffice;
  private eventDispatcher = EventDispatcher.getInstance();
  private initiatives: Map<string, StrategicInitiative> = new Map();
  private currentRoadmapMilestones: string[] = [];

  private constructor() {
    this.seedDefaultStrategy();
  }

  public static getInstance(): StrategyOffice {
    if (!StrategyOffice.instance) {
      StrategyOffice.instance = new StrategyOffice();
    }
    return StrategyOffice.instance;
  }

  private seedDefaultStrategy(): void {
    this.initiatives.set('init-01', {
      id: 'init-01',
      name: 'Autonomous Governance Acceleration',
      focusArea: 'Operational Efficiency',
      status: 'ACTIVE',
      investmentPriority: 'HIGH',
      estimatedCost: 150000
    });
    this.currentRoadmapMilestones = [
      'Milestone 1: Dynamic DI Containers (Completed)',
      'Milestone 2: Distributed Lock Manager (Completed)',
      'Milestone 3: Service Mesh Routing (Completed)',
      'Milestone 4: Executive Alignment Layer (Active)'
    ];
  }

  /**
   * Proposes and launches a new strategic enterprise initiative.
   */
  public async createInitiative(initiative: Omit<StrategicInitiative, 'id' | 'status'>): Promise<StrategicInitiative> {
    const newInitiative: StrategicInitiative = {
      ...initiative,
      id: `init-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      status: 'PROPOSED'
    };

    this.initiatives.set(newInitiative.id, newInitiative);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'executive.strategy.created',
        source: 'strategy-office',
        payload: { initiativeId: newInitiative.id, name: newInitiative.name, cost: newInitiative.estimatedCost }
      })
    );

    return newInitiative;
  }

  /**
   * Promotes the status lifecycle of an initiative.
   */
  public async updateInitiativeStatus(id: string, status: StrategicInitiative['status']): Promise<boolean> {
    const initiative = this.initiatives.get(id);
    if (!initiative) return false;

    initiative.status = status;
    this.initiatives.set(id, initiative);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'executive.strategy.updated',
        source: 'strategy-office',
        payload: { initiativeId: id, name: initiative.name, status }
      })
    );

    return true;
  }

  /**
   * Updates core milestones of the master corporate roadmap.
   */
  public async updateRoadmap(milestones: string[]): Promise<void> {
    this.currentRoadmapMilestones = [...milestones];

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'executive.strategy.updated',
        source: 'strategy-office',
        payload: { action: 'ROADMAP_REVISION', milestonesCount: milestones.length }
      })
    );
  }

  public getInitiatives(): StrategicInitiative[] {
    return Array.from(this.initiatives.values());
  }

  public getRoadmap(): string[] {
    return [...this.currentRoadmapMilestones];
  }
}
