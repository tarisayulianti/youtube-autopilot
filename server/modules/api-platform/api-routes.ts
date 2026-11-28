/**
 * SPRINT C9.5 — Enterprise Public API Platform & SDK
 * Express Router Module
 */

import { Router, Request, Response } from "express";
import { DeveloperPortalEngine } from "./developer-portal";
import { DeveloperEngine } from "./developer-engine";
import { ApiKeyEngine } from "./api-key-engine";
import { ApiWebhookEngine } from "./api-webhook";
import { ApiAnalyticsEngine } from "./api-analytics";
import { ApiSdkEngine } from "./api-sdk";
import { ApiHealthEngine } from "./api-health";
import { ApiGateway } from "./api-gateway";

export const apiPlatformRouter = Router();

// Middleware: Gateway simulation
apiPlatformRouter.use((req: Request, res: Response, next) => {
  const authHeader = req.headers['authorization'] || req.headers['x-api-key'] as string;
  const versionHeader = req.headers['x-api-version'] as string;

  const gwResult = ApiGateway.processRequest({
    path: req.originalUrl || req.path,
    method: req.method,
    apiKeyHeader: authHeader,
    versionHeader,
    ipAddress: req.ip
  });

  // Attach headers
  Object.entries(gwResult.headers).forEach(([k, v]) => {
    res.setHeader(k, v);
  });

  if (!gwResult.authorized && !req.path.startsWith('/health') && !req.path.startsWith('/docs') && !req.path.startsWith('/sdk')) {
    return res.status(gwResult.statusCode).json({
      success: false,
      data: null,
      error: {
        code: gwResult.statusCode === 429 ? 'RATE_LIMIT_EXCEEDED' : 'UNAUTHORIZED',
        message: gwResult.error || 'Access denied'
      }
    });
  }

  next();
});

// Master Overview
apiPlatformRouter.get("/", (req: Request, res: Response) => {
  try {
    const overview = DeveloperPortalEngine.getPortalOverview();
    res.json({ success: true, data: overview, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// Health Endpoint
apiPlatformRouter.get("/health", (req: Request, res: Response) => {
  try {
    const report = ApiHealthEngine.getHealthReport();
    res.json({ success: true, data: report, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// Developer Accounts
apiPlatformRouter.get("/developers", (req: Request, res: Response) => {
  try {
    const devs = DeveloperEngine.getDevelopers();
    res.json({ success: true, data: devs, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

apiPlatformRouter.post("/developers", (req: Request, res: Response) => {
  try {
    const dev = DeveloperEngine.registerDeveloper(req.body);
    res.json({ success: true, data: dev, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// Applications
apiPlatformRouter.get("/apps", (req: Request, res: Response) => {
  try {
    const developerId = req.query.developerId as string;
    const apps = DeveloperEngine.getApps(developerId);
    res.json({ success: true, data: apps, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

apiPlatformRouter.post("/apps", (req: Request, res: Response) => {
  try {
    const result = DeveloperEngine.createApp(req.body);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

apiPlatformRouter.post("/apps/:id/archive", (req: Request, res: Response) => {
  try {
    const app = DeveloperEngine.archiveApp(req.params.id);
    res.json({ success: true, data: app, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// API Keys
apiPlatformRouter.post("/keys", (req: Request, res: Response) => {
  try {
    const result = ApiKeyEngine.createKey(req.body);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

apiPlatformRouter.post("/keys/:id/rotate", (req: Request, res: Response) => {
  try {
    const result = ApiKeyEngine.rotateKey(req.params.id);
    res.json({ success: true, data: result, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

apiPlatformRouter.post("/keys/:id/suspend", (req: Request, res: Response) => {
  try {
    const key = ApiKeyEngine.suspendKey(req.params.id);
    res.json({ success: true, data: key, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

apiPlatformRouter.post("/keys/:id/revoke", (req: Request, res: Response) => {
  try {
    const key = ApiKeyEngine.revokeKey(req.params.id);
    res.json({ success: true, data: key, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// Webhooks
apiPlatformRouter.post("/webhooks", (req: Request, res: Response) => {
  try {
    const sub = ApiWebhookEngine.createSubscription(req.body);
    res.json({ success: true, data: sub, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

apiPlatformRouter.post("/webhooks/:id/test", (req: Request, res: Response) => {
  try {
    const delivery = ApiWebhookEngine.testWebhookDispatch(req.params.id);
    res.json({ success: true, data: delivery, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

apiPlatformRouter.post("/webhooks/:id/pause", (req: Request, res: Response) => {
  try {
    const sub = ApiWebhookEngine.pauseSubscription(req.params.id);
    res.json({ success: true, data: sub, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

apiPlatformRouter.post("/webhooks/:id/resume", (req: Request, res: Response) => {
  try {
    const sub = ApiWebhookEngine.resumeSubscription(req.params.id);
    res.json({ success: true, data: sub, error: null });
  } catch (err: any) {
    res.status(400).json({ success: false, data: null, error: { message: err.message } });
  }
});

// Analytics
apiPlatformRouter.get("/analytics", (req: Request, res: Response) => {
  try {
    const appId = req.query.appId as string;
    const orgId = req.query.orgId as string;
    const summary = ApiAnalyticsEngine.getSummary(appId, orgId);
    res.json({ success: true, data: summary, error: null });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// SDK Architectures
apiPlatformRouter.get("/sdk", (req: Request, res: Response) => {
  try {
    const lang = req.query.language as string;
    if (lang) {
      const spec = ApiSdkEngine.getSdkSpec(lang);
      res.json({ success: true, data: spec, error: null });
    } else {
      const allSpecs = ApiSdkEngine.getSdkArchitectures();
      res.json({ success: true, data: allSpecs, error: null });
    }
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});

// API Documentation Matrix
apiPlatformRouter.get("/docs", (req: Request, res: Response) => {
  try {
    const registry = ApiGateway.getApiRegistry();
    const webhookEvents = ApiWebhookEngine.SUPPORTED_EVENTS;
    res.json({
      success: true,
      data: {
        title: 'Autonomous CEO Enterprise API Documentation',
        version: 'v1',
        baseUrl: 'https://api.autonomousceo.ai',
        endpoints: registry,
        webhookEvents,
        authentication: 'Bearer Token or X-API-Key Header',
        rateLimits: '1,000 RPM default per key. Higher enterprise tiers available.'
      },
      error: null
    });
  } catch (err: any) {
    res.status(500).json({ success: false, data: null, error: { message: err.message } });
  }
});
