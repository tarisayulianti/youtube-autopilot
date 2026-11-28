import { Router } from 'express';
import { OPTIMIZATION_TIER_MATRIX, validateOptimizationTarget } from './optimization-tier-matrix.js';
import { performRealtimeOptimizationRiskAudit } from './optimization-risk-model.js';
import { auditGovernanceNodeRelations } from './optimization-governance-map.js';
import { performCategoryVCertification } from './optimization-certification-design.js';
import { performOptimizationWatchdogScan } from './optimization-watchdog-design.js';
import scannerRouter from './scanner/scanner-routes.js';
import driftDetectorRouter from './drift-detector/drift-detector-routes.js';
import candidateGeneratorRouter from './candidate-generator/candidate-generator-routes.js';
import proposalGovernanceRouter from './proposal-governance/proposal-governance-routes.js';
import outcomeValidationRouter from './outcome-validation/outcome-validation-routes.js';
import metaLearningRouter from './meta-learning/meta-learning-routes.js';
import councilRouter from './optimization-council/optimization-council-routes.js';
import sandboxRouter from './sandbox/sandbox-routes.js';
import strategyOrchestratorRouter from './strategy-orchestrator/strategy-orchestrator-routes.js';
import councilSimulatorRouter from './council-simulator/council-simulator-routes.js';
import executiveRecommendationRouter from './executive-recommendation/recommendation-routes.js';
import executiveApprovalGateRouter from './approval-gate/approval-gate-routes.js';
import governanceStreamRouter from './governance-stream/governance-stream-routes.js';
import memoryCompressionRouter from './memory-compression/memory-compression-routes.js';
import memoryReconciliationRouter from './memory-reconciliation/memory-reconciliation-routes.js';
import memoryStabilityRouter from './memory-stability/memory-stability-routes.js';
import executionSimulatorRouter from './execution-simulator/execution-simulator-routes.js';
import systemIntegrationRouter from './system-integration/system-integration-routes.js';
import safetyRegulatorRouter from './safety-regulator/safety-regulator-routes.js';
import executionPreparationRouter from './execution-preparation/execution-preparation-routes.js';
import certificationAuthorityRouter from './certification-authority/certification-authority-routes.js';
import strategicRoadmapRouter from './strategic-roadmap/strategic-roadmap-routes.js';
import learningPolicyRouter from './learning-policy/learning-policy-routes.js';
import multiObjectiveRouter from './multi-objective/multi-objective-routes.js';
import decisionIntelligenceRouter from './decision-intelligence/decision-intelligence-routes.js';
import executivePortfolioRouter from './executive-portfolio/executive-portfolio-routes.js';
import initiativeLifecycleRouter from './initiative-lifecycle/initiative-lifecycle-routes.js';
import executiveKPIRouter from './executive-kpi/executive-kpi-routes.js';
import resourceOptimizerRouter from './resource-optimizer/resource-optimizer-routes.js';
import executiveOperatingRouter from './executive-operating/executive-operating-routes.js';
import digitalTwinRouter from './digital-twin/digital-twin-routes.js';



const router = Router();


// Mount Phase M.1 isolated scanner sub-router
router.use('/scanner', scannerRouter);

// Mount Phase M.2 isolated drift-detector sub-router
router.use('/drift-detector', driftDetectorRouter);

// Mount Phase M.3 isolated candidate-generator sub-router
router.use('/candidate-generator', candidateGeneratorRouter);

// Mount Phase M.4 isolated proposal-governance sub-router
router.use('/proposal-governance', proposalGovernanceRouter);

// Mount Phase M.5 isolated outcome-validation sub-router
router.use('/outcome-validation', outcomeValidationRouter);

// Mount Phase M.6 isolated meta-learning sub-router
router.use('/meta-learning', metaLearningRouter);

// Mount Phase M.7 isolated council sub-router
router.use('/council', councilRouter);

// Mount Phase M.8 isolated sandbox sub-router
router.use('/sandbox', sandboxRouter);

// Mount Phase M.9 isolated strategy-orchestrator sub-router
router.use('/strategy-orchestrator', strategyOrchestratorRouter);

// Mount Phase M.10 isolated council-simulator sub-router
router.use('/council-simulator', councilSimulatorRouter);

// Mount Phase M.11 isolated executive-recommendation sub-router
router.use('/recommendations', executiveRecommendationRouter);

// Mount Phase M.12 isolated approval-gate sub-router
router.use('/approval-gate', executiveApprovalGateRouter);

