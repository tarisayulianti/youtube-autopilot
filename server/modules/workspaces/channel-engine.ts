/**
 * @file channel-engine.ts
 * @description Workspace Channel Engine linking single or multiple YouTube channels to a workspace.
 */

import { workspaceDb, WorkspaceChannel } from "./workspace-db";

class ChannelEngine {
  private static instance: ChannelEngine;

  private constructor() {}

  public static getInstance(): ChannelEngine {
    if (!ChannelEngine.instance) {
      ChannelEngine.instance = new ChannelEngine();
    }
    return ChannelEngine.instance;
  }

  public getWorkspaceChannels(workspaceId: string): WorkspaceChannel[] {
    return Array.from(workspaceDb.channels.values()).filter(c => c.workspaceId === workspaceId);
  }

  public addChannel(
    workspaceId: string,
    youtubeChannelId: string,
    title: string,
    customUrl: string,
    subscriberCount: number = 0,
    isPrimary: boolean = false
  ): WorkspaceChannel {
    const channelId = `chan-${Date.now()}`;

    // If making primary, un-primary existing channels in workspace
    if (isPrimary) {
      const existing = this.getWorkspaceChannels(workspaceId);
      existing.forEach(c => {
        c.isPrimary = false;
        workspaceDb.channels.set(c.channelId, c);
      });
    }

    const newChannel: WorkspaceChannel = {
      channelId,
      workspaceId,
      youtubeChannelId,
      title,
      customUrl,
      isPrimary,
      subscriberCount,
      status: "ACTIVE",
      addedAt: new Date().toISOString()
    };

    workspaceDb.channels.set(channelId, newChannel);
    return newChannel;
  }

  public setPrimaryChannel(workspaceId: string, channelId: string): boolean {
    const channels = this.getWorkspaceChannels(workspaceId);
    const target = channels.find(c => c.channelId === channelId);
    if (!target) return false;

    channels.forEach(c => {
      c.isPrimary = c.channelId === channelId;
      workspaceDb.channels.set(c.channelId, c);
    });

    return true;
  }

  public disconnectChannel(channelId: string): boolean {
    const channel = workspaceDb.channels.get(channelId);
    if (!channel) return false;

    channel.status = "DISCONNECTED";
    workspaceDb.channels.set(channelId, channel);
    return true;
  }

  public getChannelHealth(channelId: string) {
    const channel = workspaceDb.channels.get(channelId);
    if (!channel) return null;

    return {
      channelId: channel.channelId,
      title: channel.title,
      status: channel.status,
      oauthTokenStatus: "VALID",
      syncStatus: "SYNCHRONIZED",
      lastSyncedAt: new Date().toISOString(),
      healthScore: channel.status === "ACTIVE" ? 100 : 0
    };
  }
}

export const channelEngine = ChannelEngine.getInstance();
