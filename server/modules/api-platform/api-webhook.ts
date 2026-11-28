/**
 * SPRINT C9.5 — Enterprise Public API Platform & SDK
 * Enterprise Webhook Dispatcher & Event Hub
 */

import { apiDb, WebhookSubscription, WebhookDelivery } from "./api-db";

export type WebhookEventType =
  | 'publishing.completed'
  | 'rendering.completed'
  | 'subscription.updated'
  | 'invoice.paid'
  | 'quota.changed'
  | 'workspace.created'
  | 'channel.connected'
  | 'experiment.finished'
  | 'research.finished'
  | 'company_brain.decision';

export class ApiWebhookEngine {
  public static readonly SUPPORTED_EVENTS: WebhookEventType[] = [
    'publishing.completed',
    'rendering.completed',
    'subscription.updated',
    'invoice.paid',
    'quota.changed',
    'workspace.created',
    'channel.connected',
    'experiment.finished',
    'research.finished',
    'company_brain.decision'
  ];

  public static createSubscription(params: {
    appId: string;
    organizationId: string;
    targetUrl: string;
    events: string[];
  }): WebhookSubscription {
    const sub: WebhookSubscription = {
      id: `wh-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      appId: params.appId,
      organizationId: params.organizationId,
      targetUrl: params.targetUrl,
      events: params.events.length > 0 ? params.events : ['publishing.completed'],
      secret: `whsec_${Math.random().toString(36).substring(2, 12)}${Math.random().toString(36).substring(2, 10)}`,
      status: 'active',
      createdAt: new Date().toISOString(),
      failureCount: 0
    };

    apiDb.saveWebhook(sub);
    return sub;
  }

  public static pauseSubscription(subId: string): WebhookSubscription {
    const sub = apiDb.getWebhook(subId);
    if (!sub) throw new Error(`Webhook ${subId} not found`);

    sub.status = 'paused';
    apiDb.saveWebhook(sub);
    return sub;
  }

  public static resumeSubscription(subId: string): WebhookSubscription {
    const sub = apiDb.getWebhook(subId);
    if (!sub) throw new Error(`Webhook ${subId} not found`);

    sub.status = 'active';
    sub.failureCount = 0;
    apiDb.saveWebhook(sub);
    return sub;
  }

  public static updateEvents(subId: string, events: string[]): WebhookSubscription {
    const sub = apiDb.getWebhook(subId);
    if (!sub) throw new Error(`Webhook ${subId} not found`);

    sub.events = events;
    apiDb.saveWebhook(sub);
    return sub;
  }

  public static publishEvent(event: WebhookEventType, payload: Record<string, any>, orgId?: string): WebhookDelivery[] {
    const allWebhooks = apiDb.getWebhooks();
    const matching = allWebhooks.filter(w => {
      if (w.status !== 'active') return false;
      if (orgId && w.organizationId !== orgId) return false;
      return w.events.includes('*') || w.events.includes(event);
    });

    const deliveries: WebhookDelivery[] = [];

    // HONESTY (K4): no HTTP request is ever made to the subscriber URL —
    // there is no dispatcher implementation. Previously this recorded a
    // fabricated "200 OK / success / random duration" delivery for every
    // event. Record the truth instead: not sent (statusCode 0, success false,
    // duration 0). Real delivery requires implementing the HTTP POST here.
    matching.forEach(sub => {
      const delivery: WebhookDelivery = {
        id: `del-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        subscriptionId: sub.id,
        event,
        payload: {
          event,
          timestamp: new Date().toISOString(),
          data: payload
        },
        statusCode: 0, // 0 = no HTTP response: nothing was sent
        success: false,
        durationMs: 0,
        timestamp: new Date().toISOString()
      };

      apiDb.addDelivery(delivery);
      deliveries.push(delivery);
    });

    return deliveries;
  }

  public static testWebhookDispatch(subscriptionId: string): WebhookDelivery {
    const sub = apiDb.getWebhook(subscriptionId);
    if (!sub) throw new Error(`Webhook subscription ${subscriptionId} not found`);

    const delivery: WebhookDelivery = {
      id: `del-test-${Date.now()}`,
      subscriptionId: sub.id,
      event: (sub.events[0] || 'publishing.completed') as WebhookEventType,
      payload: {
        event: sub.events[0] || 'publishing.completed',
        testMessage: 'Simulated webhook ping from Autonomous CEO Platform. No HTTP request was made: webhook dispatch is not implemented.',
        timestamp: new Date().toISOString(),
        subscriptionId: sub.id
      },
      // HONESTY (K4): no HTTP request is made. Was a fabricated 200/38ms success.
      statusCode: 0, // 0 = no HTTP response: nothing was sent
      success: false,
      durationMs: 0,
      timestamp: new Date().toISOString()
    };

    apiDb.addDelivery(delivery);
    return delivery;
  }
}
