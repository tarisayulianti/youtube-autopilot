/**
 * SPRINT C9.1 — Enterprise SaaS Core Foundation
 * Organization & Workspace Policy Engine
 */

import { saasDb, WorkspacePolicy, OrganizationPolicy } from "./saas-db";

export class OrganizationPolicyEngine {
  public static getWorkspacePolicy(workspaceId: string): WorkspacePolicy {
    let policy = saasDb.getPolicy(workspaceId);
    if (!policy) {
      policy = {
        workspaceId,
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
      saasDb.savePolicy(policy);
    }
    return policy;
  }

  public static updateWorkspacePolicy(workspaceId: string, updates: Partial<WorkspacePolicy>): WorkspacePolicy {
    const existing = this.getWorkspacePolicy(workspaceId);
    const updated: WorkspacePolicy = {
      ...existing,
      securityPolicy: { ...existing.securityPolicy, ...(updates.securityPolicy || {}) },
      executionPolicy: { ...existing.executionPolicy, ...(updates.executionPolicy || {}) },
      quotaPolicy: { ...existing.quotaPolicy, ...(updates.quotaPolicy || {}) },
      retentionPolicy: { ...existing.retentionPolicy, ...(updates.retentionPolicy || {}) },
      publishingPolicy: { ...existing.publishingPolicy, ...(updates.publishingPolicy || {}) }
    };

    saasDb.savePolicy(updated);

    saasDb.addAuditLog({
      tenantId: 'system',
      organizationId: 'system',
      workspaceId,
      userId: 'system-policy-engine',
      action: 'POLICY_UPDATED',
      resource: `WorkspacePolicy:${workspaceId}`,
      details: { updatedKeys: Object.keys(updates) },
      ip: '127.0.0.1'
    });

    return updated;
  }

  public static evaluateExecutionPolicy(workspaceId: string, requestedJobCount: number): { allowed: boolean; reason?: string } {
    const policy = this.getWorkspacePolicy(workspaceId);
    if (requestedJobCount > policy.executionPolicy.maxParallelJobs) {
      return {
        allowed: false,
        reason: `Job count ${requestedJobCount} exceeds max parallel limit of ${policy.executionPolicy.maxParallelJobs}`
      };
    }
    return { allowed: true };
  }
}
