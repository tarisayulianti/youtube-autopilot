/**
 * @file marketing-manager.ts
 * @description Enterprise Marketing Manager for EAOS v2.
 * Oversees campaigns, target audience segmentation, customer acquisition channels, engagement rates, and attribution analytics.
 *
 * @architecture Enterprise Business Operating Layer
 * @cohesion High - Focused on campaign orchestration, audience tracking, and marketing attribution.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface MarketingCampaign {
  id: string;
  name: string;
  targetAudienceSegment: string;
  budget: number;
  channel: 'DIGITAL' | 'EVENT' | 'CONTENT' | 'SOCIAL' | 'PARTNER';
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'COMPLETED';
  leadsAcquired: number;
  startDate: Date;
  endDate?: Date;
}

export class MarketingManager {
  private static instance: MarketingManager;
  private eventDispatcher = EventDispatcher.getInstance();
  private campaigns: Map<string, MarketingCampaign> = new Map();

  private constructor() {
    this.seedDefaultCampaigns();
  }

  public static getInstance(): MarketingManager {
    if (!MarketingManager.instance) {
      MarketingManager.instance = new MarketingManager();
    }
    return MarketingManager.instance;
  }

  private seedDefaultCampaigns(): void {
    this.campaigns.set('cmp-2026-q1', {
      id: 'cmp-2026-q1',
      name: 'Autonomous EAOS v2 Product Launch',
      targetAudienceSegment: 'Enterprise CTOs & Software Architects',
      budget: 45000,
      channel: 'DIGITAL',
      status: 'ACTIVE',
      leadsAcquired: 128,
      startDate: new Date()
    });
  }

  /**
   * Launches a new marketing growth campaign.
   */
  public async startCampaign(data: Omit<MarketingCampaign, 'id' | 'status' | 'leadsAcquired' | 'startDate'>): Promise<MarketingCampaign> {
    const campaign: MarketingCampaign = {
      ...data,
      id: `cmp-${Math.random().toString(36).substring(2, 6)}-${Date.now()}`,
      status: 'ACTIVE',
      leadsAcquired: 0,
      startDate: new Date()
    };

    this.campaigns.set(campaign.id, campaign);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'marketing.campaign.started',
        source: 'marketing-manager',
        payload: { campaignId: campaign.id, name: campaign.name, channel: campaign.channel, budget: campaign.budget }
      })
    );

    return campaign;
  }

  /**
   * Concludes an active campaign and publishes metrics.
   */
  public async completeCampaign(id: string, totalLeadsAcquired: number): Promise<boolean> {
    const cmp = this.campaigns.get(id);
    if (!cmp) return false;

    cmp.status = 'COMPLETED';
    cmp.leadsAcquired = totalLeadsAcquired;
    cmp.endDate = new Date();
    this.campaigns.set(id, cmp);

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'marketing.campaign.completed',
        source: 'marketing-manager',
        payload: { campaignId: id, name: cmp.name, leadsAcquired: totalLeadsAcquired }
      })
    );

    return true;
  }

  public getCampaign(id: string): MarketingCampaign | null {
    return this.campaigns.get(id) || null;
  }

  public listCampaigns(): MarketingCampaign[] {
    return Array.from(this.campaigns.values());
  }
}
