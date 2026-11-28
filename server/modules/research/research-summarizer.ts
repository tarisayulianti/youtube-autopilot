/**
 * @file research-summarizer.ts
 * @description In-memory summarizer compressing verbose search details into structural analytical nuggets.
 */

export class ResearchSummarizerService {
  /**
   * Generates a clear executive summary for the researched item
   */
  public static summarize(title: string, snippet: string): string {
    if (!snippet) return "Summary unassigned.";

    const truncated = snippet.length > 120 ? `${snippet.substring(0, 117)}...` : snippet;
    return `Synthesized Intel: '${title}' confirms: ${truncated} Analysis recommends tracking keyword impact metrics immediately.`;
  }
}
