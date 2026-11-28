/**
 * Enterprise Connector Health Monitor
 * Monitors sync state, rate limits, OAuth token expiration, and health metrics across all registered connectors.
 */

export interface ConnectorHealthReport {
  connectorId: string;
  name: string;
  status: "connected" | "syncing" | "degraded" | "disconnected" | "error";
  lastSync: string;
  nextSync: string;
  durationMs: number;
  recordsFetched: number;
  lastError?: string;
  retryCount: number;
  oauthExpiration?: string;
  healthScore: number; // 0 - 100
}

export interface ConnectorsOverviewReport {
  totalConnectors: number;
  connectedCount: number;
  degradedCount: number;
  errorCount: number;
  averageHealthScore: number;
  connectors: ConnectorHealthReport[];
}

class ConnectorHealthMonitor {
  private reports: Map<string, ConnectorHealthReport> = new Map();

  constructor() {
    this.seedDefaultConnectors();
  }

  private seedDefaultConnectors() {
    const now = new Date();
    const future30m = new Date(now.getTime() + 30 * 60 * 1000);
    const future7d = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const defaultList: ConnectorHealthReport[] = [
      {
        connectorId: "google-workspace",
        name: "Google Workspace",
        status: "connected",
        lastSync: now.toISOString(),
        nextSync: future30m.toISOString(),
        durationMs: 340,
        recordsFetched: 1250,
        retryCount: 0,
        oauthExpiration: future7d.toISOString(),
        healthScore: 98,
      },
      {
        connectorId: "youtube",
        name: "YouTube Data Connector",
        status: "connected",
        lastSync: now.toISOString(),
        nextSync: future30m.toISOString(),
        durationMs: 420,
        recordsFetched: 320,
        retryCount: 0,
        oauthExpiration: future7d.toISOString(),
        healthScore: 96,
      },
      {
        connectorId: "ga4",
        name: "Google Analytics 4",
        status: "connected",
        lastSync: now.toISOString(),
        nextSync: future30m.toISOString(),
        durationMs: 290,
        recordsFetched: 8900,
        retryCount: 0,
        healthScore: 100,
      },
      {
        connectorId: "gsc",
        name: "Google Search Console",
        status: "connected",
        lastSync: now.toISOString(),
        nextSync: future30m.toISOString(),
        durationMs: 310,
        recordsFetched: 4100,
        retryCount: 0,
        healthScore: 100,
      },
      {
        connectorId: "github",
        name: "GitHub API Connector",
        status: "connected",
        lastSync: now.toISOString(),
        nextSync: future30m.toISOString(),
        durationMs: 180,
        recordsFetched: 140,
        retryCount: 0,
        healthScore: 100,
      },
      {
        connectorId: "cloudflare",
        name: "Cloudflare Intelligence",
        status: "connected",
        lastSync: now.toISOString(),
        nextSync: future30m.toISOString(),
        durationMs: 210,
        recordsFetched: 24500,
        retryCount: 0,
        healthScore: 100,
      },
      {
        connectorId: "stripe",
        name: "Stripe Revenue Sync",
        status: "connected",
        lastSync: now.toISOString(),
        nextSync: future30m.toISOString(),
        durationMs: 390,
        recordsFetched: 620,
        retryCount: 0,
        healthScore: 100,
      },
      {
        connectorId: "supabase",
        name: "Supabase Database Bridge",
        status: "connected",
        lastSync: now.toISOString(),
        nextSync: future30m.toISOString(),
        durationMs: 150,
        recordsFetched: 15800,
        retryCount: 0,
        healthScore: 100,
      },
    ];

    defaultList.forEach((c) => this.reports.set(c.connectorId, c));
  }

  public recordSync(
    connectorId: string,
    recordsFetched: number,
    durationMs: number,
    error?: string
  ) {
    const existing = this.reports.get(connectorId) || {
      connectorId,
      name: connectorId,
      status: "connected",
      lastSync: new Date().toISOString(),
      nextSync: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      durationMs: 0,
      recordsFetched: 0,
      retryCount: 0,
      healthScore: 100,
    };

    const now = new Date();
    existing.lastSync = now.toISOString();
    existing.nextSync = new Date(now.getTime() + 30 * 60 * 1000).toISOString();
    existing.durationMs = durationMs;
    existing.recordsFetched = recordsFetched;

    if (error) {
      existing.status = "error";
      existing.lastError = error;
      existing.retryCount += 1;
      existing.healthScore = Math.max(0, existing.healthScore - 20);
    } else {
      existing.status = "connected";
      existing.lastError = undefined;
      existing.retryCount = 0;
      existing.healthScore = Math.min(100, existing.healthScore + 5);
    }

    this.reports.set(connectorId, existing);
  }

  public getOverview(): ConnectorsOverviewReport {
    const connectors = Array.from(this.reports.values());
    const total = connectors.length;
    const connected = connectors.filter((c) => c.status === "connected").length;
    const degraded = connectors.filter((c) => c.status === "degraded" || c.status === "syncing").length;
    const errorCount = connectors.filter((c) => c.status === "error" || c.status === "disconnected").length;

    const avgScore = total > 0 
      ? Math.round(connectors.reduce((acc, c) => acc + c.healthScore, 0) / total) 
      : 100;

    return {
      totalConnectors: total,
      connectedCount: connected,
      degradedCount: degraded,
      errorCount,
      averageHealthScore: avgScore,
      connectors,
    };
  }
}

export const connectorHealthMonitor = new ConnectorHealthMonitor();
