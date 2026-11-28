/**
 * @file experience-engine.ts
 * @description Enterprise Experience Engine for EAOS v2.
 * Collects, indexes, preserves, and queries historical system-wide corporate operational experiences.
 * Guaranteed runtime immutability using freeze contracts.
 *
 * @architecture AI Cognitive Layer
 * @cohesion High - Strictly focuses on historical experiences preservation.
 */

import fs from 'fs';
import path from 'path';
import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type ExperienceCategory = 
  | 'SUCCESSFUL_DEPLOYMENT'
  | 'FAILED_DEPLOYMENT'
  | 'MARKETING_CAMPAIGN'
  | 'RUNTIME_FAILURE'
  | 'SECURITY_INCIDENT'
  | 'WORKFLOW_EXECUTION'
  | 'SYSTEM_BOOTSTRAP';

export interface EnterpriseExperience {
  id: string;
  timestamp: string;
  category: ExperienceCategory;
  title: string;
  description: string;
  outcome: 'SUCCESS' | 'FAILURE' | 'DEGRADED';
  metadata: Record<string, any>;
  lessonsLearned: string[];
}

export class ExperienceEngine {
  private static instance: ExperienceEngine;
  private experienceFile = path.join(process.cwd(), 'data', 'experiences.json');
  private experiences: EnterpriseExperience[] = [];
  private eventDispatcher = EventDispatcher.getInstance();

  private constructor() {
    const parentDir = path.dirname(this.experienceFile);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    this.hydrate();
  }

  public static getInstance(): ExperienceEngine {
    if (!ExperienceEngine.instance) {
      ExperienceEngine.instance = new ExperienceEngine();
    }
    return ExperienceEngine.instance;
  }

  /**
   * Hydrates memory query index from persistent archives.
   */
  private hydrate(): void {
    if (!fs.existsSync(this.experienceFile)) {
      return;
    }
    try {
      const data = fs.readFileSync(this.experienceFile, 'utf-8');
      const list: EnterpriseExperience[] = JSON.parse(data);
      // Freeze individual elements to guarantee immutability in runtime
      this.experiences = list.map(item => Object.freeze(item));
    } catch (err) {
      console.warn('[ExperienceEngine] Failed to hydrate experiences cache:', err);
    }
  }

  /**
   * Flushes experiences to local storage.
   */
  private save(): void {
    try {
      fs.writeFileSync(this.experienceFile, JSON.stringify(this.experiences, null, 2), 'utf-8');
    } catch (err) {
      console.error('[ExperienceEngine] Failed to write experience logs:', err);
    }
  }

  /**
   * Registers a new immutable historical experience into the corporate knowledge archive.
   */
  public async logExperience(params: {
    category: ExperienceCategory;
    title: string;
    description: string;
    outcome: 'SUCCESS' | 'FAILURE' | 'DEGRADED';
    metadata?: Record<string, any>;
    lessonsLearned?: string[];
  }): Promise<EnterpriseExperience> {
    const id = `exp_${Math.random().toString(36).substring(2, 11)}`;
    const timestamp = new Date().toISOString();

    const experience: EnterpriseExperience = {
      id,
      timestamp,
      category: params.category,
      title: params.title,
      description: params.description,
      outcome: params.outcome,
      metadata: params.metadata || {},
      lessonsLearned: params.lessonsLearned || []
    };

    // Strict runtime freezing guarantees immutability as demanded
    const frozenExperience = Object.freeze(experience);

    this.experiences.push(frozenExperience);
    this.save();

    // Publish event
    await this.eventDispatcher.publish(
      createEnterpriseEvent({
        type: 'cognition.experience.created',
        source: 'experience-engine',
        payload: {
          experienceId: id,
          category: experience.category,
          title: experience.title,
          outcome: experience.outcome
        }
      })
    );

    return frozenExperience;
  }

  /**
   * Queries historical experiences by filters.
   */
  public getExperiences(filters?: {
    category?: ExperienceCategory;
    outcome?: 'SUCCESS' | 'FAILURE' | 'DEGRADED';
    keyword?: string;
  }): EnterpriseExperience[] {
    let result = [...this.experiences];

    if (filters) {
      if (filters.category) {
        result = result.filter(exp => exp.category === filters.category);
      }
      if (filters.outcome) {
        result = result.filter(exp => exp.outcome === filters.outcome);
      }
      if (filters.keyword) {
        const lower = filters.keyword.toLowerCase();
        result = result.filter(exp => 
          exp.title.toLowerCase().includes(lower) || 
          exp.description.toLowerCase().includes(lower) ||
          exp.lessonsLearned.some(l => l.toLowerCase().includes(lower))
        );
      }
    }

    return result;
  }
}
