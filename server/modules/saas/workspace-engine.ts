/**
 * SPRINT C9.1 — Enterprise SaaS Core Foundation
 * Workspace Engine
 */

import { saasDb, Workspace, ChannelConfig, WorkspacePolicy, WorkspaceUsage } from "./saas-db";

export class WorkspaceEngine {
  public static getAllWorkspaces(tenantId?: string): Workspace[] {
    return saasDb.getWorkspaces(tenantId);
  }

  public static getWorkspaceById(id: string): Workspace | undefined {
    return saasDb.getWorkspace(id);
  }

  // 1. CREATE
  public static createWorkspace(params: {
    tenantId: string;
    organizationId: string;
    departmentId?: string;
    teamId?: string;
    name: string;
    slug: string;
    channels?: ChannelConfig[];
    region?: string;
    metadata?: Record<string, any>;
  }): Workspace {
    const id = `ws-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newWs: Workspace = {
      id,
      tenantId: params.tenantId,
      organizationId: params.organizationId,
      departmentId: params.departmentId || "dept-exec",
      teamId: params.teamId || "team-core",
      name: params.name,
      slug: params.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
      channels: params.channels || [
        { id: `chan-${Date.now()}-1`, name: "Primary YouTube Channel", type: "youtube", status: "connected" }
      ],
      status: "active",
      region: params.region || "asia-southeast1",
      billingProfile: {
        planId: "plan-pro",
        status: "active",
        tier: "pro",
        billingEmail: "admin@enterprise.ai",
        paymentMethodAttached: true
      },
      license: {
        licenseKey: `LIC-WS-${Date.now()}`,
        tier: "Enterprise Workspace",
        issuedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 365 * 86400000).toISOString(),
        maxUsers: 100,
        maxWorkspaces: 10,
        features: ["full_autonomous_suite", "custom_agents"]
      },
      configuration: { autoOptimize: true },
      metadata: params.metadata || {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    saasDb.saveWorkspace(newWs);

    // Initialize policy and usage
    const defaultPolicy: WorkspacePolicy = {
      workspaceId: id,
      securityPolicy: {
        dataIsolation: 'logical_tenant',
        ipWhitelist: [],
        mfaRequired: true
      },
      executionPolicy: {
        maxParallelJobs: 16,
        timeoutSeconds: 1800,
        allowedEngines: ['company-brain', 'evolution', 'decision', 'planner', 'agent-orchestrator']
      },
      quotaPolicy: {
        maxStorageGb: 500,
        maxRenderMinutes: 5000,
        maxAiTokens: 100000000,
        maxVoiceMinutes: 2000,
        maxImageGen: 2000,
        maxVideoUploads: 500,
        maxKnowledgeMb: 5000,
        maxGraphNodes: 100000,
        maxApiCallsPerDay: 500000,
        maxWorkerHoursPerMonth: 1000
      },
      retentionPolicy: {
        auditLogsDays: 180,
        executionArtifactsDays: 60
      },
      publishingPolicy: {
        requireApproval: true,
        autoPublishAllowed: true
      }
    };
    saasDb.savePolicy(defaultPolicy);

    const emptyMetrics = {
      storageBytes: 0,
      renderMinutes: 0,
      aiTokens: 0,
      voiceMinutes: 0,
      imageGenCount: 0,
      videoUploadCount: 0,
      knowledgeSizeBytes: 0,
      graphNodeCount: 0,
      apiCallsCount: 0,
      workerSeconds: 0
    };
    const todayStr = new Date().toISOString().split('T')[0];
    const monthStr = todayStr.substring(0, 7);
    const yearStr = todayStr.substring(0, 4);

    const usage: WorkspaceUsage = {
      workspaceId: id,
      daily: { [todayStr]: { ...emptyMetrics } },
      weekly: { "2026-W31": { ...emptyMetrics } },
      monthly: { [monthStr]: { ...emptyMetrics } },
      yearly: { [yearStr]: { ...emptyMetrics } },
      lifetime: { ...emptyMetrics }
    };
    saasDb.saveUsage(usage);

    saasDb.addAuditLog({
      tenantId: newWs.tenantId,
      organizationId: newWs.organizationId,
      workspaceId: newWs.id,
      userId: 'system-workspace-engine',
      action: 'WORKSPACE_CREATED',
      resource: `Workspace:${newWs.id}`,
      details: { name: newWs.name, slug: newWs.slug },
      ip: '127.0.0.1'
    });

    return newWs;
  }

  // 2. CLONE
  public static cloneWorkspace(workspaceId: string, newName: string): Workspace {
    const source = saasDb.getWorkspace(workspaceId);
    if (!source) throw new Error(`Source workspace ${workspaceId} not found`);

    const cloned = this.createWorkspace({
      tenantId: source.tenantId,
      organizationId: source.organizationId,
      departmentId: source.departmentId,
      teamId: source.teamId,
      name: newName,
      slug: `${source.slug}-clone-${Date.now()}`,
      channels: source.channels.map(c => ({ ...c, id: `chan-${Date.now()}-${Math.floor(Math.random() * 100)}` })),
      region: source.region,
      metadata: { ...source.metadata, clonedFrom: workspaceId }
    });

    cloned.status = 'cloned';
    saasDb.saveWorkspace(cloned);

    saasDb.addAuditLog({
      tenantId: cloned.tenantId,
      organizationId: cloned.organizationId,
      workspaceId: cloned.id,
      userId: 'system-workspace-engine',
      action: 'WORKSPACE_CLONED',
      resource: `Workspace:${cloned.id}`,
      details: { clonedFrom: workspaceId, newName },
      ip: '127.0.0.1'
    });

    return cloned;
  }

  // 3. ARCHIVE
  public static archiveWorkspace(workspaceId: string): Workspace {
    const ws = saasDb.getWorkspace(workspaceId);
    if (!ws) throw new Error(`Workspace ${workspaceId} not found`);

    ws.status = 'archived';
    saasDb.saveWorkspace(ws);

    saasDb.addAuditLog({
      tenantId: ws.tenantId,
      organizationId: ws.organizationId,
      workspaceId: ws.id,
      userId: 'system-workspace-engine',
      action: 'WORKSPACE_ARCHIVED',
      resource: `Workspace:${ws.id}`,
      details: { status: 'archived' },
      ip: '127.0.0.1'
    });

    return ws;
  }

  // 4. RESTORE
  public static restoreWorkspace(workspaceId: string): Workspace {
    const ws = saasDb.getWorkspace(workspaceId);
    if (!ws) throw new Error(`Workspace ${workspaceId} not found`);

    ws.status = 'active';
    saasDb.saveWorkspace(ws);

    saasDb.addAuditLog({
      tenantId: ws.tenantId,
      organizationId: ws.organizationId,
      workspaceId: ws.id,
      userId: 'system-workspace-engine',
      action: 'WORKSPACE_RESTORED',
      resource: `Workspace:${ws.id}`,
      details: { status: 'active' },
      ip: '127.0.0.1'
    });

    return ws;
  }

  // 5. IMPORT
  public static importWorkspace(data: any): Workspace {
    const wsData = data.workspace || data;
    const ws = this.createWorkspace({
      tenantId: wsData.tenantId || "tenant-prod-alpha",
      organizationId: wsData.organizationId || "org-enterprise-01",
      name: wsData.name || "Imported Workspace",
      slug: (wsData.slug || "imported-ws") + "-" + Date.now(),
      channels: wsData.channels || [],
      metadata: { importedAt: new Date().toISOString() }
    });

    saasDb.addAuditLog({
      tenantId: ws.tenantId,
      organizationId: ws.organizationId,
      workspaceId: ws.id,
      userId: 'system-workspace-engine',
      action: 'WORKSPACE_IMPORTED',
      resource: `Workspace:${ws.id}`,
      details: { importedName: ws.name },
      ip: '127.0.0.1'
    });

    return ws;
  }

  // 6. EXPORT
  public static exportWorkspace(workspaceId: string) {
    const ws = saasDb.getWorkspace(workspaceId);
    if (!ws) throw new Error(`Workspace ${workspaceId} not found`);

    const policy = saasDb.getPolicy(workspaceId);
    const usage = saasDb.getUsage(workspaceId);

    return {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      workspace: ws,
      policy,
      usage
    };
  }

  // 7. DUPLICATE
  public static duplicateWorkspace(workspaceId: string, duplicateName?: string): Workspace {
    return this.cloneWorkspace(workspaceId, duplicateName || `Copy of ${workspaceId}`);
  }

  // 8. SNAPSHOT
  public static createSnapshot(workspaceId: string) {
    const ws = saasDb.getWorkspace(workspaceId);
    if (!ws) throw new Error(`Workspace ${workspaceId} not found`);

    const snapshot = {
      snapshotId: `snap-${workspaceId}-${Date.now()}`,
      timestamp: new Date().toISOString(),
      workspaceState: ws,
      policyState: saasDb.getPolicy(workspaceId),
      usageState: saasDb.getUsage(workspaceId)
    };

    saasDb.addAuditLog({
      tenantId: ws.tenantId,
      organizationId: ws.organizationId,
      workspaceId: ws.id,
      userId: 'system-workspace-engine',
      action: 'WORKSPACE_SNAPSHOT_CREATED',
      resource: `Snapshot:${snapshot.snapshotId}`,
      details: { snapshotId: snapshot.snapshotId },
      ip: '127.0.0.1'
    });

    return snapshot;
  }

  // 9. TEMPLATE
  public static makeTemplate(workspaceId: string, templateName: string): Workspace {
    const ws = saasDb.getWorkspace(workspaceId);
    if (!ws) throw new Error(`Workspace ${workspaceId} not found`);

    const templateWs = this.cloneWorkspace(workspaceId, `Template: ${templateName}`);
    templateWs.status = 'template';
    saasDb.saveWorkspace(templateWs);

    saasDb.addAuditLog({
      tenantId: templateWs.tenantId,
      organizationId: templateWs.organizationId,
      workspaceId: templateWs.id,
      userId: 'system-workspace-engine',
      action: 'WORKSPACE_TEMPLATE_CREATED',
      resource: `Workspace:${templateWs.id}`,
      details: { templateName },
      ip: '127.0.0.1'
    });

    return templateWs;
  }
}
