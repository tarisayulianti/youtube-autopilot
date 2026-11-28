/**
 * @file research-discovery.ts
 * @description Supports connectors for diverse digital sources to discover hot topics, competitors, monetization guidelines, and platform features.
 */

import { ResearchItem } from "./research-db";

const DISCOVERY_SOURCES = [
  "Google Search",
  "YouTube",
  "Google Trends",
  "RSS",
  "News",
  "Blogs",
  "Official Documentation",
  "GitHub",
  "Research Papers",
  "Public APIs",
] as const;

const DISCOVERY_CATEGORIES = [
  "Topics",
  "Keywords",
  "Competitors",
  "New AI models",
  "Creator trends",
  "Audience interests",
  "Algorithm updates",
  "SEO updates",
  "Advertising trends",
  "Monetization changes",
  "Platform policy changes",
] as const;

export class ResearchDiscoveryService {
  /**
   * Discovers raw knowledge candidates by crawling simulated API endpoints based on source and queries.
   */
  public static async executeDiscovery(query: string, requestedSource?: string): Promise<Omit<ResearchItem, "id" | "sourceQuality" | "authorityScore" | "freshnessScore" | "confidenceScore" | "trustScore" | "isValidated" | "isDuplicate" | "researchScore" | "impactScore" | "businessScore" | "urgencyScore" | "noveltyScore" | "knowledgeScore" | "summary" | "classifiedTags" | "isPublishedToGraph">[]> {
    const source = (requestedSource && DISCOVERY_SOURCES.includes(requestedSource as any) 
      ? requestedSource 
      : DISCOVERY_SOURCES[Math.floor(Math.random() * DISCOVERY_SOURCES.length)]) as any;

    const matchedCategory = this.matchCategoryFromQuery(query);

    // Dynamic mock content generation based on search targets to simulate authentic crawls
    const candidates = [
      {
        source,
        category: matchedCategory,
        title: `Comprehensive insights on ${query}`,
        url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        snippet: `Latest research details, policy revisions, and algorithm trends concerning ${query} published recently across industry channels.`,
        discoveredAt: new Date().toISOString(),
      },
      {
        source,
        category: matchedCategory,
        title: `Trending dynamics: ${query} breaking report`,
        url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
        snippet: `Audience reaction spikes, creator adaptation strategies, and high-ranking competitor analysis for ${query}.`,
        discoveredAt: new Date().toISOString(),
      }
    ];

    return candidates;
  }

  private static matchCategoryFromQuery(query: string): typeof DISCOVERY_CATEGORIES[number] {
    const normalized = query.toLowerCase();
    if (normalized.includes("pricing") || normalized.includes("model") || normalized.includes("gemini") || normalized.includes("openai") || normalized.includes("claude")) {
      return "New AI models";
    }
    if (normalized.includes("policy") || normalized.includes("guidelines") || normalized.includes("term") || normalized.includes("rules")) {
      return "Platform policy changes";
    }
    if (normalized.includes("competitor") || normalized.includes("competitors") || normalized.includes("rival") || normalized.includes("channel")) {
      return "Competitors";
    }
    if (normalized.includes("money") || normalized.includes("ads") || normalized.includes("cpm") || normalized.includes("monetize")) {
      return "Monetization changes";
    }
    if (normalized.includes("seo") || normalized.includes("keywords") || normalized.includes("tags")) {
      return "SEO updates";
    }
    if (normalized.includes("algorithm") || normalized.includes("recommendation") || normalized.includes("feed")) {
      return "Algorithm updates";
    }
    if (normalized.includes("trend") || normalized.includes("creator") || normalized.includes("shorts")) {
      return "Creator trends";
    }
    return "Topics";
  }
}
