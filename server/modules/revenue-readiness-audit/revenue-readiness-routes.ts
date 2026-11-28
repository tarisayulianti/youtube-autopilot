import { Router } from 'express';
import { compileRevenueGovernanceReport } from './revenue-governance-validator.js';
import { auditMonetizationConflicts } from './monetization-conflict-audit.js';

const router = Router();

// GET continuous revenue readiness / monetization compliance status
router.get('/report', (req, res) => {
  try {
    const report = compileRevenueGovernanceReport();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: "Failed compiling revenue readiness report", details: String(err) });
  }
});

// POST to toggle mitigation standard on a select conflict to verify readiness score state changes dynamically
router.post('/mitigate', (req, res) => {
  try {
    const { id, action } = req.body;
    const report = auditMonetizationConflicts();
    const conflict = report.conflicts.find(c => c.id === id);
    if (!conflict) {
      res.status(404).json({ error: "Conflict target index not found" });
      return;
    }

    if (action === 'mitigate') {
      conflict.status = 'Mitigated';
    } else if (action === 'block') {
      conflict.status = 'Blocked';
    } else if (action === 'flag') {
      conflict.status = 'Flagged';
    }

    res.json({ message: `Conflict status updated successfully to ${conflict.status}`, conflict });
  } catch (err) {
    res.status(500).json({ error: "Failed updating conflict mitigation state", details: String(err) });
  }
});

export default router;
