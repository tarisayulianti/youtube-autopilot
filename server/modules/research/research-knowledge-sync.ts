/**
 * @file research-knowledge-sync.ts
 * @description Integrates Research Engine discoveries with the Enterprise Knowledge Graph by translating research items into GraphNode models.
 */

import { ResearchItem } from "./research-db";
import { graphEngine } from "../knowledge-graph/graph-engine";
import { NodeType } from "../knowledge-graph/graph-db";

export class ResearchKnowledgeSyncService {
  /**
   * Translates a validated ResearchItem into a Knowledge Graph Node and binds it
   */
  public static publishToKnowledgeGraph(item: ResearchItem): string {
    if (!item.isValidated) {
      throw new Error(`Cannot publish unvalidated research item: ${item.title}`);
    }

    const mappedType = this.mapCategoryToNodeType(item.category);
    
    // Add custom properties to enriched payload
    const properties = {
      source: item.source,
      url: item.url,
      summary: item.summary,
      tags: item.classifiedTags.join(", "),
      discoveredAt: item.discoveredAt,
    };

    // Create node in the Enterprise Knowledge Graph
    const node = graphEngine.createNode(
      mappedType,
      item.title,
      properties,
      {
        confidence: item.confidenceScore,
        freshness: item.freshnessScore,
        importance: item.impactScore,
      }
    );

    // Update item publishing status
    item.isPublishedToGraph = true;
    item.graphNodeId = node.id;

    return node.id;
  }

  /**
   * Maps Research Categories to exact Knowledge Graph NodeType strings
   */
  private static mapCategoryToNodeType(category: string): NodeType {
    switch (category) {
      case "Competitors":
        return "Competitor" as NodeType;
      case "Creator trends":
      case "Audience interests":
      case "Advertising trends":
        return "Trend" as NodeType;
      case "New AI models":
        return "Agent" as NodeType;
      case "Algorithm updates":
      case "SEO updates":
      case "Platform policy changes":
      case "Monetization changes":
        return "Strategy" as NodeType;
      default:
        return "Knowledge" as NodeType;
    }
  }
}
