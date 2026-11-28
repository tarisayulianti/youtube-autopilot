/**
 * @file knowledge-manager.ts
 * @description EAOS v2 Company Brain Knowledge Manager.
 * Maintains facts, experience, technical knowledge, strategy graphs, and organizational procedures.
 *
 * @architecture Enterprise Operating System Kernel
 * @cohesion High - Dedicated to managing enterprise-level structured facts and dynamic experiences.
 * @coupling Low - Communicates asynchronously via EventDispatcher.
 *
 * Purpose:
 *   Builds a queryable semantic index of everything the Enterprise currently knows, facilitating intelligent orchestration.
 *
 * Responsibilities:
 *   - Load, classify, query, and store enterprise knowledge nodes.
 *   - Support multi-dimensional classifications: facts, experience, procedures, strategies, operational, business, technical.
 *   - Maintain relationships/connections between nodes (future graph database compatibility).
 *   - Fire updates on knowledge schema or content changes.
 *
 * Dependencies:
 *   - event-contract.ts
 *   - event-dispatcher.ts
 *
 * Lifecycle:
 *   - Initialized at system startup. Standard DI registration in Kernel.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';

export type KnowledgeCategory = 'facts' | 'experience' | 'procedures' | 'strategies' | 'operational' | 'business' | 'technical';

export interface KnowledgeNode {
  id: string;
  category: KnowledgeCategory;
  title: string;
  content: any;
  relations: string[]; // List of connected KnowledgeNode IDs (Graph structure compatibility)
  createdAt: Date;
  updatedAt: Date;
  version: number;
  tags: string[];
}

export class KnowledgeManager {
  private static instance: KnowledgeManager;
  private dispatcher: EventDispatcher;
  private knowledgeIndex: Map<string, KnowledgeNode> = new Map();

  constructor(dispatcher: EventDispatcher = EventDispatcher.getInstance()) {
    this.dispatcher = dispatcher;
    this.loadSeedKnowledge();
  }

  public static getInstance(): KnowledgeManager {
    if (!KnowledgeManager.instance) {
      KnowledgeManager.instance = new KnowledgeManager();
    }
    return KnowledgeManager.instance;
  }

  /**
   * Registers or updates a knowledge node
   */
  public async learn(
    category: KnowledgeCategory,
    title: string,
    content: any,
    tags: string[] = [],
    relations: string[] = []
  ): Promise<KnowledgeNode> {
    const id = `kn_${category}_${title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date();

    const node: KnowledgeNode = {
      id,
      category,
      title,
      content,
      relations,
      createdAt: now,
      updatedAt: now,
      version: 1,
      tags
    };

    this.knowledgeIndex.set(id, node);

    // Sync relationships reciprocally (Graph edges)
    for (const relId of relations) {
      const relNode = this.knowledgeIndex.get(relId);
      if (relNode && !relNode.relations.includes(id)) {
        relNode.relations.push(id);
        relNode.updatedAt = now;
      }
    }

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.knowledge.learned',
      source: 'company-brain.knowledge-manager',
      payload: { id, category, title, tags }
    }));

    return node;
  }

  /**
   * Updates an existing knowledge node
   */
  public async updateNode(id: string, content: any, tags?: string[], relations?: string[]): Promise<KnowledgeNode | null> {
    const node = this.knowledgeIndex.get(id);
    if (!node) return null;

    node.content = content;
    node.updatedAt = new Date();
    node.version++;
    if (tags) node.tags = tags;
    if (relations) node.relations = relations;

    this.knowledgeIndex.set(id, node);

    await this.dispatcher.publish(createEnterpriseEvent({
      type: 'company_brain.knowledge.updated',
      source: 'company-brain.knowledge-manager',
      payload: { id, title: node.title, category: node.category }
    }));

    return node;
  }

  /**
   * Retrieves a knowledge node by ID
   */
  public queryById(id: string): KnowledgeNode | null {
    return this.knowledgeIndex.get(id) || null;
  }

  /**
   * Queries knowledge base by category
   */
  public queryByCategory(category: KnowledgeCategory): KnowledgeNode[] {
    return Array.from(this.knowledgeIndex.values())
      .filter(node => node.category === category);
  }

  /**
   * Queries knowledge nodes containing a specific tag
   */
  public queryByTag(tag: string): KnowledgeNode[] {
    return Array.from(this.knowledgeIndex.values())
      .filter(node => node.tags.includes(tag));
  }

  /**
   * Trace and find adjacent nodes (Graph BFS traversal)
   */
  public traceRelations(id: string, depth = 1): KnowledgeNode[] {
    const root = this.knowledgeIndex.get(id);
    if (!root) return [];

    const visited = new Set<string>([id]);
    const queue: Array<{ id: string; currentDepth: number }> = root.relations.map(rid => ({ id: rid, currentDepth: 1 }));
    const result: KnowledgeNode[] = [];

    while (queue.length > 0) {
      const { id: nextId, currentDepth } = queue.shift()!;
      if (visited.has(nextId)) continue;

      const node = this.knowledgeIndex.get(nextId);
      if (node) {
        visited.add(nextId);
        result.push(node);

        if (currentDepth < depth) {
          for (const neighborId of node.relations) {
            queue.push({ id: neighborId, currentDepth: currentDepth + 1 });
          }
        }
      }
    }

    return result;
  }

  /**
   * Load seed knowledge for enterprise operation
   */
  private loadSeedKnowledge(): void {
    const defaultProcedures = [
      {
        title: 'Disaster Recovery and Node Restart Procedure',
        category: 'procedures' as KnowledgeCategory,
        tags: ['sre', 'recovery', 'ops'],
        content: 'Upon system cold-start or task-running timeout, boot sequence resets stuck tasks, clears locks, and replays uncommitted event transactions.'
      },
      {
        title: 'Agent Spawning Protocol',
        category: 'strategies' as KnowledgeCategory,
        tags: ['agent', 'architecture'],
        content: 'Agents may spawn sub-agents if task complexity exceeds threshold of 4 concurrently running routines, subject to PolicyEngine validation.'
      }
    ];

    for (const proc of defaultProcedures) {
      this.learn(proc.category, proc.title, proc.content, proc.tags).catch(err => {
        console.error(`[KnowledgeManager] Failed to load seed node: ${proc.title}`, err);
      });
    }
  }

  public clear(): void {
    this.knowledgeIndex.clear();
  }
}
