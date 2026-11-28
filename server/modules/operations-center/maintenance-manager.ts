/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Maintenance Windows Scheduling & Safety Controller
 */

import { operationsDb, MaintenanceRecord } from './operations-db';
import { operationsEngine } from './operations-engine';

export class MaintenanceManager {
  public getMaintenances(): MaintenanceRecord[] {
    return operationsDb.getMaintenances();
  }

  public requestMaintenanceWindow(
    title: string,
    type: MaintenanceRecord['type'],
    targetRegion: string,
    startTime: string,
    endTime: string,
    approvedBy: string
  ): MaintenanceRecord {
    const maint = operationsEngine.scheduleMaintenance(title, type, targetRegion, startTime, endTime, approvedBy);
    operationsDb.logOpsAudit(approvedBy, 'MAINTENANCE_APPROVED', `Maintenance Window approved for ${title}`);
    return maint;
  }

  public startMaintenance(id: string): boolean {
    const maints = operationsDb.getMaintenances();
    const m = maints.find(x => x.id === id);
    if (m) {
      m.status = 'IN_PROGRESS';
      operationsDb.logOpsAudit('MAINTENANCE_RUNNER', 'MAINTENANCE_STARTED', `Maintenance window ${id} is now IN_PROGRESS.`);
      return true;
    }
    return false;
  }

  public completeMaintenance(id: string): boolean {
    const maints = operationsDb.getMaintenances();
    const m = maints.find(x => x.id === id);
    if (m) {
      m.status = 'COMPLETED';
      operationsDb.logOpsAudit('MAINTENANCE_RUNNER', 'MAINTENANCE_FINISHED', `Maintenance window ${id} has been COMPLETED successfully.`);
      return true;
    }
    return false;
  }
}

export const maintenanceManager = new MaintenanceManager();
