/**
 * @file graph-indexer.ts
 * @description Automatically parses entities, builds inverted indexes, and optimizes lookup performance.
 */

import { graphDb, GraphNode } from "./graph-db";

export class GraphIndexer {
  private static invertedIndex: Map<string, Set<string>> = new Map();

  /**
   * Scans nodes and inserts terms into search token categories
   */
  public static rebuildIndex() {
    this.invertedIndex.clear();

    graphDb.nodes.forEach((node) => {
      const wordsToTokenize = [
        node.label.toLowerCase(),
        node.type.toLowerCase(),
        ...Object.values(node.properties).map((p) => String(p).toLowerCase()),
      ];

      wordsToTokenize.forEach((phrase) => {
        const tokens = phrase.split(/[^a-zA-Z0-9_-]+/).filter((t) => t.length > 2);
        tokens.forEach((token) => {
          if (!this.invertedIndex.has(token)) {
            this.invertedIndex.set(token, new Set());
          }
          this.invertedIndex.get(token)!.add(node.id);
        });
      });
    });
  }

  /**
   * Fast keyword matching retrieval using the inverted index
   */
  public static lookupToken(token: string): GraphNode[] {
    const term = token.toLowerCase().trim();
    const matches = this.invertedIndex.get(term);
    if (!matches) return [];

    const nodes: GraphNode[] = [];
    matches.forEach((id) => {
      const node = graphDb.nodes.get(id);
      if (node) nodes.push(node);
    });

    return nodes;
  }
}
