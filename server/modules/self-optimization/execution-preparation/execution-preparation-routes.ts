import { Router } from 'express';
import { compileExecutionPreparationReport } from './execution-preparation-orchestrator.js';
import { generateDeploymentPackages } from './deployment-package-generator.js';
import { evaluateDeploymentReadiness } from './readiness-assessment-engine.js';
import { generateRollbackPackage } from './rollback-package-generator.js';
import { classifyDeploymentRisk } from './deployment-risk-classifier.js';
import { generateExecutionChecklist } from './execution-checklist-engine.js';
import { runReadinessWatchdogCheck } from './deployment-readiness-watchdog.js';

const router = Router();

// GET /api/self-optimization/execution-preparation/report
router.get('/report', (req, res) => {
  try {
    const report = compileExecutionPreparationReport();
    res.json({
      status: 'EXECUTION_PREPARATION_ACTIVE',
      timestamp: new Date().toISOString(),
      report
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile execution preparation report', details: String(err) });
  }
});

// GET /api/self-optimization/execution-preparation/packages
router.get('/packages', (req, res) => {
  try {
    const packages = generateDeploymentPackages();
    res.json(packages);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve deployment packages', details: String(err) });
  }
});

// GET /api/self-optimization/execution-preparation/readiness
router.get('/readiness', (req, res) => {
  try {
    const readiness = evaluateDeploymentReadiness();
    res.json(readiness);
  } catch (err) {
    res.status(500).json({ error: 'Failed to evaluate deployment readiness score', details: String(err) });
  }
});

// GET /api/self-optimization/execution-preparation/rollback
router.get('/rollback', (req, res) => {
  try {
    const packageId = String(req.query.packageId || 'PKG-M20-001');
    const rollback = generateRollbackPackage(packageId);
    res.json(rollback);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate rollback package', details: String(err) });
  }
});

// GET /api/self-optimization/execution-preparation/risk
router.get('/risk', (req, res) => {
  try {
    const packageId = String(req.query.packageId || 'PKG-M20-001');
    const targetModules = String(req.query.targetModules || 'M.1,M.9').split(',');
    const risk = classifyDeploymentRisk(packageId, targetModules);
    res.json(risk);
  } catch (err) {
    res.status(500).json({ error: 'Failed to classify deployment risk', details: String(err) });
  }
});

// GET /api/self-optimization/execution-preparation/checklists
router.get('/checklists', (req, res) => {
  try {
    const packageId = String(req.query.packageId || 'PKG-M20-001');
    const checklist = generateExecutionChecklist(packageId);
    res.json(checklist);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate execution checklists', details: String(err) });
  }
});

// GET /api/self-optimization/execution-preparation/watchdog
router.get('/watchdog', (req, res) => {
  try {
    const packageId = String(req.query.packageId || 'PKG-M20-001');
    const watchdog = runReadinessWatchdogCheck(packageId, {});
    res.json(watchdog);
  } catch (err) {
    res.status(500).json({ error: 'Failed to execute deployment watchdog audits', details: String(err) });
  }
});

export default router;
