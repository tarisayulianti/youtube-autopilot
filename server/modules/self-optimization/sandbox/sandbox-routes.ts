import { Router } from 'express';
import { cloneProductionSystemState, SandboxClonedState } from './sandbox-state-cloner.js';
import { compileAllOptimizationCandidates } from '../candidate-generator/optimization-candidate-generator.js';
import { injectProposalIntoSandbox, InjectedProposalRecord } from './proposal-injection-engine.js';
import { runSandboxSimulation, SimulationResult, SimulationHorizon } from './sandbox-simulation-runner.js';
import { evaluateSandboxImpact, SandboxImpactReport } from './impact-analysis-engine.js';
import { performSandboxWatchdogScan, SandboxWatchdogReport } from './sandbox-watchdog.js';
import { evaluateCategoryZCertification, CategoryZCertification } from './sandbox-certification-engine.js';
import { createSandboxSnapshot, getAllSnapshots, clearSnapshotsRegistry } from './sandbox-rollback-engine.js';

const router = Router();

// In-Memory cache for the currently active sandbox session
let activeSandboxState: SandboxClonedState | null = null;
let latestSimulationResult: SimulationResult | null = null;
let latestImpactReport: SandboxImpactReport | null = null;
let latestWatchdogReport: SandboxWatchdogReport | null = null;
let latestCertification: CategoryZCertification | null = null;
let currentInjectedHistory: InjectedProposalRecord[] = [];

/**
 * Seeds and executes default sandbox context if cache is empty.
 */
function guaranteeActiveSandboxSession(): void {
  if (!activeSandboxState) {
    // 1. Create a fresh state clone of production settings
    const baseState = cloneProductionSystemState();
    activeSandboxState = baseState;

    // Clear and create an initial reversibility checkpoint
    clearSnapshotsRegistry();
    const snapshotId = createSandboxSnapshot(baseState, 'Default Baseline Checkpoint');

    // 2. Fetch M.3 candidates and inject the revenue model (PC-RF-442) & memory model (PC-ME-445) as a default scenario
    const candidateResult = compileAllOptimizationCandidates();
    const proposalsToInject = candidateResult.candidates.filter(
      c => c.candidateId === 'PC-RF-442' || c.candidateId === 'PC-ME-445'
    );

    currentInjectedHistory = [];
    proposalsToInject.forEach(prop => {
      const rec = injectProposalIntoSandbox(activeSandboxState!, prop);
      currentInjectedHistory.push(rec);
    });

    // 3. Execute default 30-day simulation
    const simResult = runSandboxSimulation(activeSandboxState!, '30_DAY');
    latestSimulationResult = simResult;

    // 4. Calculate reports
    latestImpactReport = evaluateSandboxImpact(simResult);
    const finalStability = simResult.logs[simResult.logs.length - 1].stability;
    latestWatchdogReport = performSandboxWatchdogScan(simResult.finalState, finalStability);
    latestCertification = evaluateCategoryZCertification(simResult, latestWatchdogReport);
  }
}

// GET /api/self-optimization/sandbox/report
router.get('/report', (req, res) => {
  try {
    guaranteeActiveSandboxSession();
    res.json({
      timestamp: new Date().toISOString(),
      activeSandboxState,
      latestSimulationResult,
      latestImpactReport,
      latestWatchdogReport,
      latestCertification,
      injectedProposalsHistory: currentInjectedHistory,
      snapshotsLogged: getAllSnapshots()
    });
  } catch (err) {
    res.status(500).json({
      error: 'Failed to compile Sandbox Simulation report',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/sandbox/certification
router.get('/certification', (req, res) => {
  try {
    guaranteeActiveSandboxSession();
    res.json(latestCertification);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to retrieve Sandbox Category Z certification',
      details: String(err)
    });
  }
});

// GET /api/self-optimization/sandbox/simulations
router.get('/simulations', (req, res) => {
  try {
    guaranteeActiveSandboxSession();
    res.json(latestSimulationResult);
  } catch (err) {
    res.status(500).json({
      error: 'Failed to retrieve simulation step logs',
      details: String(err)
    });
  }
});

// POST /api/self-optimization/sandbox/run
router.post('/run', (req, res) => {
  try {
    const { proposalIds, horizon } = req.body;
    const selectedHorizon: SimulationHorizon = (horizon as SimulationHorizon) || '30_DAY';

    // 1. Reset state clone back to production baseline
    const freshClone = cloneProductionSystemState();
    
    // Create new revert snapshot
    clearSnapshotsRegistry();
    createSandboxSnapshot(freshClone, `Pre-Run Checkpoint [Horizon: ${selectedHorizon}]`);

    // 2. Filter and Inject specified proposals
    const candidatesResult = compileAllOptimizationCandidates();
    const idsToInject = Array.isArray(proposalIds) ? proposalIds : candidatesResult.candidates.map(c => c.candidateId);

    const history: InjectedProposalRecord[] = [];
    idsToInject.forEach(id => {
      const match = candidatesResult.candidates.find(c => c.candidateId === id);
      if (match) {
        const record = injectProposalIntoSandbox(freshClone, match);
        history.push(record);
      }
    });

    // 3. Run Simulation
    const simResult = runSandboxSimulation(freshClone, selectedHorizon);

    // 4. Update reports
    const impactReport = evaluateSandboxImpact(simResult);
    const finalStability = simResult.logs[simResult.logs.length - 1].stability;
    const watchdogReport = performSandboxWatchdogScan(simResult.finalState, finalStability);
    const certification = evaluateCategoryZCertification(simResult, watchdogReport);

    // Persist session cache
    activeSandboxState = freshClone;
    latestSimulationResult = simResult;
    latestImpactReport = impactReport;
    latestWatchdogReport = watchdogReport;
    latestCertification = certification;
    currentInjectedHistory = history;

    res.json({
      status: 'SIMULATION_HORIZON_COMPLETE',
      timestamp: new Date().toISOString(),
      latestSimulationResult,
      latestImpactReport,
      latestWatchdogReport,
      latestCertification,
      injectedProposalsHistory: currentInjectedHistory
    });
  } catch (err) {
    res.status(500).json({
      error: 'Failed to execute custom sandbox simulation run',
      details: String(err)
    });
  }
});

export default router;
