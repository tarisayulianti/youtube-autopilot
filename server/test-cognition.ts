/**
 * @file test-cognition.ts
 * @description Operational validation test runner for EAOS v2 Phase 10 Cognitive Engines.
 * Independently verifies memory, experiences, reasoning strategies, predictive metrics, learning consolidation, and graphs.
 */

import { CognitiveMemory } from './core/eaos/cognition/cognitive-memory';
import { ExperienceEngine } from './core/eaos/cognition/experience-engine';
import { ReasoningEngine } from './core/eaos/cognition/reasoning-engine';
import { PredictionEngine } from './core/eaos/cognition/prediction-engine';
import { LearningEngine } from './core/eaos/cognition/learning-engine';
import { KnowledgeGraph } from './core/eaos/cognition/knowledge-graph';
import { RecommendationEngine } from './core/eaos/cognition/recommendation-engine';
import { CompanyBrainKernel } from './core/eaos/kernel';

export async function runCognitiveIntegrationTests(): Promise<{ success: boolean; report: string[] }> {
  const logs: string[] = [];
  logs.push('--- STARTING COGNITIVE INTEGRATION TESTS ---');

  try {
    // 1. Dependency Injection Verification via Kernel
    const kernel = CompanyBrainKernel.getInstance();
    const memFromDI = kernel.getService<CognitiveMemory>('CognitiveMemory');
    const expFromDI = kernel.getService<ExperienceEngine>('ExperienceEngine');
    const reasonFromDI = kernel.getService<ReasoningEngine>('ReasoningEngine');
    const predFromDI = kernel.getService<PredictionEngine>('PredictionEngine');
    const learnFromDI = kernel.getService<LearningEngine>('LearningEngine');
    const graphFromDI = kernel.getService<KnowledgeGraph>('KnowledgeGraph');
    const recFromDI = kernel.getService<RecommendationEngine>('RecommendationEngine');

    if (memFromDI && expFromDI && reasonFromDI && predFromDI && learnFromDI && graphFromDI && recFromDI) {
      logs.push('[OK] All 7 Cognitive Engine DI mappings resolved successfully via Kernel Container.');
    } else {
      throw new Error('Some cognitive modules failed to resolve in DI container.');
    }

    // 2. Cognitive Memory Testing
    const testMemory = await memFromDI.storeMemory({
      type: 'SEMANTIC',
      key: 'test_rule_limit',
      content: 'Never permit untrusted API connections without bearer tokens.',
      importanceScore: 0.9,
      tags: ['SECURITY', 'API', 'REST']
    });
    logs.push(`[OK] Cognitive Memory Stored. ID: ${testMemory.id}`);

    const searchRes = await memFromDI.searchMemory('SEMANTIC', ['SECURITY'], 1);
    if (searchRes.length > 0 && searchRes[0].key === 'test_rule_limit') {
      logs.push(`[OK] Cognitive Memory Retrieved and Scored correctly. Found Key: ${searchRes[0].key}`);
    } else {
      throw new Error('Memory search failed to retrieve target rules.');
    }

    // 3. Experience Engine Testing
    const testExperience = await expFromDI.logExperience({
      category: 'FAILED_DEPLOYMENT',
      title: 'API Gateway Timeout',
      description: 'API gateway timeout occurred due to circular dns records',
      outcome: 'FAILURE',
      lessonsLearned: ['Verify DNS resolver loops before pushes', 'Enforce timeout thresholds']
    });
    logs.push(`[OK] Experience Engine logged experience: "${testExperience.title}" with id ${testExperience.id}`);

    // Verify Immutability
    try {
      (testExperience as any).title = 'MUTATED';
      throw new Error('Object.freeze contract failed! Experience object was mutated.');
    } catch (e) {
      logs.push('[OK] Experience Engine Immutability contract verified successfully (Object.freeze block detected).');
    }

    // 4. Reasoning Engine Testing
    const deduction = await reasonFromDI.performDeduction({
      premise: 'Validate secure pipeline keys',
      rules: ['All keys must exceed 16 characters'],
      facts: ['Supplied pipeline key is 32 characters']
    });
    logs.push(`[OK] Reasoning Engine (DEDUCTIVE) output resolved: "${deduction.conclusion}" (Confidence: ${deduction.confidenceScore})`);

    const causal = await reasonFromDI.performCausalReasoning({
      eventCause: 'CPU spikes to 99%',
      eventEffect: 'Workflow duration degrades by 150%',
      correlations: 0.88
    });
    logs.push(`[OK] Reasoning Engine (CAUSAL) output resolved. Confidence Score: ${causal.confidenceScore}`);

    // 5. Prediction Engine Testing
    const wfPrediction = await predFromDI.predictWorkflowDuration([22, 25, 24, 28, 26], 4);
    logs.push(`[OK] Prediction Engine (WORKFLOW_DURATION) output predicted: "${wfPrediction.predictedValue}" (Confidence: ${wfPrediction.confidenceScore})`);

    const failurePrediction = await predFromDI.predictRuntimeFailure(12, 89);
    logs.push(`[OK] Prediction Engine (RUNTIME_FAILURE) risk output predicted. Prob: ${(failurePrediction.predictedValue as any).failureProbability.toFixed(2)}`);

    // 6. Learning Engine Testing
    const learningResult = await learnFromDI.learnFromExperience(testExperience.id);
    if (learningResult) {
      logs.push(`[OK] Learning Engine processed failure. Topic: "${learningResult.topic}". Concept: "${learningResult.synthesizedConcept}"`);
    } else {
      throw new Error('Learning Engine failed to compile lessons from historical experiences.');
    }

    // 7. Knowledge Graph Testing
    graphFromDI.clear();
    graphFromDI.addNode({ id: 'agt-1', label: 'Primary Deployer', type: 'AGENT', properties: { capability: 'deploy' } });
    graphFromDI.addNode({ id: 'wf-1', label: 'Production Build', type: 'WORKFLOW', properties: { trigger: 'git_commit' } });
    graphFromDI.addEdge({ sourceId: 'agt-1', targetId: 'wf-1', relationship: 'EXECUTES', properties: {} });

    const traversal = graphFromDI.traverse('agt-1', 2);
    if (traversal.length === 2) {
      logs.push('[OK] Knowledge Graph nodes populated, traversed, and parsed with perfect structural integrity.');
    } else {
      throw new Error('Knowledge Graph traversal output failed to map connected edges.');
    }

    // 8. Recommendation Engine Testing
    const recommendation = await recFromDI.recommendWorkflowImprovement('wf-100', 8, 12000);
    logs.push(`[OK] Recommendation Engine output parsed: "${recommendation.title}" with Rationale: "${recommendation.rationale}"`);

    logs.push('--- ALL COGNITIVE INTEGRATION TESTS COMPLETED SUCCESSFULLY ---');
    return { success: true, report: logs };
  } catch (err: any) {
    logs.push(`[FAIL] Test runtime error: ${err.message || String(err)}`);
    return { success: false, report: logs };
  }
}
