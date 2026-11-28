/**
 * SPRINT C9.9 — Enterprise Production Operations Center
 * Operations Center REST Route Mapping
 */

import { Router, Request, Response } from 'express';
import { operationsDb } from './operations-db';
import { operationsEngine } from './operations-engine';
import { fleetMonitor } from './fleet-monitor';
import { tenantMonitor } from './tenant-monitor';
import { workspaceMonitor } from './workspace-monitor';
import { regionMonitor } from './region-monitor';
import { serviceMonitor } from './service-monitor';
import { deploymentMonitor } from './deployment-monitor';
import { incidentManager } from './incident-manager';
import { maintenanceManager } from './maintenance-manager';
import { changeManager } from './change-manager';
import { releaseManager } from './release-manager';
import { capacityManager } from './capacity-manager';
import { slaMonitor } from './sla-monitor';
import { sloMonitor } from './slo-monitor';
import { errorBudgetTracker } from './error-budget';
import { uptimeMonitor } from './uptime-monitor';
import { costMonitor } from './cost-monitor';
import { usageMonitor } from './usage-monitor';
import { operationsAudit } from './operations-audit';
import { OperationsCertificationEngine } from './operations-certification';

export const operationsRouter = Router();

// Standard response wrapper helper
const sendStandardJson = (res: Response, success: boolean, data: any, error: any = null, status = 200) => {
  res.status(status).json({
    success,
    data,
    error
  });
};

// 1. Overview & Health
operationsRouter.get('/overview', (req: Request, res: Response) => {
  try {
    const services = serviceMonitor.getMicroservicesState();
    const activeIncidents = incidentManager.getIncidents().filter(i => i.status !== 'RESOLVED').length;
    const activeMaintenances = maintenanceManager.getMaintenances().filter(m => m.status === 'IN_PROGRESS').length;
    const sla = slaMonitor.calculateSLAMetrics();

    sendStandardJson(res, true, {
      services,
      activeIncidents,
      activeMaintenances,
      sla
    });
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

// 2. Fleet Status
operationsRouter.get('/fleet', (req: Request, res: Response) => {
  try {
    const nodes = fleetMonitor.getFleetNodes();
    sendStandardJson(res, true, nodes);
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

// 3. Regions Status
operationsRouter.get('/regions', (req: Request, res: Response) => {
  try {
    const regionalHealth = regionMonitor.getRegionalHealth();
    sendStandardJson(res, true, regionalHealth);
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

// 4. Tenant Health
operationsRouter.get('/tenants', (req: Request, res: Response) => {
  try {
    const tenants = tenantMonitor.getTenantHealth();
    sendStandardJson(res, true, tenants);
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

// 5. Workspace Activity
operationsRouter.get('/workspaces', (req: Request, res: Response) => {
  try {
    const metrics = workspaceMonitor.getWorkspaceMetrics();
    sendStandardJson(res, true, metrics);
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

// 6. microservices
operationsRouter.get('/services', (req: Request, res: Response) => {
  try {
    const state = serviceMonitor.getMicroservicesState();
    sendStandardJson(res, true, state);
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

// 7. Deployments
operationsRouter.get('/deployments', (req: Request, res: Response) => {
  try {
    const list = deploymentMonitor.getDeployments();
    sendStandardJson(res, true, list);
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

operationsRouter.post('/deployments/canary', (req: Request, res: Response) => {
  try {
    const { service, version, region, deployedBy } = req.body;
    if (!service || !version || !region) {
      return sendStandardJson(res, false, null, { message: 'Missing parameters' }, 400);
    }
    const dep = deploymentMonitor.registerCanaryRelease(service, version, region, deployedBy || 'SRE Console');
    sendStandardJson(res, true, dep);
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

// 8. Incidents Control
operationsRouter.get('/incidents', (req: Request, res: Response) => {
  try {
    const list = incidentManager.getIncidents();
    sendStandardJson(res, true, list);
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

operationsRouter.post('/incidents/declare', (req: Request, res: Response) => {
  try {
    const { title, severity, serviceAffected, initialNote } = req.body;
    if (!title || !severity || !serviceAffected) {
      return sendStandardJson(res, false, null, { message: 'Missing parameters' }, 400);
    }
    const inc = incidentManager.fileIncident(title, severity, serviceAffected, initialNote || 'Emergency event flagged.');
    sendStandardJson(res, true, inc);
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

operationsRouter.post('/incidents/timeline', (req: Request, res: Response) => {
  try {
    const { incidentId, note } = req.body;
    if (!incidentId || !note) {
      return sendStandardJson(res, false, null, { message: 'Missing incidentId or note' }, 400);
    }
    const ok = incidentManager.updateTimeline(incidentId, note);
    sendStandardJson(res, ok, { success: ok });
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

operationsRouter.post('/incidents/resolve', (req: Request, res: Response) => {
  try {
    const { incidentId, rootCause, mitigation } = req.body;
    if (!incidentId || !rootCause || !mitigation) {
      return sendStandardJson(res, false, null, { message: 'Missing required parameters' }, 400);
    }
    const ok = incidentManager.resolveIncident(incidentId, rootCause, mitigation);
    sendStandardJson(res, ok, { success: ok });
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

// 9. Maintenance Scheduling
operationsRouter.get('/maintenance', (req: Request, res: Response) => {
  try {
    const list = maintenanceManager.getMaintenances();
    sendStandardJson(res, true, list);
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

operationsRouter.post('/maintenance/schedule', (req: Request, res: Response) => {
  try {
    const { title, type, targetRegion, startTime, endTime, approvedBy } = req.body;
    if (!title || !type || !targetRegion || !startTime || !endTime) {
      return sendStandardJson(res, false, null, { message: 'Missing required maintenance bounds' }, 400);
    }
    const m = maintenanceManager.requestMaintenanceWindow(title, type, targetRegion, startTime, endTime, approvedBy || 'Operations Admin');
    sendStandardJson(res, true, m);
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

// 10. Capacity & Cost Insights
operationsRouter.get('/capacity', (req: Request, res: Response) => {
  try {
    capacityManager.simulateUsageGrowth(); // Drifts metrics dynamically
    const data = capacityManager.getCapacityState();
    sendStandardJson(res, true, data);
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

operationsRouter.get('/costs', (req: Request, res: Response) => {
  try {
    const data = costMonitor.getCostBreakdown();
    sendStandardJson(res, true, data);
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

// 11. SLOs, Budgets, and Uptime reports
operationsRouter.get('/slos', (req: Request, res: Response) => {
  try {
    const slos = sloMonitor.getSLOs();
    const budgets = errorBudgetTracker.getErrorBudgets();
    const uptime = uptimeMonitor.getUptimeReports();
    sendStandardJson(res, true, {
      slos,
      budgets,
      uptime
    });
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

// 12. Logs & Change Requests
operationsRouter.get('/audits', (req: Request, res: Response) => {
  try {
    const logs = operationsAudit.getAudits();
    sendStandardJson(res, true, logs);
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

operationsRouter.get('/changes', (req: Request, res: Response) => {
  try {
    const list = changeManager.getRFCs();
    sendStandardJson(res, true, list);
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});

// 13. Certification Endpoint
operationsRouter.get('/certify', (req: Request, res: Response) => {
  try {
    const report = OperationsCertificationEngine.runCertification();
    sendStandardJson(res, true, report);
  } catch (err: any) {
    sendStandardJson(res, false, null, { message: err.message }, 500);
  }
});
