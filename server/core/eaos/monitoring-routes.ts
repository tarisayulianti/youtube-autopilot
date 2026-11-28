/**
 * @file monitoring-routes.ts
 * @description Enterprise Autonomous Operating System (EAOS) v2 Monitoring and Telemetry REST APIs.
 * Exposes system endpoints for tracking registered background daemon status, uptime, resource consumption,
 * and automated supervisor actions.
 *
 * @architecture REST API Layer
 * @cohesion High - Strictly maps monitoring paths to RuntimeRegistry queries.
 * @coupling Low - Communicates exclusively via RuntimeRegistry and RuntimeSupervisor singleton.
 */

import { Router, Request, Response } from 'express';
import { RuntimeRegistry } from './runtime-registry';
import { RuntimeSupervisor } from './runtime-supervisor';

const router = Router();

/**
 * GET /system/runtimes
 * Returns the comprehensive, standardized list of all registered background runtimes and their current operational status.
 */
router.get('/runtimes', (req: Request, res: Response) => {
  try {
    const registry = RuntimeRegistry.getInstance();
    const runtimes = registry.listRuntimes();
    
    res.json({
      success: true,
      data: runtimes,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: {
        message: err.message || 'Failed to list system runtimes',
        code: 'INTERNAL_SERVER_ERROR'
      }
    });
  }
});

/**
 * GET /system/runtime/health
 * Aggregates runtime telemetry and returns a system-wide health evaluation report.
 */
router.get('/runtime/health', (req: Request, res: Response) => {
  try {
    const registry = RuntimeRegistry.getInstance();
    const runtimes = registry.listRuntimes();
    
    const totalCount = runtimes.length;
    const runningCount = runtimes.filter(r => r.status === 'running').length;
    const failedCount = runtimes.filter(r => r.status === 'failed').length;
    const stoppedCount = runtimes.filter(r => r.status === 'stopped' || r.status === 'idle').length;
    
    let systemStatus: 'healthy' | 'degraded' | 'critical' = 'healthy';
    if (failedCount === totalCount && totalCount > 0) {
      systemStatus = 'critical';
    } else if (failedCount > 0) {
      systemStatus = 'degraded';
    }
    
    const report = {
      systemStatus,
      totalCount,
      runningCount,
      failedCount,
      stoppedCount,
      timestamp: new Date().toISOString(),
      runtimesSummary: runtimes.map(r => ({
        id: r.id,
        name: r.name,
        status: r.status,
        uptimeSeconds: r.uptimeSeconds,
        restartCount: r.healthMetrics.restartCount,
        memoryUsageBytes: r.healthMetrics.memoryUsageBytes,
        cpuUsagePercent: r.healthMetrics.cpuUsagePercent
      }))
    };
    
    res.json({
      success: true,
      data: report,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: {
        message: err.message || 'Failed to generate system health report',
        code: 'INTERNAL_SERVER_ERROR'
      }
    });
  }
});

/**
 * GET /system/runtime/:id
 * Fetches the explicit, detailed record of a single registered background runtime by its ID.
 */
router.get('/runtime/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const registry = RuntimeRegistry.getInstance();
    const runtime = registry.getRuntime(id);
    
    if (!runtime) {
      return res.status(404).json({
        success: false,
        data: null,
        error: {
          message: `System runtime with ID '${id}' was not found in the registry`,
          code: 'RUNTIME_NOT_FOUND'
        }
      });
    }
    
    res.json({
      success: true,
      data: runtime,
      error: null
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      data: null,
      error: {
        message: err.message || 'Failed to retrieve runtime details',
        code: 'INTERNAL_SERVER_ERROR'
      }
    });
  }
});

export default router;
