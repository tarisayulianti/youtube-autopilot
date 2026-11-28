/**
 * SPRINT C9.5 — Enterprise Public API Platform & SDK
 * API Database & Persistent In-Memory State Store
 */

export interface DeveloperAccount {
  id: string;
  email: string;
  fullName: string;
  organizationId: string;
  tier: 'free' | 'developer' | 'business' | 'enterprise';
  status: 'active' | 'suspended';
  createdAt: string;
}

export interface DeveloperApp {
  id: string;
  developerId: string;
  organizationId: string;
  name: string;
  description: string;
  appType: 'web' | 'mobile' | 'backend' | 'agent' | 'custom';
  status: 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface ApiKey {
  id: string;
  appId: string;
  organizationId: string;
  keyPrefix: string; // e.g. "pk_live_1234"
  keyHash: string;
  name: string;
  scopes: string[]; // e.g. ["read:analytics", "write:publishing", "execute:agents"]
  status: 'active' | 'suspended' | 'revoked';
  rateLimitRpm: number;
  rateLimitRph: number;
  rateLimitRpd: number;
  createdAt: string;
  expiresAt: string | null;
  lastUsedAt: string | null;
}

export interface WebhookSubscription {
  id: string;
  appId: string;
  organizationId: string;
  targetUrl: string;
  events: string[]; // e.g. ["publishing.completed", "rendering.completed", "invoice.paid"]
  secret: string;
  status: 'active' | 'paused' | 'disabled';
  createdAt: string;
  failureCount: number;
}

export interface WebhookDelivery {
  id: string;
  subscriptionId: string;
  event: string;
  payload: Record<string, any>;
  statusCode: number;
  success: boolean;
  durationMs: number;
  timestamp: string;
}

export interface ApiMetricRecord {
  id: string;
  apiKeyId: string;
  appId: string;
  organizationId: string;
  endpoint: string;
  method: string;
  statusCode: number;
  latencyMs: number;
  timestamp: string;
  consumerIp: string;
}

export class ApiDatabase {
  private developers: Map<string, DeveloperAccount> = new Map();
  private apps: Map<string, DeveloperApp> = new Map();
  private apiKeys: Map<string, ApiKey> = new Map();
  private webhooks: Map<string, WebhookSubscription> = new Map();
  private deliveries: Map<string, WebhookDelivery> = new Map();
  private metrics: ApiMetricRecord[] = [];

  constructor() {
    this.seedDefaults();
  }

  private seedDefaults() {
    const dev: DeveloperAccount = {
      id: 'dev-001',
      email: 'dev@enterprise.corp',
      fullName: 'Chief Platform Integrator',
      organizationId: 'org-enterprise-01',
      tier: 'enterprise',
      status: 'active',
      createdAt: new Date().toISOString()
    };
    this.developers.set(dev.id, dev);

    const app: DeveloperApp = {
      id: 'app-001',
      developerId: dev.id,
      organizationId: dev.organizationId,
      name: 'Autonomous CEO Platform Connector',
      description: 'Production integration client for CRM and ERP automation.',
      appType: 'backend',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.apps.set(app.id, app);

    const key: ApiKey = {
      id: 'key-001',
      appId: app.id,
      organizationId: app.organizationId,
      keyPrefix: 'pk_live_e8f9',
      keyHash: 'hash_pk_live_e8f9_secret_key_prod',
      name: 'Production Master Key',
      scopes: ['*'],
      status: 'active',
      rateLimitRpm: 1000,
      rateLimitRph: 50000,
      rateLimitRpd: 1000000,
      createdAt: new Date().toISOString(),
      expiresAt: null,
      lastUsedAt: new Date().toISOString()
    };
    this.apiKeys.set(key.id, key);

    const sub: WebhookSubscription = {
      id: 'wh-001',
      appId: app.id,
      organizationId: app.organizationId,
      targetUrl: 'https://api.enterprise.corp/webhooks/ceo-events',
      events: ['publishing.completed', 'rendering.completed', 'invoice.paid', 'company_brain.decision'],
      secret: 'whsec_98f7a6b5c4d3e2f1',
      status: 'active',
      createdAt: new Date().toISOString(),
      failureCount: 0
    };
    this.webhooks.set(sub.id, sub);

    // Initial seed metrics
    this.metrics.push({
      id: 'metric-001',
      apiKeyId: key.id,
      appId: app.id,
      organizationId: app.organizationId,
      endpoint: '/api/v1/agents/execute',
      method: 'POST',
      statusCode: 200,
      latencyMs: 142,
      timestamp: new Date().toISOString(),
      consumerIp: '192.168.1.100'
    });
  }

  // Developer Methods
  public getDevelopers(): DeveloperAccount[] {
    return Array.from(this.developers.values());
  }

  public getDeveloper(id: string): DeveloperAccount | undefined {
    return this.developers.get(id);
  }

  public saveDeveloper(dev: DeveloperAccount): DeveloperAccount {
    this.developers.set(dev.id, dev);
    return dev;
  }

  // App Methods
  public getApps(developerId?: string): DeveloperApp[] {
    const list = Array.from(this.apps.values());
    if (developerId) return list.filter(a => a.developerId === developerId);
    return list;
  }

  public getApp(id: string): DeveloperApp | undefined {
    return this.apps.get(id);
  }

  public saveApp(app: DeveloperApp): DeveloperApp {
    this.apps.set(app.id, app);
    return app;
  }

  // API Key Methods
  public getApiKeys(appId?: string): ApiKey[] {
    const list = Array.from(this.apiKeys.values());
    if (appId) return list.filter(k => k.appId === appId);
    return list;
  }

  public getApiKey(id: string): ApiKey | undefined {
    return this.apiKeys.get(id);
  }

  public saveApiKey(key: ApiKey): ApiKey {
    this.apiKeys.set(key.id, key);
    return key;
  }

  // Webhook Methods
  public getWebhooks(appId?: string): WebhookSubscription[] {
    const list = Array.from(this.webhooks.values());
    if (appId) return list.filter(w => w.appId === appId);
    return list;
  }

  public getWebhook(id: string): WebhookSubscription | undefined {
    return this.webhooks.get(id);
  }

  public saveWebhook(wh: WebhookSubscription): WebhookSubscription {
    this.webhooks.set(wh.id, wh);
    return wh;
  }

  public addDelivery(del: WebhookDelivery): WebhookDelivery {
    this.deliveries.set(del.id, del);
    return del;
  }

  public getDeliveries(subscriptionId?: string): WebhookDelivery[] {
    const list = Array.from(this.deliveries.values());
    if (subscriptionId) return list.filter(d => d.subscriptionId === subscriptionId);
    return list;
  }

  // Metrics Methods
  public recordMetric(m: ApiMetricRecord): void {
    this.metrics.push(m);
    if (this.metrics.length > 5000) {
      this.metrics.shift();
    }
  }

  public getMetrics(limit: number = 100): ApiMetricRecord[] {
    return this.metrics.slice(-limit).reverse();
  }
}

export const apiDb = new ApiDatabase();
