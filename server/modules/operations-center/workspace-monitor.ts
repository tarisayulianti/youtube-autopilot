/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Isolated Workspace Activity & File Systems Monitor
 */

export interface WorkspaceMetrics {
  workspaceId: string;
  tenantId: string;
  diskUsageGb: number;
  totalFiles: number;
  isIsolated: boolean;
  lastBackupAt: string;
}

export class WorkspaceMonitor {
  private workspaces: WorkspaceMetrics[] = [
    { workspaceId: 'ws-prod-001', tenantId: 'tenant-acme', diskUsageGb: 142.5, totalFiles: 89040, isIsolated: true, lastBackupAt: new Date(Date.now() - 3600000 * 12).toISOString() },
    { workspaceId: 'ws-prod-002', tenantId: 'tenant-apex', diskUsageGb: 58.1, totalFiles: 34102, isIsolated: true, lastBackupAt: new Date(Date.now() - 3600000 * 8).toISOString() },
    { workspaceId: 'ws-research-01', tenantId: 'tenant-cyberdyne', diskUsageGb: 412.9, totalFiles: 210540, isIsolated: true, lastBackupAt: new Date(Date.now() - 3600000 * 2).toISOString() }
  ];

  public getWorkspaceMetrics(): WorkspaceMetrics[] {
    return this.workspaces;
  }
}

export const workspaceMonitor = new WorkspaceMonitor();