// Mount Real-Time Governance Stream sub-router
router.use('/governance-stream', governanceStreamRouter);

// Mount Phase M.14 Memory Compression sub-router
router.use('/memory-compression', memoryCompressionRouter);

// Mount Phase M.15 Memory Reconciliation sub-router
router.use('/memory-reconciliation', memoryReconciliationRouter);

// Mount Phase M.16 Memory Stabilization sub-router
router.use('/memory-stability', memoryStabilityRouter);

// Mount Phase M.17 System Execution Simulator sub-router
router.use('/execution-simulator', executionSimulatorRouter);

// Mount Phase M.18 System Integration sub-router
router.use('/system-integration', systemIntegrationRouter);

// Mount Phase M.19 Safety Regulator sub-router
router.use('/safety-regulator', safetyRegulatorRouter);

// Mount Phase M.20 Execution Preparation sub-router
router.use('/execution-preparation', executionPreparationRouter);

// Mount Phase M.21 System Certification Authority sub-router
router.use('/certification-authority', certificationAuthorityRouter);

// Mount Phase M.22 Strategic Roadmap Engine sub-router
router.use('/strategic-roadmap', strategicRoadmapRouter);

// Mount Phase M.24 Learning Policy Engine sub-router
router.use('/learning-policy', learningPolicyRouter);

// Mount Phase M.25 Multi-Objective Optimization Engine sub-router
router.use('/multi-objective', multiObjectiveRouter);

// Mount Phase M.26 Decision Intelligence Engine sub-router
router.use('/decision-intelligence', decisionIntelligenceRouter);

// Mount Phase M.27 Executive Portfolio Manager sub-router
router.use('/executive-portfolio', executivePortfolioRouter);

// Mount Phase M.28 Initiative Lifecycle Manager sub-router
router.use('/initiative-lifecycle', initiativeLifecycleRouter);

// Mount Phase M.29 Executive KPI Command Center sub-router
router.use('/executive-kpi', executiveKPIRouter);

// Mount Phase M.30 Resource Allocation Optimizer sub-router
router.use('/resource-optimizer', resourceOptimizerRouter);

// Mount Phase M.31 Executive Operating System sub-router
router.use('/executive-operating', executiveOperatingRouter);

// Mount Phase M.32 Enterprise Digital Twin sub-router
router.use('/digital-twin', digitalTwinRouter);



// GET /api/self-optimization/blueprint
router.get('/blueprint', (req, res) => {
  try {
    const defaultInputs = {
      recentAdjustmentFrequency24h: 2,
      consecutiveUpwardGains: 3,
      targetAlterationRequests: 0,
      currentPlannerVolatility: 0.18,
      currentOscillationFrequency: 1,
      cooldownElapsedHours: { 'opt-planner-weight-01': 50, 'opt-priority-score-02': 18 }
    };

    const matrix = OPTIMIZATION_TIER_MATRIX;
    const riskAnalysis = performRealtimeOptimizationRiskAudit({
      recentAdjustmentFrequency24h: Number(req.query.frequency || defaultInputs.recentAdjustmentFrequency24h),
      consecutiveUpwardGains: Number(req.query.gains || defaultInputs.consecutiveUpwardGains),
      targetAlterationRequests: Number(req.query.corruptionRequests || defaultInputs.targetAlterationRequests)
    });
    
    const relationsAudit = auditGovernanceNodeRelations();
    const certification = performCategoryVCertification();
    const watchdog = performOptimizationWatchdogScan({
      currentPlannerVolatility: Number(req.query.volatility || defaultInputs.currentPlannerVolatility),
      currentOscillationFrequency: Number(req.query.oscillationFreq || defaultInputs.currentOscillationFrequency),
      cooldownElapsedHours: defaultInputs.cooldownElapsedHours
    });

    res.json({
      timestamp: new Date().toISOString(),
      matrix,
      riskAnalysis,
      relationsAudit,
      certification,
      watchdog
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to build self-optimization blueprint simulation data', details: String(err) });
  }
});

// POST /api/self-optimization/validate-target
router.post('/validate-target', (req, res) => {
  try {
    const { paramId, requestedValue } = req.body;
    if (!paramId || requestedValue === undefined) {
       res.status(400).json({ error: 'Missing active paramId or requestedValue' });
       return;
    }
    const result = validateOptimizationTarget(paramId, Number(requestedValue));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to execute safety boundary check', details: String(err) });
  }
});

export default router;
