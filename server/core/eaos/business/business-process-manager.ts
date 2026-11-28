/**
 * @file business-process-manager.ts
 * @description Enterprise Business Process Manager for EAOS v2.
 * Manages operational process definitions, execution lifecycles, process ownership, and execution metadata.
 *
 * @architecture Enterprise Business Operating Layer
 * @cohesion High - Focused on business process registration, lifecycle state changes, and process execution telemetry.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type ProcessStatus = 'DRAFT' | 'ACTIVE' | 'SUSPENDED' | 'COMPLETED' | 'ARCHIVED';

export interface BusinessProcess {
  id: string;
  name: string;
  description: string;
  ownerDepartment: string;
  status: ProcessStatus;
  version: number;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export class BusinessProcessManager {
  private static instance: BusinessProcessManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private processes: Map<string, BusinessProcess> = new Map();

  private constructor() {
    this.seedDefaultProcesses();
  }

  public static getInstance(): BusinessProcessManager {
    if (!BusinessProcessManager.instance) {
      BusinessProcessManager.instance = new BusinessProcessManager();
    }
    return BusinessProcessManager.instance;
  }

  private seedDefaultProcesses(): void {
    this.processes.set('proc-lead-to-contract', {
      id: 'proc-lead-to-contract',
      name: 'Lead to Contract Conversion',
      description: 'End-to-end pipeline from sales lead acquisition to contract approval and onboarding.',
      ownerDepartment: 'Sales & Legal',
      status: 'ACTIVE',
      version: 1,
      metadata: { targetSlaHours: 48 },
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  /**
   * Registers a new business process definition.
   */
  public async createProcess(processData: Omit<BusinessProcess, 'id' | 'status' | 'createdAt' | 'updatedAt'>): Promise<BusinessProcess> {
    const process: BusinessProcess = {
      ...processData,
      id: `proc-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      status: 'ACTIVE',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.processes.set(process.id, process);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'business.process.created',
        source: 'business-process-manager',
        payload: { processId: process.id, name: process.name, ownerDepartment: process.ownerDepartment }
      })
    );

    return process;
  }

  /**
   * Completes or advances the status lifecycle of a business process.
   */
  public async updateProcessStatus(id: string, status: ProcessStatus): Promise<boolean> {
    const proc = this.processes.get(id);
    if (!proc) return false;

    proc.status = status;
    proc.updatedAt = new Date();
    this.processes.set(id, proc);

    if (status === 'COMPLETED') {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: 'business.process.completed',
          source: 'business-process-manager',
          payload: { processId: id, name: proc.name, ownerDepartment: proc.ownerDepartment }
        })
      );
    }

    return true;
  }

  public getProcess(id: string): BusinessProcess | null {
    return this.processes.get(id) || null;
  }

  public listAllProcesses(): BusinessProcess[] {
    return Array.from(this.processes.values());
  }
}
