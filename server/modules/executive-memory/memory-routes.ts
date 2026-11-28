import { Router } from 'express';
import { getMemoryDB, saveMemoryDB } from './memory-db.js';
import { calculateExecutiveMemoryScores } from './memory-score.js';
import { runMemoryWatchdogAudit, resolveWatchdogAlert } from './memory-watchdog.js';
import { searchExecutiveMemory } from './memory-retrieval-engine.js';
import { recordDecision, recordOutcome } from './decision-memory-engine.js';
import { createLessonLearned } from './lessons-learned-engine.js';
import { synthesizeKnowledge } from './institutional-knowledge-engine.js';
import { autoEvolveAllDecayingNodes } from './memory-evolution-engine.js';
import { runMemoryGovernanceAudit } from './audit/executive-memory-governance.js';
import { traceKnowledgeLineage } from './audit/knowledge-lineage-engine.js';
import { detectMemoryDrifts } from './audit/memory-drift-detector.js';
import { calculateInstitutionalLearningScore } from './audit/institutional-learning-score.js';
import { validateMemoryIntegrity } from './audit/memory-integrity-validator.js';
import { runLineageRepairSystem } from './lineage-repair/lineage-repair-engine.js';
import { computeLineageHealth } from './lineage-repair/lineage-health-score.js';

const router = Router();

// GET /api/memory/lineage-health
router.get('/lineage-health', (req, res) => {
  try {
    const metrics = computeLineageHealth();
    res.json(metrics);
  } catch (err) {
    res.status(500).json({ error: "Failed to load lineage health metrics", details: String(err) });
  }
});

// POST /api/memory/lineage-repair
router.post('/lineage-repair', (req, res) => {
  try {
    const report = runLineageRepairSystem();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: "Failed to run lineage repair system", details: String(err) });
  }
});

// GET /api/memory/governance-audit
router.get('/governance-audit', (req, res) => {
  try {
    const report = runMemoryGovernanceAudit();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: "Failed to load governance audit", details: String(err) });
  }
});

// GET /api/memory/lineage-chains
router.get('/lineage-chains', (req, res) => {
  try {
    const report = traceKnowledgeLineage();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: "Failed to load lineage chains", details: String(err) });
  }
});

// GET /api/memory/drifts
router.get('/drifts', (req, res) => {
  try {
    const report = detectMemoryDrifts();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: "Failed to load memory drifts", details: String(err) });
  }
});

// GET /api/memory/learning-score
router.get('/learning-score', (req, res) => {
  try {
    const report = calculateInstitutionalLearningScore();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: "Failed to load learning score", details: String(err) });
  }
});

// GET /api/memory/integrity-audit
router.get('/integrity-audit', (req, res) => {
  try {
    const report = validateMemoryIntegrity();
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: "Failed to load memory integrity report", details: String(err) });
  }
});

// GET /api/memory/report
router.get('/report', (req, res) => {
  const db = getMemoryDB();
  const latestScore = db.memory_scores[0] || calculateExecutiveMemoryScores();
  const activeAlerts = db.memory_watchdog_events.filter(e => !e.resolved);

  res.json({
    timestamp: new Date().toISOString(),
    scores: latestScore,
    memoriesCount: db.executive_memories.length,
    knowledgeCount: db.institutional_knowledge.length,
    lessonsCount: db.lessons_learned.length,
    relationshipsCount: db.memory_relationships.length,
    alertsCount: activeAlerts.length,
    alerts: activeAlerts,
    lastWatchdogRun: db.lastWatchdogRun
  });
});

// GET /api/memory/memories
router.get('/memories', (req, res) => {
  const db = getMemoryDB();
  const query = req.query.q as string;
  const subsystem = req.query.subsystem as string;

  if (query) {
    const searchResult = searchExecutiveMemory(query, subsystem);
    res.json(searchResult.matchedDecisions);
  } else {
    res.json(db.executive_memories);
  }
});

// GET /api/memory/knowledge
router.get('/knowledge', (req, res) => {
  const db = getMemoryDB();
  const query = req.query.q as string;

  if (query) {
    const searchResult = searchExecutiveMemory(query);
    res.json(searchResult.matchedKnowledge);
  } else {
    res.json(db.institutional_knowledge);
  }
});

// GET /api/memory/lessons
router.get('/lessons', (req, res) => {
  const db = getMemoryDB();
  const query = req.query.q as string;

  if (query) {
    const searchResult = searchExecutiveMemory(query);
    res.json(searchResult.matchedLessons);
  } else {
    res.json(db.lessons_learned);
  }
});

// GET /api/memory/relationships
router.get('/relationships', (req, res) => {
  const db = getMemoryDB();
  res.json(db.memory_relationships);
});

// GET /api/memory/scores
router.get('/scores', (req, res) => {
  const db = getMemoryDB();
  res.json(db.memory_scores);
});

// POST /api/memory/run
router.post('/run', (req, res) => {
  // 1. Run evolution shifts
  autoEvolveAllDecayingNodes();
  // 2. Run active watchdog audit
  const alerts = runMemoryWatchdogAudit();
  // 3. Recalculate Category P metrics
  const scores = calculateExecutiveMemoryScores();

  res.json({
    success: true,
    scores,
    activeAlerts: alerts.filter(a => !a.resolved)
  });
});

// POST /api/memory/decision
router.post('/decision', (req, res) => {
  const { decisionName, reasoning, subsystem, confidence, tags } = req.body;
  if (!decisionName || !reasoning || !subsystem) {
    return res.status(400).json({ error: "Missing decision parameters" });
  }
  const decision = recordDecision(decisionName, reasoning, subsystem, confidence || 90, tags || []);
  res.json({ success: true, decision });
});

// POST /api/memory/outcome
router.post('/outcome', (req, res) => {
  const { decisionId, outcomeType, factualDetails, revenueImpactUsd, ctrImpactPercent, metricDiff } = req.body;
  if (!decisionId || !outcomeType || !factualDetails) {
    return res.status(400).json({ error: "Missing outcome parameters" });
  }
  const outcome = recordOutcome(decisionId, outcomeType, factualDetails, revenueImpactUsd, ctrImpactPercent, metricDiff);
  res.json({ success: true, outcome });
});

// POST /api/memory/lesson
router.post('/lesson', (req, res) => {
  const { title, description, associatedOutcomeId, whatWorked, whatFailed, whyItFailed, recommendedFutureBehavior } = req.body;
  if (!associatedOutcomeId || !title || !description) {
    return res.status(400).json({ error: "Missing lesson parameters" });
  }
  const lesson = createLessonLearned(title, description, associatedOutcomeId, whatWorked, whatFailed, whyItFailed, recommendedFutureBehavior);
  res.json({ success: true, lesson });
});

// POST /api/memory/knowledge
router.post('/knowledge', (req, res) => {
  const { knowledgeKey, category, title, statement, associatedLessonIds } = req.body;
  if (!knowledgeKey || !category || !title || !statement) {
    return res.status(400).json({ error: "Missing knowledge parameters" });
  }
  const knowledge = synthesizeKnowledge(knowledgeKey, category, title, statement, associatedLessonIds || []);
  res.json({ success: true, knowledge });
});

// POST /api/memory/resolve-alert
router.post('/resolve-alert', (req, res) => {
  const { alertId } = req.body;
  if (!alertId) {
    return res.status(400).json({ error: "Missing alertId" });
  }
  resolveWatchdogAlert(alertId);
  res.json({ success: true });
});

export default router;
