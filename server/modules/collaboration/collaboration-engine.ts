/**
 * @file collaboration-engine.ts
 * @description Collaborative Workflows Engine handling Task Assignments, Review Queues, Approval Queues, & CEO Override.
 */

import { collaborationDb, ApprovalRequest } from "./organization-db";

export interface CollaborationTask {
  taskId: string;
  organizationId: string;
  departmentId: string;
  teamId: string;
  projectId: string;
  workspaceId: string;
  channelId: string;
  title: string;
  assignedToUserId: string;
  createdByUserId: string;
  type: "SCRIPT_DRAFT" | "THUMBNAIL_DESIGN" | "VIDEO_RENDER" | "STRATEGY_REVIEW" | "PUBLISHING_SIGNOFF";
  status: "DRAFT" | "REVIEW" | "APPROVED" | "REJECTED" | "REVISION" | "PUBLISHED" | "ARCHIVED";
  dueAt: string;
  createdAt: string;
  updatedAt: string;
}

class CollaborationEngine {
  private static instance: CollaborationEngine;
  private tasks: Map<string, CollaborationTask> = new Map();

  private constructor() {
    this.seedDefaultTask();
  }

  public static getInstance(): CollaborationEngine {
    if (!CollaborationEngine.instance) {
      CollaborationEngine.instance = new CollaborationEngine();
    }
    return CollaborationEngine.instance;
  }

  private seedDefaultTask() {
    const task: CollaborationTask = {
      taskId: "task-001",
      organizationId: "org-default-001",
      departmentId: "dept-media-001",
      teamId: "team-tech-content",
      projectId: "proj-youtube-scaling",
      workspaceId: "ws-default-prod",
      channelId: "chan-master-001",
      title: "Review Script & Thumbnail for Episode 42",
      assignedToUserId: "user-operator-1",
      createdByUserId: "user-iyusyusup_a_gmail_com",
      type: "STRATEGY_REVIEW",
      status: "APPROVED",
      dueAt: new Date(Date.now() + 86400000).toISOString(),
      createdAt: new Date(Date.now() - 7200000).toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.tasks.set(task.taskId, task);
  }

  public getTasksByOrg(organizationId: string = "org-default-001"): CollaborationTask[] {
    return Array.from(this.tasks.values()).filter(t => t.organizationId === organizationId);
  }

  public getReviewQueue(organizationId: string = "org-default-001"): CollaborationTask[] {
    return Array.from(this.tasks.values()).filter(t => t.organizationId === organizationId && (t.status === "REVIEW" || t.status === "REVISION"));
  }

  public getApprovalQueue(organizationId: string = "org-default-001"): ApprovalRequest[] {
    return Array.from(collaborationDb.approvals.values()).filter(a => a.organizationId === organizationId && a.status === "REVIEW");
  }

  public createTask(
    organizationId: string,
    departmentId: string,
    teamId: string,
    projectId: string,
    workspaceId: string,
    channelId: string,
    title: string,
    assignedToUserId: string,
    createdByUserId: string,
    type: "SCRIPT_DRAFT" | "THUMBNAIL_DESIGN" | "VIDEO_RENDER" | "STRATEGY_REVIEW" | "PUBLISHING_SIGNOFF",
    dueAt: string = new Date(Date.now() + 86400000).toISOString()
  ): CollaborationTask {
    const taskId = `task-${Date.now()}`;
    const task: CollaborationTask = {
      taskId,
      organizationId,
      departmentId,
      teamId,
      projectId,
      workspaceId,
      channelId,
      title,
      assignedToUserId,
      createdByUserId,
      type,
      status: "DRAFT",
      dueAt,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.tasks.set(taskId, task);
    return task;
  }

  public updateTaskStatus(taskId: string, status: "DRAFT" | "REVIEW" | "APPROVED" | "REJECTED" | "REVISION" | "PUBLISHED" | "ARCHIVED"): CollaborationTask | null {
    const task = this.tasks.get(taskId);
    if (!task) return null;

    task.status = status;
    task.updatedAt = new Date().toISOString();
    this.tasks.set(taskId, task);
    return task;
  }

  public applyCEOOverride(approvalId: string, ceoUserId: string, comment: string): ApprovalRequest | null {
    const approval = collaborationDb.approvals.get(approvalId);
    if (!approval) return null;

    approval.status = "APPROVED";
    approval.ceoOverride = true;
    approval.comments.push({
      userId: ceoUserId,
      text: `[EXECUTIVE CEO OVERRIDE]: ${comment}`,
      timestamp: new Date().toISOString()
    });
    approval.updatedAt = new Date().toISOString();

    collaborationDb.approvals.set(approvalId, approval);
    return approval;
  }
}

export const collaborationEngine = CollaborationEngine.getInstance();
