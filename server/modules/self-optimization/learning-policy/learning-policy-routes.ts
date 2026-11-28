import { Router } from 'express';
import { compileLearningPolicyReport } from './learning-policy-orchestrator.js';
import { extractLearningPatterns } from './learning-pattern-engine.js';
import { generatePolicyRecommendations } from './policy-recommendation-engine.js';
import { generateInstitutionalKnowledge } from './institutional-knowledge-engine.js';
import { evaluateConfidenceEvolution } from './confidence-evolution-engine.js';
import { runLearningPolicyWatchdog } from './learning-policy-watchdog.js';

const router = Router();

// Simple in-memory storage for approved policies during the server's session lifecycle
let mockApprovedPolicyIds = new Set<string>();

router.get('/report', (req, res) => {
  try {
    const report = compileLearningPolicyReport();
    
    // Inject mock approval states
    report.policies = report.policies.map(p => {
      if (mockApprovedPolicyIds.has(p.policyId)) {
        return { ...p, approvedBySupervisor: true, status: 'APPROVED' };
      }
      return p;
    });

    res.json(report);
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile learning policy report', details: String(err) });
  }
});

router.get('/patterns', (req, res) => {
  try {
    const patterns = extractLearningPatterns();
    res.json(patterns);
  } catch (err) {
    res.status(500).json({ error: 'Failed to extract learning patterns', details: String(err) });
  }
});

router.get('/policies', (req, res) => {
  try {
    const policies = generatePolicyRecommendations().map(p => {
      if (mockApprovedPolicyIds.has(p.policyId)) {
        return { ...p, approvedBySupervisor: true, status: 'APPROVED' };
      }
      return p;
    });
    res.json(policies);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate policy recommendations', details: String(err) });
  }
});

// Interactive mock approval endpoint
router.post('/policies/:id/approve', (req, res) => {
  try {
    const { id } = req.params;
    mockApprovedPolicyIds.add(id);
    const updatedPolicies = generatePolicyRecommendations().map(p => {
      if (mockApprovedPolicyIds.has(p.policyId)) {
        return { ...p, approvedBySupervisor: true, status: 'APPROVED' };
      }
      return p;
    });
    res.json({ success: true, policyId: id, policies: updatedPolicies });
  } catch (err) {
    res.status(500).json({ error: 'Failed to approve policy recommendation', details: String(err) });
  }
});

// Interactive mock reset endpoint
router.post('/policies/reset', (req, res) => {
  try {
    mockApprovedPolicyIds.clear();
    const updatedPolicies = generatePolicyRecommendations();
    res.json({ success: true, policies: updatedPolicies });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset policy mock approvals', details: String(err) });
  }
});

router.get('/knowledge', (req, res) => {
  try {
    const knowledge = generateInstitutionalKnowledge();
    res.json(knowledge);
  } catch (err) {
    res.status(500).json({ error: 'Failed to compile institutional knowledge base', details: String(err) });
  }
});

router.get('/confidence', (req, res) => {
  try {
    const confidence = evaluateConfidenceEvolution();
    res.json(confidence);
  } catch (err) {
    res.status(500).json({ error: 'Failed to evaluate confidence evolution calibration', details: String(err) });
  }
});

router.get('/watchdog', (req, res) => {
  try {
    const watchdog = runLearningPolicyWatchdog();
    res.json(watchdog);
  } catch (err) {
    res.status(500).json({ error: 'Failed to run learning policy watchdog scan', details: String(err) });
  }
});

export default router;
