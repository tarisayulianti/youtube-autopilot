/**
 * SPRINT C9.4 — Enterprise Admin Platform
 * Maintenance & Operational Lock Administration Module
 */

import { adminDb, MaintenanceWindow } from "./admin-db";

export class MaintenanceAdminEngine {
  public static getMaintenanceWindows(): MaintenanceWindow[] {
    return adminDb.getMaintenanceWindows();
  }

  public static scheduleMaintenance(params: {
    title: string;
    description: string;
    mode?: MaintenanceWindow['mode'];
    affectedServices?: string[];
    startTime?: string;
    endTime?: string;
  }): MaintenanceWindow {
    const maint: MaintenanceWindow = {
      id: `maint-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: params.title,
      description: params.description,
      mode: params.mode || 'maintenance_window',
      affectedServices: params.affectedServices || ['All Services'],
      startTime: params.startTime || new Date(Date.now() + 3600000).toISOString(),
      endTime: params.endTime || new Date(Date.now() + 7200000).toISOString(),
      isActive: false,
      createdBy: 'admin@autonomous-ai.corp'
    };

    adminDb.saveMaintenanceWindow(maint);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'MAINTENANCE_SCHEDULED', 'system', maint.id, { mode: maint.mode });
    return maint;
  }

  public static activateMode(id: string): MaintenanceWindow {
    const list = adminDb.getMaintenanceWindows();
    const maint = list.find(m => m.id === id);
    if (!maint) throw new Error(`Maintenance window ${id} not found`);

    maint.isActive = true;
    adminDb.saveMaintenanceWindow(maint);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'MAINTENANCE_MODE_ACTIVATED', 'system', id, { mode: maint.mode });
    return maint;
  }

  public static deactivateMode(id: string): MaintenanceWindow {
    const list = adminDb.getMaintenanceWindows();
    const maint = list.find(m => m.id === id);
    if (!maint) throw new Error(`Maintenance window ${id} not found`);

    maint.isActive = false;
    adminDb.saveMaintenanceWindow(maint);
    adminDb.addAuditLog('OPERATOR-SYS', 'admin@autonomous-ai.corp', 'MAINTENANCE_MODE_DEACTIVATED', 'system', id, { mode: maint.mode });
    return maint;
  }
}
