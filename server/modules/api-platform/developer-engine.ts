/**
 * SPRINT C9.5 — Enterprise Public API Platform & SDK
 * Developer Core Engine
 */

import { apiDb, DeveloperAccount, DeveloperApp } from "./api-db";
import { ApiKeyEngine } from "./api-key-engine";
import { ApiWebhookEngine } from "./api-webhook";

export class DeveloperEngine {
  public static getDevelopers(): DeveloperAccount[] {
    return apiDb.getDevelopers();
  }

  public static registerDeveloper(params: {
    email: string;
    fullName: string;
    organizationId: string;
    tier?: DeveloperAccount['tier'];
  }): DeveloperAccount {
    const existing = apiDb.getDevelopers().find(d => d.email.toLowerCase() === params.email.toLowerCase());
    if (existing) return existing;

    const dev: DeveloperAccount = {
      id: `dev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      email: params.email,
      fullName: params.fullName,
      organizationId: params.organizationId,
      tier: params.tier || 'developer',
      status: 'active',
      createdAt: new Date().toISOString()
    };

    apiDb.saveDeveloper(dev);
    return dev;
  }

  public static getApps(developerId?: string): DeveloperApp[] {
    return apiDb.getApps(developerId);
  }

  public static createApp(params: {
    developerId: string;
    organizationId: string;
    name: string;
    description: string;
    appType?: DeveloperApp['appType'];
  }): { app: DeveloperApp; initialKey: any } {
    const app: DeveloperApp = {
      id: `app-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      developerId: params.developerId,
      organizationId: params.organizationId,
      name: params.name,
      description: params.description,
      appType: params.appType || 'web',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    apiDb.saveApp(app);

    // Auto generate initial API key
    const initialKey = ApiKeyEngine.createKey({
      appId: app.id,
      organizationId: app.organizationId,
      name: `${app.name} Primary Key`,
      scopes: ['*']
    });

    return { app, initialKey };
  }

  public static archiveApp(appId: string): DeveloperApp {
    const app = apiDb.getApp(appId);
    if (!app) throw new Error(`App ${appId} not found`);

    app.status = 'archived';
    app.updatedAt = new Date().toISOString();
    apiDb.saveApp(app);
    return app;
  }
}
