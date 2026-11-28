/**
 * @file activity-engine.ts
 * @description Centralized Enterprise Activity Logging Engine tracking Workspace, Channel, Publishing, Decision, & Security Events.
 */

import { collaborationDb, ActivityRecord } from "./organization-db";

class ActivityEngine {
  private static instance: ActivityEngine;

  private constructor() {}

  public static getInstance(): ActivityEngine {
    if (!ActivityEngine.instance) {
      ActivityEngine.instance = new ActivityEngine();
    }
    return ActivityEngine.instance;
  }

  public recordActivity(
    organizationId: string,
    userId: string,
    userName: string,
    action: string,
    category: "WORKSPACE" | "CHANNEL" | "PUBLISHING" | "RENDER" | "DECISION" | "EXECUTIVE" | "SECURITY" | "OPERATIONS",
    details: string,
    metadata?: {
      departmentId?: string;
      teamId?: string;
      projectId?: string;
      workspaceId?: string;
      channelId?: string;
    }
  ): ActivityRecord {
    const activity: ActivityRecord = {
      activityId: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      organizationId,
      departmentId: metadata?.departmentId,
      teamId: metadata?.teamId,
      projectId: metadata?.projectId,
      workspaceId: metadata?.workspaceId || "ws-default-prod",
      channelId: metadata?.channelId || "chan-master-001",
      userId,
      userName,
      action,
      category,
      details,
      timestamp: new Date().toISOString()
    };

    collaborationDb.activities.unshift(activity); // Add to front of timeline
    if (collaborationDb.activities.length > 500) {
      collaborationDb.activities.pop();
    }
    return activity;
  }

  public getActivityFeed(
    organizationId: string = "org-default-001",
    category?: string,
    limit: number = 50
  ): ActivityRecord[] {
    let list = collaborationDb.activities.filter(a => a.organizationId === organizationId);
    if (category) {
      list = list.filter(a => a.category === category);
    }
    return list.slice(0, limit);
  }
}

export const activityEngine = ActivityEngine.getInstance();
