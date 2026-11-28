/**
 * REST API Performance & Latency Metrics
 * Middleware and registry for tracking HTTP endpoint throughput, latencies (p95/p99), and response statuses.
 */

import { Request, Response, NextFunction } from "express";

export interface EndpointMetric {
  endpoint: string;
  method: string;
  requestCount: number;
  averageLatencyMs: number;
  p95LatencyMs: number;
  p99LatencyMs: number;
  errorsCount: number;
  timeoutsCount: number;
  cacheHitCount: number;
  averagePayloadBytes: number;
}

export interface ApiMetricsReport {
  totalRequests: number;
  totalErrors: number;
  globalAverageLatencyMs: number;
  endpoints: EndpointMetric[];
}

class ApiMetricsTracker {
  private metricsMap: Map<string, {
    method: string;
    endpoint: string;
    count: number;
    latencies: number[];
    errors: number;
    timeouts: number;
    cacheHits: number;
    payloadSizes: number[];
  }> = new Map();

  public recordRequest(
    method: string,
    endpoint: string,
    latencyMs: number,
    statusCode: number,
    payloadSizeBytes: number = 0,
    cacheHit: boolean = false
  ) {
    const key = `${method.toUpperCase()} ${endpoint}`;
    let record = this.metricsMap.get(key);

    if (!record) {
      record = {
        method: method.toUpperCase(),
        endpoint,
        count: 0,
        latencies: [],
        errors: 0,
        timeouts: 0,
        cacheHits: 0,
        payloadSizes: [],
      };
      this.metricsMap.set(key, record);
    }

    record.count += 1;
    record.latencies.push(latencyMs);
    if (record.latencies.length > 500) record.latencies.shift();

    record.payloadSizes.push(payloadSizeBytes);
    if (record.payloadSizes.length > 200) record.payloadSizes.shift();

    if (statusCode >= 400) {
      record.errors += 1;
    }
    if (statusCode === 504) {
      record.timeouts += 1;
    }
    if (cacheHit) {
      record.cacheHits += 1;
    }
  }

  public getReport(): ApiMetricsReport {
    let totalReqs = 0;
    let totalErr = 0;
    let totalLatencySum = 0;
    let totalLatencyCount = 0;

    const endpoints: EndpointMetric[] = [];

    this.metricsMap.forEach((val) => {
      totalReqs += val.count;
      totalErr += val.errors;

      const sorted = [...val.latencies].sort((a, b) => a - b);
      const count = sorted.length;
      const avgLatency = count > 0 ? sorted.reduce((a, b) => a + b, 0) / count : 0;

      totalLatencySum += val.latencies.reduce((a, b) => a + b, 0);
      totalLatencyCount += count;

      const p95Idx = Math.floor(count * 0.95);
      const p99Idx = Math.floor(count * 0.99);

      const p95 = count > 0 ? sorted[p95Idx] || sorted[count - 1] : 0;
      const p99 = count > 0 ? sorted[p99Idx] || sorted[count - 1] : 0;

      const payloadCount = val.payloadSizes.length;
      const avgPayload = payloadCount > 0 ? val.payloadSizes.reduce((a, b) => a + b, 0) / payloadCount : 0;

      endpoints.push({
        endpoint: val.endpoint,
        method: val.method,
        requestCount: val.count,
        averageLatencyMs: Number(avgLatency.toFixed(1)),
        p95LatencyMs: Number(p95.toFixed(1)),
        p99LatencyMs: Number(p99.toFixed(1)),
        errorsCount: val.errors,
        timeoutsCount: val.timeouts,
        cacheHitCount: val.cacheHits,
        averagePayloadBytes: Math.round(avgPayload),
      });
    });

    const globalAvg = totalLatencyCount > 0 ? Number((totalLatencySum / totalLatencyCount).toFixed(1)) : 0;

    return {
      totalRequests: totalReqs,
      totalErrors: totalErr,
      globalAverageLatencyMs: globalAvg,
      endpoints,
    };
  }
}

export const apiMetricsTracker = new ApiMetricsTracker();

export function apiMetricsMiddleware(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;
    const routePath = req.route ? req.route.path : req.path;
    const endpoint = req.baseUrl ? `${req.baseUrl}${routePath}` : routePath;
    const contentLength = Number(res.getHeader("content-length") || 0);

    apiMetricsTracker.recordRequest(
      req.method,
      endpoint,
      duration,
      res.statusCode,
      contentLength
    );
  });

  next();
}
