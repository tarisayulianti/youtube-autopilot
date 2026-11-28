/**
 * @file company-objective-manager.ts
 * @description Enterprise Company Objectives (OKR) Manager for EAOS v2.
 * Oversees structural targets bridging Mission/Vision to specific Agent, Department, and KPI indicators.
 *
 * @architecture Enterprise Executive Governance Layer
 * @cohesion High - Focused on objective mapping, score completion ratios, and targets lifecycle.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type ObjectiveType = 'MISSION' | 'VISION' | 'STRATEGIC_GOAL' | 'OPERATIONAL_GOAL' | 'DEPARTMENT_GOAL' | 'AGENT_GOAL';

export interface CorporateObjective {
  id: string;
  title: string;
  type: ObjectiveType;
  description: string;
  targetKpiKey?: string;
  completionPercentage: number; // 0 to 100
  parentId?: string; // Aligning sub-objectives to parent corporate OKRs
}

export class CompanyObjectiveManager {
  private static instance: CompanyObjectiveManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private objectives: Map<string, CorporateObjective> = new Map();

  private constructor() {
    this.seedDefaultObjectives();
  }

  public static getInstance(): CompanyObjectiveManager {
    if (!CompanyObjectiveManager.instance) {
      CompanyObjectiveManager.instance = new CompanyObjectiveManager();
    }
    return CompanyObjectiveManager.instance;
  }

  private seedDefaultObjectives(): void {
    this.objectives.set('obj-01', {
      id: 'obj-01',
      title: 'Architectural Perfection Initiative',
      type: 'STRATEGIC_GOAL',
      description: 'Achieve 100% linter compilation standards correctness with zero active warnings.',
      targetKpiKey: 'kpi_compiler_warnings',
      completionPercentage: 100
    });
    this.objectives.set('obj-02', {
      id: 'obj-02',
      title: 'Autonomous System Mesh Operations',
      type: 'OPERATIONAL_GOAL',
      description: 'Integrate multi-algorithm load balancing and routing.',
      targetKpiKey: 'kpi_mesh_availability',
      completionPercentage: 100,
      parentId: 'obj-01'
    });
  }

  /**
   * Registers a new objective alignment goal in the corporate tree.
   */
  public async createObjective(obj: Omit<CorporateObjective, 'completionPercentage'>): Promise<CorporateObjective> {
    const objective: CorporateObjective = {
      ...obj,
      completionPercentage: 0
    };

    this.objectives.set(objective.id, objective);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'executive.objective.created',
        source: 'company-objective-manager',
        payload: { objectiveId: objective.id, title: objective.title, type: objective.type }
      })
    );

    return objective;
  }

  /**
   * Updates completion ratio percentage for an objective, triggering target notifications.
   */
  public async updateCompletion(id: string, completionPercentage: number): Promise<boolean> {
    const obj = this.objectives.get(id);
    if (!obj) return false;

    obj.completionPercentage = Math.max(0, Math.min(100, completionPercentage));
    this.objectives.set(id, obj);

    if (obj.completionPercentage === 100) {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'executive.objective.completed',
          source: 'company-objective-manager',
          payload: { objectiveId: id, title: obj.title }
        })
      );
    } else {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'executive.objective.created',
          source: 'company-objective-manager',
          payload: { objectiveId: id, title: obj.title, updatedCompletion: obj.completionPercentage }
        })
      );
    }

    return true;
  }

  public getObjectives(): CorporateObjective[] {
    return Array.from(this.objectives.values());
  }

  public getObjective(id: string): CorporateObjective | null {
    return this.objectives.get(id) || null;
  }
}
