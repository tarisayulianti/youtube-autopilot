/**
 * @file approval-engine.ts
 * @description Enterprise Approval Engine supporting Single/Multi/Sequential/Parallel/Emergency/Auto modes, Timeline, & History.
 */

import { collaborationDb, ApprovalRequest } from "./organization-db";

export interface ApprovalTimelineEvent {
  eventId: string;
  approvalId: string;
  actorUserId: string;
  action: "SUBMITTED" | "APPROVED" | "REJECTED" | "REVISED" | "OVERRIDDEN" | "AUTO_APPROVED";
  comment?: string;
  timestamp: string;
}

class ApprovalEngine {
  private static instance: ApprovalEngine;
  private timeline: ApprovalTimelineEvent[] = [];

  private constructor() {
    this.timeline.push({
      eventId: "tl-001",
      approvalId: "app-001",
      actorUserId: "user-iyusyusup_a_gmail_com",
      action: "APPROVED",
      comment: "Approved for immediate automated distribution.",
      timestamp: new Date().toISOString()
    });
  }

  public static getInstance(): ApprovalEngine {
    if (!ApprovalEngine.instance) {
      ApprovalEngine.instance = new ApprovalEngine();
    }
    return ApprovalEngine.instance;
  }

  public createApprovalRequest(
    organizationId: string,
    departmentId: string,
    teamId: string,
    projectId: string,
    workspaceId: string,
    channelId: string,
    title: string,
    type: "PUBLISHING" | "THUMBNAIL" | "TITLE" | "STRATEGY" | "EXECUTIVE",
    requestedByUserId: string,
    approverUserIds: string[],
    mode: "SINGLE" | "MULTI" | "SEQUENTIAL" | "PARALLEL" | "EMERGENCY" | "AUTO" = "SINGLE"
  ): ApprovalRequest {
    const approvalId = `app-${Date.now()}`;
    const autoApprove = mode === "AUTO";

    const request: ApprovalRequest = {
      approvalId,
      organizationId,
      departmentId,
      teamId,
      projectId,
      workspaceId,
      channelId,
      title,
      type,
      requestedByUserId,
      approverUserIds,
      mode,
      status: autoApprove ? "APPROVED" : "REVIEW",
      ceoOverride: false,
      comments: autoApprove ? [{ userId: "SYSTEM", text: "Auto-approved per policy rule", timestamp: new Date().toISOString() }] : [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    collaborationDb.approvals.set(approvalId, request);

    this.timeline.push({
      eventId: `tl-${Date.now()}`,
      approvalId,
      actorUserId: requestedByUserId,
      action: autoApprove ? "AUTO_APPROVED" : "SUBMITTED",
      timestamp: new Date().toISOString()
    });

    return request;
  }

  public processApprovalDecision(
    approvalId: string,
    actorUserId: string,
    decision: "APPROVED" | "REJECTED" | "REVISION",
    comment: string = ""
  ): ApprovalRequest | null {
    const request = collaborationDb.approvals.get(approvalId);
    if (!request) return null;

    if (decision === "APPROVED") {
      request.status = "APPROVED";
    } else if (decision === "REJECTED") {
      request.status = "REJECTED";
    } else {
      request.status = "REVISION";
    }

    if (comment) {
      request.comments.push({ userId: actorUserId, text: comment, timestamp: new Date().toISOString() });
    }
    request.updatedAt = new Date().toISOString();

    collaborationDb.approvals.set(approvalId, request);

    this.timeline.push({
      eventId: `tl-${Date.now()}`,
      approvalId,
      actorUserId,
      action: decision === "REVISION" ? "REVISED" : decision,
      comment,
      timestamp: new Date().toISOString()
    });

    return request;
  }

  public getApprovalTimeline(approvalId: string): ApprovalTimelineEvent[] {
    return this.timeline.filter(t => t.approvalId === approvalId);
  }

  public getApprovalHistoryByOrg(organizationId: string = "org-default-001"): ApprovalRequest[] {
    return Array.from(collaborationDb.approvals.values()).filter(a => a.organizationId === organizationId);
  }
}

export const approvalEngine = ApprovalEngine.getInstance();
