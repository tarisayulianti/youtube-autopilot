/**
 * @file learning-engine.ts
 * @description Enterprise Cognitive Learning Engine for EAOS v2.
 * Consumes experience logs, audits, execution metrics, and logs.
 * Synthesizes persistent knowledge updates and outputs detailed Learning Objects.
 *
 * @architecture AI Cognitive Layer
 * @cohesion High - Focused on inductive consolidation and corporate learning updates.
 */

import { CognitiveMemory } from './cognitive-memory';
import { ExperienceEngine } from './experience-engine';
import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export interface LearningObject {
  id: string;
  topic: string;
  sourceType: 'EXPERIENCE' | 'AUDIT_LOG' | 'METRICS' | 'DECISION';
  synthesizedConcept: string;
  knowledgeUpdates: Array<{
    targetKey: string;
    updatedContent: string;
    relevanceDelta: number;
  }>;
  experienceUpdates: Array<{
    experienceId: string;
    lessonsLearnedAdded: string;
  }>;
  confidenceScore: number;
  createdAt: string;
}

export class LearningEngine {
  private static instance: LearningEngine;
  private cognitiveMemory = CognitiveMemory.getInstance();
  private experienceEngine = ExperienceEngine.getInstance();
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {}

  public static getInstance(): LearningEngine {
    if (!LearningEngine.instance) {
      LearningEngine.instance = new LearningEngine();
    }
    return LearningEngine.instance;
  }

  /**
   * Processes a structured corporate Experience to extract deep lessons learned and refresh Semantic and Strategic cognitive memories.
   */
  public async learnFromExperience(experienceId: string): Promise<LearningObject | null> {
    const list = this.experienceEngine.getExperiences();
    const exp = list.find(item => item.id === experienceId);
    if (!exp) return null;

    const id = `lrn_${Math.random().toString(36).substring(2, 11)}`;
    const now = new Date().toISOString();

    const topic = `Experience Post-Mortem: ${exp.title}`;
    let synthesizedConcept = '';
    const knowledgeUpdates: LearningObject['knowledgeUpdates'] = [];
    const experienceUpdates: LearningObject['experienceUpdates'] = [];

    if (exp.outcome === 'FAILURE') {
      synthesizedConcept = `Failures observed in category ${exp.category} highlight structural weaknesses. Required preventative rules need enforcement.`;
      
      // Store/Update persistent semantic rules memory card to reduce repeat risk
      const memoryKey = `preventative_rule_${exp.category.toLowerCase()}`;
      const newContent = `Preventative guideline formulated post failure: ${exp.description}. Lessons: ${exp.lessonsLearned.join('; ')}`;
      
      await this.cognitiveMemory.storeMemory({
        type: 'SEMANTIC',
        key: memoryKey,
        content: newContent,
        importanceScore: 0.90, // Crucial failure rule
        tags: [exp.category, 'PREVENTATIVE_RULE', 'FAILURE_RESPONSE']
      });

      knowledgeUpdates.push({
        targetKey: memoryKey,
        updatedContent: newContent,
        relevanceDelta: 0.35
      });

      experienceUpdates.push({
        experienceId: exp.id,
        lessonsLearnedAdded: 'Strict validation constraint synthesized into core semantic rules.'
      });
    } else {
      synthesizedConcept = `Successful workflow executions in ${exp.category} confirm procedural adequacy. Reinforcing operational patterns.`;
      
      const memoryKey = `proven_pattern_${exp.category.toLowerCase()}`;
      const newContent = `Proven operational success path: ${exp.title}. Best practices identified: ${exp.lessonsLearned.join('; ')}`;

      await this.cognitiveMemory.storeMemory({
        type: 'PROCEDURAL',
        key: memoryKey,
        content: newContent,
        importanceScore: 0.75,
        tags: [exp.category, 'PROVEN_PATTERN', 'SUCCESS_MODEL']
      });

      knowledgeUpdates.push({
        targetKey: memoryKey,
        updatedContent: newContent,
        relevanceDelta: 0.20
      });
    }

    const learningObj: LearningObject = {
      id,
      topic,
      sourceType: 'EXPERIENCE',
      synthesizedConcept,
      knowledgeUpdates,
      experienceUpdates,
      confidenceScore: exp.outcome === 'FAILURE' ? 0.95 : 0.85,
      createdAt: now
    };

    // Dispatch the learned event
    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cognition.learned',
        source: 'learning-engine',
        payload: learningObj
      })
    );

    return learningObj;
  }

  /**
   * Generates custom learning objects from system audits (capturing malicious access, denied requests, or unauthorized operations).
   */
  public async learnFromSecurityAudit(auditEventId: string, actor: string, details: Record<string, any>): Promise<LearningObject> {
    const id = `lrn_sec_${Math.random().toString(36).substring(2, 11)}`;
    const now = new Date().toISOString();

    const topic = `Security Policy learning for actor: ${actor}`;
    const synthesizedConcept = `Repeated authorization violations by ${actor} require adaptive trust score degradation.`;

    const memoryKey = `actor_trust_profile_${actor.toLowerCase()}`;
    const trustContent = `Security trust profile for actor "${actor}". Registered infractions details: ${JSON.stringify(details)}. Trust status: DEGRADED.`;

    await this.cognitiveMemory.storeMemory({
      type: 'OPERATIONAL',
      key: memoryKey,
      content: trustContent,
      importanceScore: 0.95, // Highly critical security memory
      tags: ['SECURITY', 'TRUST_SCORE', actor]
    });

    const learningObj: LearningObject = {
      id,
      topic,
      sourceType: 'AUDIT_LOG',
      synthesizedConcept,
      knowledgeUpdates: [{
        targetKey: memoryKey,
        updatedContent: trustContent,
        relevanceDelta: 0.50
      }],
      experienceUpdates: [],
      confidenceScore: 0.99, // Highly precise trace mapping
      createdAt: now
    };

    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cognition.learned',
        source: 'learning-engine',
        payload: learningObj
      })
    );

    return learningObj;
  }
}
