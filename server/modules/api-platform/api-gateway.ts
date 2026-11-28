/**
 * SPRINT C9.5 — Enterprise Public API Platform & SDK
 * Master API Gateway Engine
 */

import { ApiKeyEngine } from "./api-key-engine";
import { ApiRateLimiter, RateLimitStatus } from "./api-rate-limiter";
import { ApiAnalyticsEngine } from "./api-analytics";
import { ApiVersioningEngine } from "./api-versioning";

export interface GatewayRouteRule {
  pathPattern: string;
  targetModule: string;
  requiredScope: string;
  allowPublic: boolean;
  rateLimitRpm: number;
}

export interface GatewayExecutionResult {
  authorized: boolean;
  statusCode: number;
  headers: Record<string, string>;
  error?: string;
  version: string;
  rateLimitStatus?: RateLimitStatus;
}

export class ApiGateway {
  private static routes: GatewayRouteRule[] = [
    { pathPattern: '/api/v1/health', targetModule: 'HealthModule', requiredScope: 'public', allowPublic: true, rateLimitRpm: 10000 },
    { pathPattern: '/api/v1/developers', targetModule: 'DeveloperModule', requiredScope: 'read:developers', allowPublic: false, rateLimitRpm: 1000 },
    { pathPattern: '/api/v1/apps', targetModule: 'AppModule', requiredScope: 'read:apps', allowPublic: false, rateLimitRpm: 1000 },
    { pathPattern: '/api/v1/keys', targetModule: 'KeyModule', requiredScope: 'write:keys', allowPublic: false, rateLimitRpm: 500 },
    { pathPattern: '/api/v1/webhooks', targetModule: 'WebhookModule', requiredScope: 'write:webhooks', allowPublic: false, rateLimitRpm: 1000 },
    { pathPattern: '/api/v1/analytics', targetModule: 'AnalyticsModule', requiredScope: 'read:analytics', allowPublic: false, rateLimitRpm: 2000 },
    { pathPattern: '/api/v1/company-brain', targetModule: 'CompanyBrain', requiredScope: 'execute:brain', allowPublic: false, rateLimitRpm: 500 },
    { pathPattern: '/api/v1/agents', targetModule: 'AgentOrchestrator', requiredScope: 'execute:agents', allowPublic: false, rateLimitRpm: 500 },
    { pathPattern: '/api/v1/workflows', targetModule: 'WorkflowEngine', requiredScope: 'execute:workflows', allowPublic: false, rateLimitRpm: 500 }
  ];

  public static getApiRegistry(): GatewayRouteRule[] {
    return this.routes;
  }

  public static processRequest(params: {
    path: string;
    method: string;
    apiKeyHeader?: string;
    versionHeader?: string;
    ipAddress?: string;
  }): GatewayExecutionResult {
    const startTime = Date.now();
    const version = ApiVersioningEngine.normalizeVersionHeader(params.versionHeader);
    const versionHeaders = ApiVersioningEngine.buildVersionHeaders(version);

    // Find rule
    const rule = this.routes.find(r => params.path.startsWith(r.pathPattern.replace('/v1', `/${version}`))) ||
                 this.routes.find(r => params.path.includes(r.targetModule.toLowerCase())) ||
                 { pathPattern: params.path, targetModule: 'GenericService', requiredScope: 'read:generic', allowPublic: false, rateLimitRpm: 1000 };

    if (rule.allowPublic && !params.apiKeyHeader) {
      return {
        authorized: true,
        statusCode: 200,
        headers: {
          ...versionHeaders,
          'X-Gateway-Policy': 'public'
        },
        version
      };
    }

    // SECURITY (W5, butir 8): no demo fallback. A missing key used to be
    // silently replaced with a hard-coded demo key that the key engine
    // accepted as a live credential. Missing keys and demo keys are now
    // both rejected with 401; a demo key is never a valid credential.
    const providedKey = params.apiKeyHeader;
    if (!providedKey || providedKey === 'demo-api-key') {
      const demoKey = providedKey === 'demo-api-key';
      ApiAnalyticsEngine.logRequest({
        apiKeyId: 'unknown',
        appId: 'unknown',
        organizationId: 'unknown',
        endpoint: params.path,
        method: params.method,
        statusCode: 401,
        latencyMs: Date.now() - startTime,
        consumerIp: params.ipAddress
      });

      return {
        authorized: false,
        statusCode: 401,
        headers: versionHeaders,
        error: demoKey
          ? 'demo key tidak berlaku: demo key is not a valid API key. Create a real API key and send it as a Bearer token or x-api-key header.'
          : 'Invalid or missing API key. Provide a valid Bearer token or x-api-key header.',
        version
      };
    }

    const key = ApiKeyEngine.validateAndTouch(providedKey);

    if (!key) {
      ApiAnalyticsEngine.logRequest({
        apiKeyId: 'unknown',
        appId: 'unknown',
        organizationId: 'unknown',
        endpoint: params.path,
        method: params.method,
        statusCode: 401,
        latencyMs: Date.now() - startTime,
        consumerIp: params.ipAddress
      });

      return {
        authorized: false,
        statusCode: 401,
        headers: versionHeaders,
        error: 'Invalid or missing API key. Provide a valid Bearer token or x-api-key header.',
        version
      };
    }

    // Scope check
    if (!ApiKeyEngine.checkScope(key, rule.requiredScope)) {
      ApiAnalyticsEngine.logRequest({
        apiKeyId: key.id,
        appId: key.appId,
        organizationId: key.organizationId,
        endpoint: params.path,
        method: params.method,
        statusCode: 403,
        latencyMs: Date.now() - startTime,
        consumerIp: params.ipAddress
      });

      return {
        authorized: false,
        statusCode: 403,
        headers: versionHeaders,
        error: `Insufficient key scopes. Required scope: ${rule.requiredScope}`,
        version
      };
    }

    // Rate Limiting check
    const rateLimitStatus = ApiRateLimiter.checkLimit(key.id, key.organizationId, key.rateLimitRpm);
    const rateLimitHeaders = ApiRateLimiter.getRateLimitHeaders(rateLimitStatus);

    if (!rateLimitStatus.allowed) {
      ApiAnalyticsEngine.logRequest({
        apiKeyId: key.id,
        appId: key.appId,
        organizationId: key.organizationId,
        endpoint: params.path,
        method: params.method,
        statusCode: 429,
        latencyMs: Date.now() - startTime,
        consumerIp: params.ipAddress
      });

      return {
        authorized: false,
        statusCode: 429,
        headers: { ...versionHeaders, ...rateLimitHeaders },
        error: rateLimitStatus.burstExceeded ? 'Burst rate limit exceeded.' : 'Rate limit quota exceeded.',
        version,
        rateLimitStatus
      };
    }

    // Success log
    ApiAnalyticsEngine.logRequest({
      apiKeyId: key.id,
      appId: key.appId,
      organizationId: key.organizationId,
      endpoint: params.path,
      method: params.method,
      statusCode: 200,
      latencyMs: Date.now() - startTime,
      consumerIp: params.ipAddress
    });

    return {
      authorized: true,
      statusCode: 200,
      headers: { ...versionHeaders, ...rateLimitHeaders, 'X-Gateway-Routing-Target': rule.targetModule },
      version,
      rateLimitStatus
    };
  }
}
