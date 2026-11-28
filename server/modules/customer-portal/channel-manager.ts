/**
 * SPRINT C9.3 — Enterprise Customer Portal
 * Channel Manager - Self-Service Multi-Channel Integration
 */

import { portalDb, PortalChannel } from "./portal-db";

export class ChannelManager {
  public static getAllChannels(wsId?: string): PortalChannel[] {
    return portalDb.getChannels(wsId);
  }

  public static connectChannel(params: {
    workspaceId: string;
    name: string;
    platform: PortalChannel['platform'];
    isPrimary?: boolean;
  }): PortalChannel {
    const ch: PortalChannel = {
      id: `pch-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      workspaceId: params.workspaceId,
      name: params.name,
      platform: params.platform,
      status: 'connected',
      isPrimary: params.isPrimary || false,
      publishingStatus: 'active',
      connectedAt: new Date().toISOString(),
      lastSyncAt: new Date().toISOString()
    };

    portalDb.saveChannel(ch);
    portalDb.addActivity('SYSTEM', 'CHANNEL_CONNECTED', { channelId: ch.id, name: ch.name, platform: ch.platform });
    return ch;
  }

  public static disconnectChannel(id: string): PortalChannel {
    const list = portalDb.getChannels();
    const ch = list.find(c => c.id === id);
    if (!ch) throw new Error(`Channel ${id} not found`);

    ch.status = 'disconnected';
    ch.publishingStatus = 'paused';
    portalDb.saveChannel(ch);
    portalDb.addActivity('SYSTEM', 'CHANNEL_DISCONNECTED', { channelId: ch.id });
    return ch;
  }

  public static reconnectChannel(id: string): PortalChannel {
    const list = portalDb.getChannels();
    const ch = list.find(c => c.id === id);
    if (!ch) throw new Error(`Channel ${id} not found`);

    ch.status = 'connected';
    ch.publishingStatus = 'active';
    ch.lastSyncAt = new Date().toISOString();
    portalDb.saveChannel(ch);
    portalDb.addActivity('SYSTEM', 'CHANNEL_RECONNECTED', { channelId: ch.id });
    return ch;
  }

  public static archiveChannel(id: string): PortalChannel {
    const list = portalDb.getChannels();
    const ch = list.find(c => c.id === id);
    if (!ch) throw new Error(`Channel ${id} not found`);

    ch.status = 'archived';
    ch.publishingStatus = 'paused';
    portalDb.saveChannel(ch);
    portalDb.addActivity('SYSTEM', 'CHANNEL_ARCHIVED', { channelId: ch.id });
    return ch;
  }
}
