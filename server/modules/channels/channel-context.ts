/**
 * @file channel-context.ts
 * @description Channel Context Resolver Middleware ensuring every request executes within an explicit Channel boundary.
 */

import { Request, Response, NextFunction } from "express";
import { channelDb, ChannelRecord, ChannelProfileRecord, AnalyticsProfileRecord, PublishingProfileRecord } from "./channel-db";

export interface ChannelContext {
  workspaceId: string;
  channelId: string;
  organizationId: string;
  language: string;
  region: string;
  timezone: string;
  channel: ChannelRecord;
  profile: ChannelProfileRecord;
  analyticsProfile: AnalyticsProfileRecord;
  publishingProfile: PublishingProfileRecord;
}

export interface ChannelAuthenticatedRequest extends Request {
  channelContext?: ChannelContext;
}

export class ChannelContextResolver {
  public defaultChannelId = "chan-master-001";
  public defaultWorkspaceId = "ws-default-prod";
  public defaultOrganizationId = "org-default-001";

  public resolveContext(req: Request): ChannelContext {
    const headerWsId = (req.headers["x-workspace-id"] as string) || (req.query.workspaceId as string) || (req.body?.workspaceId as string);
    const headerChanId = (req.headers["x-channel-id"] as string) || (req.query.channelId as string) || (req.body?.channelId as string);
    const targetChanId = headerChanId && channelDb.channels.has(headerChanId) ? headerChanId : this.defaultChannelId;

    const channel = channelDb.channels.get(targetChanId)!;
    const profile = channelDb.profiles.get(targetChanId)!;
    const analyticsProfile = channelDb.analyticsProfiles.get(targetChanId)!;
    const publishingProfile = channelDb.publishingProfiles.get(targetChanId)!;

    const effectiveWorkspaceId = headerWsId || channel?.workspaceId || this.defaultWorkspaceId;

    return {
      workspaceId: effectiveWorkspaceId,
      channelId: targetChanId,
      organizationId: this.defaultOrganizationId,
      language: channel?.language || "en",
      region: channel?.region || "asia-southeast1",
      timezone: channel?.timezone || "Asia/Jakarta",
      channel,
      profile,
      analyticsProfile,
      publishingProfile
    };
  }

  public validateChannelOwnership(channelId: string, workspaceId: string): boolean {
    const channel = channelDb.channels.get(channelId);
    if (!channel) return false;
    return channel.workspaceId === workspaceId;
  }

  public middleware() {
    return (req: ChannelAuthenticatedRequest, res: Response, next: NextFunction) => {
      req.channelContext = this.resolveContext(req);
      next();
    };
  }
}

export const channelContextResolver = new ChannelContextResolver();
