import { Router, Request, Response } from 'express';
import { getDoctrineDB, saveDoctrineDB } from './doctrine-db';
import { runDoctrineWatchdog } from './doctrine-watchdog';
import { calculateDoctrineScores } from './doctrine-score';
import { extractRecurringBeliefs } from './belief-engine';
import { validateDoctrine } from './doctrine-validator';

const router = Router();

// GET /api/doctrine/report
router.get('/report', (req: Request, res: Response) => {
  try {
    const db = getDoctrineDB();
    const scores = db.doctrine_scores[db.doctrine_scores.length - 1] || calculateDoctrineScores(db.strategic_doctrines, db.doctrine_conflicts);
    
    res.json({
      overallDoctrineHealth: scores.overallDoctrineHealth,
      doctrineStability: scores.doctrineStability,
      constitutionIntegrity: scores.constitutionIntegrity,
      conflictResolutionAccuracy: scores.conflictResolutionAccuracy,
      totalDoctrines: db.strategic_doctrines.length,
      activeDoctrines: db.strategic_doctrines.filter(d => d.status === 'active').length,
      candidateDoctrines: db.strategic_doctrines.filter(d => d.status === 'candidate').length,
      deprecatedDoctrines: db.strategic_doctrines.filter(d => d.status === 'deprecated').length,
      rejectedDoctrines: db.strategic_doctrines.filter(d => d.status === 'rejected').length,
      conflictsCount: db.doctrine_conflicts.length,
      unresolvedConflicts: db.doctrine_conflicts.filter(c => !c.resolved).length,
      lastRun: db.lastWatchdogRun
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/doctrine/doctrines
router.get('/doctrines', (req: Request, res: Response) => {
  try {
    const db = getDoctrineDB();
    res.json(db.strategic_doctrines);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/doctrine/conflicts
router.get('/conflicts', (req: Request, res: Response) => {
  try {
    const db = getDoctrineDB();
    res.json(db.doctrine_conflicts);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/doctrine/constitution
router.get('/constitution', (req: Request, res: Response) => {
  try {
    const db = getDoctrineDB();
    res.json(db.executive_constitutions);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/doctrine/scores
router.get('/scores', (req: Request, res: Response) => {
  try {
    const db = getDoctrineDB();
    res.json(db.doctrine_scores);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/doctrine/run
router.post('/run', (req: Request, res: Response) => {
  try {
    // 1. First mine patterns from current context
    const db = getDoctrineDB();
    const patterns = extractRecurringBeliefs();

    // Transform patterns to candidate doctrines if not already present
    let newlyMined = 0;
    patterns.forEach(pat => {
      const exists = db.strategic_doctrines.some(d => d.title.toLowerCase() === pat.candidateTitle.toLowerCase());
      if (!exists) {
        newlyMined++;
        db.strategic_doctrines.push({
          id: `doc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          title: pat.candidateTitle,
          category: pat.category,
          description: pat.description,
          confidence: pat.confidence,
          // HONESTY (Worker 8): evidenceCount dulu diacak 15-35.
          evidenceCount: null,
          causalSupport: pat.causalSupport,
          realitySupport: pat.realitySupport,
          survivalRate: 100.0,
          status: "candidate",
          createdAt: Date.now(),
          updatedAt: Date.now()
        });
      }
    });

    saveDoctrineDB(db);

    // 2. Trigger active watchdog runs which processes evolution cascades, conflicts, and rebuilds the constitution!
    runDoctrineWatchdog();

    // 3. Reload and respond to client
    const updatedDB = getDoctrineDB();
    const finalScores = updatedDB.doctrine_scores[updatedDB.doctrine_scores.length - 1] || calculateDoctrineScores(updatedDB.strategic_doctrines, updatedDB.doctrine_conflicts);

    res.json({
      success: true,
      newlyMined,
      doctrines: updatedDB.strategic_doctrines,
      conflicts: updatedDB.doctrine_conflicts,
      constitution: updatedDB.executive_constitutions,
      scores: finalScores,
      historyLength: updatedDB.doctrine_evolution_history.length
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/doctrine/resolve-conflict
router.post('/resolve-conflict', (req: Request, res: Response) => {
  try {
    const { id, action } = req.body;
    if (!id) {
      return res.status(400).json({ error: "Missing conflict ID." });
    }

    const db = getDoctrineDB();
    const idx = db.doctrine_conflicts.findIndex(c => c.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Strategic conflict not found." });
    }

    db.doctrine_conflicts[idx].resolved = true;
    db.doctrine_conflicts[idx].resolutionRecommendation = action || "Resolved manually by CEO governance override.";
    db.doctrine_conflicts[idx].timestamp = Date.now();

    saveDoctrineDB(db);

    res.json({ success: true, conflict: db.doctrine_conflicts[idx] });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/doctrine/promote
router.post('/promote', (req: Request, res: Response) => {
  try {
    const { id } = req.body;
    if (!id) {
      return res.status(400).json({ error: "Missing doctrine ID." });
    }

    const db = getDoctrineDB();
    const idx = db.strategic_doctrines.findIndex(d => d.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Doctrine not found." });
    }

    const doc = db.strategic_doctrines[idx];
    
    // Evaluate strict validation gates
    const grade = validateDoctrine(doc, 0); // Bypass longevity checks on manual override requests

    if (!grade.passed) {
      return res.status(400).json({
        success: false,
        error: "Strict validation gates failed for forced manual promotion.",
        reasons: grade.reasons
      });
    }

    const oldStatus = doc.status;
    doc.status = "active";
    doc.updatedAt = Date.now();

    db.doctrine_evolution_history.push({
      id: `evol-${Date.now()}`,
      doctrineId: doc.id,
      oldStatus,
      newStatus: "active",
      oldConfidence: doc.confidence,
      newConfidence: doc.confidence,
      triggerReason: "Manual promotion bypass successfully passed strict parameter evaluation rules.",
      timestamp: Date.now()
    });

    saveDoctrineDB(db);
    runDoctrineWatchdog(); // rebuild constitution and propagate scores

    res.json({ success: true, doctrine: doc });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
