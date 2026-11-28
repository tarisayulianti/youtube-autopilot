import { Router } from 'express';
import { getExecutionDB, saveExecutionDB } from './execution-db.js';
import { seedMockActionsIfEmpty, proposeAction } from './execution-actions.js';
import { QueueEngine } from './execution-queue.js';
import { updateRunningMetrics } from './execution-monitor.js';
import { executeQueuedAction } from './execution-executors.js';
import { ExecutionApprovalDecision } from './execution-types.js';

const router = Router();

// GET /api/execution/actions
router.get('/actions', async (req, res) => {
  try {
    const actions = seedMockActionsIfEmpty();
    res.json(actions);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed retrieving action logs." });
  }
});

// GET /api/execution/history
router.get('/history', async (req, res) => {
  try {
    const db = getExecutionDB();
    res.json(db.execution_runs || []);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed retrieving execution history runs." });
  }
});

// GET /api/execution/metrics
router.get('/metrics', async (req, res) => {
  try {
    const metrics = updateRunningMetrics();
    res.json(metrics);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed retrieving system metrics." });
  }
});

// POST /api/execution/approve
router.post('/approve', async (req, res) => {
  try {
    const { actionId, approver, notes } = req.body;
    if (!actionId) {
      return res.status(400).json({ error: "Missing parameter: actionId." });
    }

    const db = getExecutionDB();
    const action = db.execution_actions.find(a => a.id === actionId);
    if (!action) {
      return res.status(404).json({ error: `Action ${actionId} not found.` });
    }

    if (action.status !== 'pending') {
      return res.status(400).json({ error: `Action is in ${action.status} state, cannot approve.` });
    }

    // Register Approval Gate decision in DB
    const decision: ExecutionApprovalDecision = {
      actionId,
      decision: 'approved',
      approver: approver || 'Human Governance Auditor',
      notes: notes || 'Approved via formal governance dashboard.',
      timestamp: new Date().toISOString()
    };

    db.execution_approvals.unshift(decision);

    // Update Action status
    action.status = 'approved';
    action.approvedBy = decision.approver;
    action.approvedAt = decision.timestamp;

    saveExecutionDB(db);

    // Push into queue engine & sort by automatic priority coefficients
    QueueEngine.enqueue(actionId);

    // Trigger immediate simulated execution wrapper in background for smooth interactive feel
    executeQueuedAction(actionId).catch(err => {
      console.error("Async executor error inside route wrapper:", err);
    });

    // Refresh running stats
    const updatedMetrics = updateRunningMetrics();

    res.json({ 
      success: true, 
      action,
      metrics: updatedMetrics 
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed processing approval directive." });
  }
});

// POST /api/execution/reject
router.post('/reject', async (req, res) => {
  try {
    const { actionId, approver, notes } = req.body;
    if (!actionId) {
      return res.status(400).json({ error: "Missing parameter: actionId." });
    }

    const db = getExecutionDB();
    const action = db.execution_actions.find(a => a.id === actionId);
    if (!action) {
      return res.status(404).json({ error: `Action ${actionId} not found.` });
    }

    if (action.status !== 'pending') {
      return res.status(400).json({ error: `Action is in ${action.status} state, cannot reject.` });
    }

    const decision: ExecutionApprovalDecision = {
      actionId,
      decision: 'rejected',
      approver: approver || 'Human Governance Auditor',
      notes: notes || 'Rejected in audit review panels.',
      timestamp: new Date().toISOString()
    };

    db.execution_approvals.unshift(decision);

    action.status = 'rejected';
    action.resultNotes = decision.notes;
    saveExecutionDB(db);

    const updatedMetrics = updateRunningMetrics();

    res.json({
      success: true,
      action,
      metrics: updatedMetrics
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed processing rejection instructions." });
  }
});

// POST /api/execution/retry
router.post('/retry', async (req, res) => {
  try {
    const { actionId } = req.body;
    if (!actionId) {
      return res.status(400).json({ error: "Missing parameter: actionId." });
    }

    const success = QueueEngine.retry(actionId);
    if (!success) {
      return res.status(400).json({ error: "Could not reset or queue selected item. Verify state is failed/rejected." });
    }

    // Trigger immediate execution wrapper in background
    executeQueuedAction(actionId).catch(err => {
      console.error("Async executor error inside retry routing", err);
    });

    const updatedMetrics = updateRunningMetrics();
    res.json({ success: true, metrics: updatedMetrics });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Execution retry transaction aborted." });
  }
});

// POST /api/execution/propose (safe extension support/API to inject custom action from other modules)
router.post('/propose', async (req, res) => {
  try {
    const { source, actionType, reason, confidence, risk, expectedLift, payload } = req.body;
    if (!source || !actionType || !reason) {
      return res.status(400).json({ error: "Invalid proposta format: missing parameters." });
    }

    const newAction = proposeAction(
      source,
      actionType,
      reason,
      confidence || 80,
      risk || 10,
      expectedLift || 5,
      payload || {}
    );

    res.json({ success: true, action: newAction });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Proposal registration timed out." });
  }
});

export default router;
