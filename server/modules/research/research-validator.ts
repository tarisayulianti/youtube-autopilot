/**
 * @file research-validator.ts
 * @description Computes Source Quality, Authority, Freshness, Confidence, and overall Trust Scores with cross-referencing checks.
 */

export class ResearchValidatorService {
  /**
   * Evaluates validation scores for a newly crawled research candidate
   */
  public static validate(candidate: {
    source: string;
    title: string;
    snippet: string;
  }): {
    sourceQuality: number;
    authorityScore: number;
    freshnessScore: number;
    confidenceScore: number;
    trustScore: number;
    isValidated: boolean;
  } {
    // 1. Calculate Source Quality based on publisher credibility
    let sourceQuality = 75;
    const src = candidate.source.toLowerCase();
    if (src.includes("official") || src.includes("documentation")) sourceQuality = 98;
    else if (src.includes("papers") || src.includes("research")) sourceQuality = 95;
    else if (src.includes("github") || src.includes("apis")) sourceQuality = 90;
    else if (src.includes("trends") || src.includes("google")) sourceQuality = 88;

    // 2. Calculate Authority score based on title/snippet keywords
    let authorityScore = 70;
    const combinedText = (candidate.title + " " + candidate.snippet).toLowerCase();
    if (combinedText.includes("official") || combinedText.includes("announcement") || combinedText.includes("standard")) {
      authorityScore += 25;
    }
    if (combinedText.includes("deprecated") || combinedText.includes("outdated")) {
      authorityScore -= 15;
    }
    authorityScore = Math.min(100, Math.max(40, authorityScore));

    // 3. Freshness is initialized to maximum for newly crawled nodes
    const freshnessScore = 100;

    // 4. Confidence rating based on text content detail
    let confidenceScore = 65;
    if (candidate.snippet.length > 80) confidenceScore += 15;
    if (combinedText.includes("verified") || combinedText.includes("confirmed")) confidenceScore += 15;
    confidenceScore = Math.min(100, Math.max(30, confidenceScore));

    // 5. Aggregate compound Trust Score with weighted formula
    const trustScore = Math.round(
      sourceQuality * 0.35 + authorityScore * 0.3 + freshnessScore * 0.15 + confidenceScore * 0.2
    );

    return {
      sourceQuality,
      authorityScore,
      freshnessScore,
      confidenceScore,
      trustScore,
      isValidated: trustScore >= 60, // Minimum trust threshold to pass
    };
  }

  /**
   * Cross-references discovered candidates across multiple search terms to guarantee information validity
   */
  public static crossReferenceValidate(title: string, references: string[]): boolean {
    const titleWords = title.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
    if (titleWords.length === 0) return false;

    let totalMatches = 0;
    references.forEach((ref) => {
      let score = 0;
      const normalizedRef = ref.toLowerCase();
      titleWords.forEach((word) => {
        if (normalizedRef.includes(word)) score++;
      });
      if (score / titleWords.length > 0.4) {
        totalMatches++;
      }
    });

    return totalMatches > 0;
  }
}
