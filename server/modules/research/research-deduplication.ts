/**
 * @file research-deduplication.ts
 * @description Implements simple Jaccard index or string similarity tests for duplicate detection.
 */

import { researchDb } from "./research-db";

export class ResearchDeduplicationService {
  /**
   * Evaluates if a newly crawled research title is already cached in the database
   */
  public static isDuplicate(title: string, url: string): boolean {
    const cachedItems = Array.from(researchDb.items.values());

    for (const cached of cachedItems) {
      if (cached.url.toLowerCase().trim() === url.toLowerCase().trim()) {
        return true;
      }

      const similarity = this.calculateStringSimilarity(cached.title, title);
      if (similarity > 0.8) {
        return true;
      }
    }

    return false;
  }

  /**
   * Helper utilizing dice coefficient similarity matching
   */
  private static calculateStringSimilarity(str1: string, str2: string): number {
    const s1 = str1.toLowerCase().replace(/[^a-z0-9]/g, "");
    const s2 = str2.toLowerCase().replace(/[^a-z0-9]/g, "");

    if (s1 === s2) return 1.0;
    if (s1.length < 2 || s2.length < 2) return 0;

    const bigrams1 = new Map<string, number>();
    for (let i = 0; i < s1.length - 1; i++) {
      const bigram = s1.substring(i, i + 2);
      bigrams1.set(bigram, (bigrams1.get(bigram) || 0) + 1);
    }

    let intersection = 0;
    for (let i = 0; i < s2.length - 1; i++) {
      const bigram = s2.substring(i, i + 2);
      const count = bigrams1.get(bigram) || 0;
      if (count > 0) {
        intersection++;
        bigrams1.set(bigram, count - 1);
      }
    }

    return (2.0 * intersection) / (s1.length + s2.length - 2);
  }
}
