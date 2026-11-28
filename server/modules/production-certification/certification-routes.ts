/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Express REST Routing Layer
 */

import { Router, Request, Response } from "express";
import { CertificationEngine } from "./certification-engine";
import { certificationHealth } from "./certification-health";

export const certificationRouter = Router();

// Standardized envelope formatter
const sendSuccess = (res: Response, data: any) => {
  res.json({
    success: true,
    data,
    error: null
  });
};

const sendError = (res: Response, message: string, status = 500) => {
  res.status(status).json({
    success: false,
    data: null,
    error: { message }
  });
};

// GET overview / latest certification run
certificationRouter.get("/overview", (req: Request, res: Response) => {
  try {
    const report = CertificationEngine.getLatestReport();
    sendSuccess(res, report);
  } catch (err: any) {
    sendError(res, err.message || "Failed to retrieve overview");
  }
});

// GET health check
certificationRouter.get("/health", (req: Request, res: Response) => {
  try {
    const health = certificationHealth.checkHealth();
    sendSuccess(res, health);
  } catch (err: any) {
    sendError(res, err.message || "Failed to retrieve health status");
  }
});

// GET individual scores/categories
certificationRouter.get("/architecture", (req: Request, res: Response) => {
  try {
    const report = CertificationEngine.getLatestReport();
    sendSuccess(res, {
      score: report.scores.architecture,
      validations: {
        architecture: report.validations.architecture,
        dependency: report.validations.dependency
      }
    });
  } catch (err: any) {
    sendError(res, err.message || "Failed to retrieve architecture report");
  }
});

certificationRouter.get("/security", (req: Request, res: Response) => {
  try {
    const report = CertificationEngine.getLatestReport();
    sendSuccess(res, {
      score: report.scores.security,
      state: report.securityState,
      validations: {
        security: report.validations.security,
        tenant: report.validations.tenant,
        identity: report.validations.identity,
        audit: report.validations.audit
      }
    });
  } catch (err: any) {
    sendError(res, err.message || "Failed to retrieve security report");
  }
});

certificationRouter.get("/performance", (req: Request, res: Response) => {
  try {
    const report = CertificationEngine.getLatestReport();
    sendSuccess(res, {
      score: report.scores.performance,
      metrics: report.metrics,
      validations: {
        performance: report.validations.performance,
        workflow: report.validations.workflow,
        execution: report.validations.execution,
        research: report.validations.research,
        experiment: report.validations.experiment,
        evolution: report.validations.evolution,
        companybrain: report.validations.companybrain
      }
    });
  } catch (err: any) {
    sendError(res, err.message || "Failed to retrieve performance report");
  }
});

certificationRouter.get("/scalability", (req: Request, res: Response) => {
  try {
    const report = CertificationEngine.getLatestReport();
    sendSuccess(res, {
      score: report.scores.scalability,
      validations: {
        scalability: report.validations.scalability,
        cloud: report.validations.cloud,
        knowledge: report.validations.knowledge
      }
    });
  } catch (err: any) {
    sendError(res, err.message || "Failed to retrieve scalability report");
  }
});

certificationRouter.get("/reliability", (req: Request, res: Response) => {
  try {
    const report = CertificationEngine.getLatestReport();
    sendSuccess(res, {
      score: report.scores.reliability,
      state: report.reliabilityState,
      validations: {
        reliability: report.validations.reliability,
        disasterRecovery: report.validations.disasterRecovery,
        backup: report.validations.backup,
        operations: report.validations.operations,
        billing: report.validations.billing,
        observability: report.validations.observability
      }
    });
  } catch (err: any) {
    sendError(res, err.message || "Failed to retrieve reliability report");
  }
});

certificationRouter.get("/documentation", (req: Request, res: Response) => {
  try {
    const report = CertificationEngine.getLatestReport();
    sendSuccess(res, {
      score: report.scores.documentation,
      validations: {
        documentation: report.validations.documentation
      }
    });
  } catch (err: any) {
    sendError(res, err.message || "Failed to retrieve documentation report");
  }
});

// GET complete readiness matrix
certificationRouter.get("/readiness", (req: Request, res: Response) => {
  try {
    const matrix = CertificationEngine.getReadinessMatrix();
    sendSuccess(res, matrix);
  } catch (err: any) {
    sendError(res, err.message || "Failed to retrieve readiness matrix");
  }
});

// POST trigger new certification validation run
certificationRouter.post("/certification", (req: Request, res: Response) => {
  try {
    const report = CertificationEngine.triggerCertification();
    sendSuccess(res, report);
  } catch (err: any) {
    sendError(res, err.message || "Failed to execute certification compilation");
  }
});

// GET latest certification result
certificationRouter.get("/certification", (req: Request, res: Response) => {
  try {
    const report = CertificationEngine.getLatestReport();
    sendSuccess(res, report);
  } catch (err: any) {
    sendError(res, err.message || "Failed to retrieve certification report");
  }
});
