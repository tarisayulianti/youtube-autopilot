/**
 * SPRINT C9.5 — Enterprise Public API Platform & SDK
 * Developer Portal Aggregator Engine
 */

import { DeveloperEngine } from "./developer-engine";
import { apiDb } from "./api-db";
import { ApiAnalyticsEngine } from "./api-analytics";
import { ApiMonitor } from "./api-monitor";
import { ApiSdkEngine } from "./api-sdk";
import { ApiGateway } from "./api-gateway";

export class DeveloperPortalEngine {
  public static getPortalOverview() {
    const developers = DeveloperEngine.getDevelopers();
    const apps = DeveloperEngine.getApps();
    const keys = apiDb.getApiKeys();
    const webhooks = apiDb.getWebhooks();
    const deliveries = apiDb.getDeliveries();
    const analytics = ApiAnalyticsEngine.getSummary();
    const monitor = ApiMonitor.getMonitorReport();
    const sdks = ApiSdkEngine.getSdkArchitectures();
    const registry = ApiGateway.getApiRegistry();

    return {
      developers,
      apps,
      keys,
      webhooks,
      recentDeliveries: deliveries.slice(-10).reverse(),
      analytics,
      health: monitor,
      sdks,
      apiRegistry: registry
    };
  }
}
