/**
 * @file brain-memory.ts
 * @description Controls episodic, strategic, and semantic memory nodes under the Single Brain.
 */

import { brainDb, UnifiedMemoryNode } from "./brain-db";

export class BrainMemoryService {
  public static addMemory(type: UnifiedMemoryNode["type"], title: string, content: string): UnifiedMemoryNode {
    const node: UnifiedMemoryNode = {
      id: `mem-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type,
      title,
      content,
      timestamp: new Date().toISOString(),
    };
    brainDb.unifiedMemory.unshift(node);
    return node;
  }

  public static getMemories(): UnifiedMemoryNode[] {
    return brainDb.unifiedMemory;
  }
}
