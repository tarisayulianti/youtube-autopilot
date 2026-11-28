/**
 * @file research-classifier.ts
 * @description Automatically inspects research text to attach keywords, tags, and classification groups.
 */

export class ResearchClassifierService {
  /**
   * Evaluates text contents and returns structured tag array
   */
  public static classify(title: string, snippet: string, category: string): string[] {
    const text = (title + " " + snippet + " " + category).toLowerCase();
    const tags = new Set<string>();

    tags.add(category.toLowerCase().replace(/\s+/g, "-"));

    if (text.includes("ai") || text.includes("gemini") || text.includes("model") || text.includes("gpt")) {
      tags.add("artificial-intelligence");
    }
    if (text.includes("policy") || text.includes("term") || text.includes("regulation") || text.includes("rule")) {
      tags.add("compliance");
    }
    if (text.includes("competitor") || text.includes("market") || text.includes("rival")) {
      tags.add("competitive-intel");
    }
    if (text.includes("seo") || text.includes("google") || text.includes("search") || text.includes("ranking")) {
      tags.add("search-engine-optimization");
    }
    if (text.includes("monetization") || text.includes("cpm") || text.includes("ads") || text.includes("revenue")) {
      tags.add("monetization-strategy");
    }

    return Array.from(tags).slice(0, 4);
  }
}
