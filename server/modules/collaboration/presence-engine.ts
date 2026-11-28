/**
 * @file presence-engine.ts
 * @description Real-Time Team Presence Engine tracking user activity states, workspaces, channels, & typing/review status.
 */

import { collaborationDb, PresenceRecord } from "./organization-db";

class PresenceEngine {
  private static instance: PresenceEngine;

  private constructor() {}

  public static getInstance(): PresenceEngine {
    if (!PresenceEngine.instance) {
      PresenceEngine.instance = new PresenceEngine();
    }
    return PresenceEngine.instance;
  }

  public updatePresence(
    userId: string,
    userName: string,
    teamId: string,
    status: "ONLINE" | "OFFLINE" | "IDLE" | "BUSY" | "EDITING" | "REVIEWING" | "PUBLISHING" | "RENDERING" | "TYPING",
    activeScope?: { workspaceId?: string; channelId?: string; projectId?: string }
  ): PresenceRecord {
    const record: PresenceRecord = {
      userId,
      userName,
      teamId,
      status,
      activeScope,
      lastSeenAt: new Date().toISOString()
    };

    collaborationDb.presence.set(userId, record);
    return record;
  }

  public getTeamPresence(teamId: string): PresenceRecord[] {
    return Array.from(collaborationDb.presence.values()).filter(p => p.teamId === teamId);
  }

  public getAllPresence(): PresenceRecord[] {
    return Array.from(collaborationDb.presence.values());
  }
}

export const presenceEngine = PresenceEngine.getInstance();
