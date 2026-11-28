import { Router, Request, Response } from 'express';
import { getExecutiveDB, saveExecutiveDB } from './executive-db';
import { createNewDecision, generateDelegateVotes } from './executive-engine';
import { runExecutiveWatchdog } from './executive-watchdog';
import { calculateExecutiveScores } from './executive-score';
import { generateGovernanceAudit } from './governance-audit/governance-validator';

const router = Router();

// GET /api/executive/audit
router.get('/audit', (req: Request, res: Response) => {
  try {
    const report = generateGovernanceAudit();
    res.json(report);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/executive/dashboard
router.get('/dashboard', (req: Request, res: Response) => {
  try {
    const db = getExecutiveDB();
    const scores = calculateExecutiveScores(db);
    
    // Auto-update history on view to make charts live
    const history = [...db.executive_score_history];
    if (history.length === 0 || history[0].overallCeoScore !== scores.overallCeoScore) {
      db.executive_score_history.unshift(scores);
      saveExecutiveDB(db);
    }

    res.json({
      decisions: db.executive_decisions,
      conflicts: db.executive_conflicts,
      outcomes: db.executive_outcomes,
      scoreHistory: db.executive_score_history,
      auditLogs: db.executive_audit_logs,
      governanceAlerts: db.governance_alerts,
      currentScores: scores,
      lastWatchdogRun: db.lastWatchdogRun
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/executive/decide
router.post('/decide', (req: Request, res: Response) => {
  try {
    const { title, description } = req.body;
    if (!title || !description) {
      return res.status(400).json({ error: "Missing title or description fields." });
    }
    const newDecision = createNewDecision(title, description);
    res.status(201).json(newDecision);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/executive/watchdog
router.post('/watchdog', (req: Request, res: Response) => {
  try {
    const summary = runExecutiveWatchdog();
    const db = getExecutiveDB();
    const scores = calculateExecutiveScores(db);

    res.json({
      summary,
      currentScores: scores,
      governanceAlerts: db.governance_alerts,
      conflicts: db.executive_conflicts
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/executive/resolve-conflict
router.post('/resolve-conflict', (req: Request, res: Response) => {
  try {
    const { id, resolutionAction } = req.body;
    if (!id) {
      return res.status(400).json({ error: "Missing conflict ID." });
    }

    const db = getExecutiveDB();
    const conflictIdx = db.executive_conflicts.findIndex(c => c.id === id);

    if (conflictIdx === -1) {
      return res.status(404).json({ error: "Conflict not found." });
    }

    db.executive_conflicts[conflictIdx].resolved = true;
    db.executive_conflicts[conflictIdx].resolutionAction = resolutionAction || "Manually resolved of dispute via CEO priority bypass.";

    // If there is an alert corresponding to this conflict, resolve it too
    db.governance_alerts.forEach(al => {
      if (al.message.includes(db.executive_conflicts[conflictIdx].conflictType) && !al.resolved) {
        al.resolved = true;
        al.remediationAction = `Manually resolved conflict override: "${resolutionAction || "CEO bypass"}".`;
      }
    });

    db.executive_audit_logs.unshift({
      id: `log-res-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action: "Manual Conflict Resolution",
      details: `Disputed conflict ID "${id}" resolved: "${resolutionAction || "Manually bypassed"}".`,
      operator: "AI CEO / Board Admin"
    });

    const scores = calculateExecutiveScores(db);
    db.executive_score_history.unshift(scores);

    saveExecutiveDB(db);
    res.json({ success: true, conflict: db.executive_conflicts[conflictIdx], currentScores: scores });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/executive/resolve-alert
router.post('/resolve-alert', (req: Request, res: Response) => {
  try {
    const { id } = req.body;
    if (!id) {
      return res.status(400).json({ error: "Missing alert ID." });
    }

    const db = getExecutiveDB();
    const alertIdx = db.governance_alerts.findIndex(a => a.id === id);

    if (alertIdx === -1) {
      return res.status(404).json({ error: "Governance alert not found." });
    }

    db.governance_alerts[alertIdx].resolved = true;

    db.executive_audit_logs.unshift({
      id: `log-al-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action: "Alert Acknowledgment",
      details: `Alert ID "${id}" acknowledged and marked resolved by human supervisor.`,
      operator: "Human Supervisor / Admin"
    });

    const scores = calculateExecutiveScores(db);
    db.executive_score_history.unshift(scores);

    saveExecutiveDB(db);
    res.json({ success: true, alert: db.governance_alerts[alertIdx], currentScores: scores });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
