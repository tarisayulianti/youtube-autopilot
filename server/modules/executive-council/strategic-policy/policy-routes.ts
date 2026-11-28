import { Router, Request, Response } from 'express';
import { getPolicyDB, savePolicyDB } from './policy-db';
import { runPolicyWatchdog } from './policy-watchdog';
import { calculatePolicyScores } from './policy-score';
import { getDoctrineDB } from '../strategic-doctrine/doctrine-db';
import { compileDoctrineToPolicy } from './policy-generator';
import { validateStrategicPolicy } from './policy-validator';

const router = Router();

// GET /api/policy/report
router.get('/report', (req: Request, res: Response) => {
  try {
    const db = getPolicyDB();
    const currentScores = db.policy_scores[db.policy_scores.length - 1] || calculatePolicyScores(db.strategic_policies, db.policy_conflicts, db.policy_violations);
    
    // Check drift status
    const criticalDriftCount = db.strategic_policies.filter(p => p.status === 'DRIFTED' && (p.severity === 'HIGH' || p.severity === 'CRITICAL')).length;
    const driftSeverity = criticalDriftCount > 0 ? "HIGH" : "LOW";

    res.json({
      policyAccuracy: currentScores.policyAccuracy,
      policyEnforcementReliability: currentScores.policyEnforcementReliability,
      policyDriftRate: currentScores.policyDriftRate,
      policyConflictAccuracy: currentScores.policyConflictAccuracy,
      totalPolicies: db.strategic_policies.length,
      activePolicies: db.strategic_policies.filter(p => p.status === 'ACTIVE').length,
      warningPolicies: db.strategic_policies.filter(p => p.status === 'WARNING').length,
      driftedPolicies: db.strategic_policies.filter(p => p.status === 'DRIFTED').length,
      retiredPolicies: db.strategic_policies.filter(p => p.status === 'RETIRED').length,
      violationsCount: db.policy_violations.length,
      unresolvedConflicts: db.policy_conflicts.filter(c => !c.resolved).length,
      driftSeverity,
      lastRun: db.lastWatchdogRun
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

function mapRuleOperatorToUi(op?: string): string {
  switch (op) {
    case 'LT': return 'less_than';
    case 'GT': return 'greater_than';
    case 'EQ': return 'equals';
    case 'NEQ': return 'not_equals';
    default: return op || 'equals';
  }
}

function mapUiOperatorToRule(op?: string): 'GT' | 'LT' | 'EQ' | 'NEQ' | 'CONTAINS' {
  switch (op) {
    case 'less_than': return 'LT';
    case 'greater_than': return 'GT';
    case 'equals': return 'EQ';
    case 'not_equals': return 'NEQ';
    default: return 'EQ';
  }
}

function formatPolicyForUi(pol: any) {
  const firstRule = pol.rules?.[0];
  return {
    ...pol,
    name: pol.name || pol.title,
    targetProperty: pol.targetProperty || firstRule?.parameter || 'generalPolicy',
    ruleConstraint: pol.ruleConstraint || mapRuleOperatorToUi(firstRule?.operator),
    ruleValue: pol.ruleValue ?? firstRule?.value ?? '',
    originType: pol.originType || (String(pol.doctrineId || '').startsWith('manual') ? 'MANUAL' : 'DOCTRINE'),
    enabled: pol.enabled !== undefined ? pol.enabled : pol.status !== 'RETIRED',
  };
}

// GET /api/policy/policies
router.get('/policies', (req: Request, res: Response) => {
  try {
    const db = getPolicyDB();
    res.json(db.strategic_policies.map(formatPolicyForUi));
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/policy/policies
router.post('/policies', (req: Request, res: Response) => {
  try {
    const {
      name,
      title,
      description,
      category,
      targetProperty,
      ruleConstraint,
      ruleValue,
      severity,
      enabled,
    } = req.body || {};

    const policyTitle = name || title;
    if (!policyTitle || !description) {
      return res.status(400).json({ error: 'Missing policy name or description.' });
    }

    const db = getPolicyDB();
    const sevNormalized = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].includes(String(severity).toUpperCase())
      ? (String(severity).toUpperCase() as 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW')
      : 'HIGH';

    const newPolicy = {
      id: `pol-manual-${Date.now()}`,
      doctrineId: `manual-${Date.now()}`,
      title: String(policyTitle),
      category: String(category || 'Manual Governance Rule'),
      description: String(description),
      rules: [
        {
          parameter: String(targetProperty || 'sensationalismIndex'),
          operator: mapUiOperatorToRule(ruleConstraint),
          value: ruleValue ?? 40,
          action: (sevNormalized === 'LOW' ? 'WARN' : 'REJECT') as 'REJECT' | 'WARN' | 'ALLOW',
        },
      ],
      severity: sevNormalized,
      status: (enabled === false ? 'RETIRED' : 'ACTIVE') as 'ACTIVE' | 'WARNING' | 'DRIFTED' | 'RETIRED',
      driftScore: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    db.strategic_policies.push(newPolicy);
    db.policy_history.push({
      id: `hist-manual-${Date.now()}`,
      policyId: newPolicy.id,
      action: 'COMPILED',
      details: `Manual policy rule "${newPolicy.title}" injected via Policy Firewall.`,
      timestamp: Date.now(),
    });
    savePolicyDB(db);
    res.status(201).json({ success: true, policy: formatPolicyForUi(newPolicy) });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/policy/list
router.get('/list', (req: Request, res: Response) => {
  try {
    const db = getPolicyDB();
    res.json(db.strategic_policies);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/policy/conflicts
router.get('/conflicts', (req: Request, res: Response) => {
  try {
    const db = getPolicyDB();
    res.json(
      db.policy_conflicts.map((c) => ({
        ...c,
        overlapProperty: (c as any).overlapProperty || `${c.policyAId} ↔ ${c.policyBId}`,
        resolutionAction: (c as any).resolutionAction || c.resolutionRecommendation,
      }))
    );
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/policy/violations
router.get('/violations', (req: Request, res: Response) => {
  try {
    const db = getPolicyDB();
    res.json(
      db.policy_violations.map((v) => ({
        ...v,
        title: (v as any).title || v.policyTitle,
        propertyBreached: (v as any).propertyBreached || v.targetType,
        propertyValue: (v as any).propertyValue || v.enforcedAction,
      }))
    );
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/policy/enforcements
router.get('/enforcements', (req: Request, res: Response) => {
  try {
    const db = getPolicyDB();
    res.json(
      db.policy_enforcements.map((e) => ({
        ...e,
        allowed: e.status === 'SUCCESS',
        actionId: e.targetId,
        targetDescription: `${e.targetType} (${e.targetId}) — ${e.policyId}`,
        actionSource: e.targetType,
        actionCategory: e.policyId,
        justification: e.logMessage,
      }))
    );
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/policy/scores
router.get('/scores', (req: Request, res: Response) => {
  try {
    const db = getPolicyDB();
    const current =
      db.policy_scores[db.policy_scores.length - 1] ||
      calculatePolicyScores(db.strategic_policies, db.policy_conflicts, db.policy_violations);
    res.json({
      ...current,
      overallPolicyHealth: current.policyEnforcementReliability,
      overallPolicyAlignment: current.policyAccuracy,
      // NULL-GUARD (K4 follow-up): `100 - null` = 100 karangan.
      // Drift null = belum terukur -> safety ikut null, bukan 100.
      policyDriftSafety: current.policyDriftRate === null
        ? null
        : Math.max(0, Math.round((100 - current.policyDriftRate) * 10) / 10),
      resolvedPolicyConflictsRate: current.policyConflictAccuracy,
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/policy/history
router.get('/history', (req: Request, res: Response) => {
  try {
    const db = getPolicyDB();
    res.json(db.policy_history);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/policy/run-watchdog
router.post('/run-watchdog', (req: Request, res: Response) => {
  try {
    runPolicyWatchdog();
    const db = getPolicyDB();
    const scores = db.policy_scores[db.policy_scores.length - 1];
    res.json({ success: true, scores, lastRun: db.lastWatchdogRun });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/policy/compile
router.post('/compile', (req: Request, res: Response) => {
  try {
    const { doctrineId } = req.body || {};
    const docDb = getDoctrineDB();
    const db = getPolicyDB();

    if (!doctrineId) {
      const activeDoctrines = docDb.strategic_doctrines.filter((d) => d.status === 'active');
      let compiledCount = 0;
      const compiledList: any[] = [];

      for (const doctrine of activeDoctrines) {
        const existsIdx = db.strategic_policies.findIndex((p) => p.doctrineId === doctrine.id);
        const compiled = compileDoctrineToPolicy(doctrine);
        if (existsIdx !== -1) {
          db.strategic_policies[existsIdx] = {
            ...compiled,
            id: db.strategic_policies[existsIdx].id,
            createdAt: db.strategic_policies[existsIdx].createdAt,
          };
        } else {
          db.strategic_policies.push(compiled);
          compiledCount++;
        }
        compiledList.push(compiled);
        db.policy_history.push({
          id: `hist-comp-bulk-${Date.now()}-${doctrine.id}`,
          policyId: compiled.id,
          action: 'COMPILED',
          details: `Compiled from active doctrine: ${doctrine.title}`,
          timestamp: Date.now(),
        });
      }

      savePolicyDB(db);
      runPolicyWatchdog();
      return res.json({ success: true, compiledCount, totalEvaluated: activeDoctrines.length, policies: compiledList });
    }

    const doctrine = docDb.strategic_doctrines.find((d) => d.id === doctrineId);
    if (!doctrine) {
      return res.status(404).json({ error: 'Reference Strategic Doctrine not found.' });
    }

    const existsIdx = db.strategic_policies.findIndex((p) => p.doctrineId === doctrineId);
    const compiled = compileDoctrineToPolicy(doctrine);

    if (existsIdx !== -1) {
      db.strategic_policies[existsIdx] = {
        ...compiled,
        id: db.strategic_policies[existsIdx].id,
        createdAt: db.strategic_policies[existsIdx].createdAt,
      };
    } else {
      db.strategic_policies.push(compiled);
    }

    db.policy_history.push({
      id: `hist-comp-force-${Date.now()}`,
      policyId: compiled.id,
      action: 'COMPILED',
      details: `Forced compiling triggers from active doctrine: ${doctrine.title}`,
      timestamp: Date.now(),
    });

    savePolicyDB(db);
    runPolicyWatchdog();

    res.json({ success: true, compiledCount: existsIdx === -1 ? 1 : 0, policy: compiled });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/policy/validate
router.post('/validate', (req: Request, res: Response) => {
  try {
    const { policy } = req.body;
    if (!policy) {
      return res.status(400).json({ error: "Missing policy object to validate." });
    }

    const result = validateStrategicPolicy(policy);
    res.json(result);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/policy/recalculate
router.post('/recalculate', (req: Request, res: Response) => {
  try {
    runPolicyWatchdog();
    const db = getPolicyDB();
    const scores = db.policy_scores[db.policy_scores.length - 1];
    res.json({ success: true, scores, lastRun: db.lastWatchdogRun });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/policy/resolve-conflict
router.post('/resolve-conflict', (req: Request, res: Response) => {
  try {
    const { id, action } = req.body;
    if (!id) {
      return res.status(400).json({ error: "Missing conflict ID parameter." });
    }

    const db = getPolicyDB();
    const idx = db.policy_conflicts.findIndex(c => c.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Policy conflict not found." });
    }

    db.policy_conflicts[idx].resolved = true;
    db.policy_conflicts[idx].resolutionRecommendation = action || "Resolved by CEO policy override.";
    db.policy_conflicts[idx].timestamp = Date.now();

    savePolicyDB(db);
    runPolicyWatchdog();

    res.json({ success: true, conflict: db.policy_conflicts[idx] });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
