/**
 * @file graph-embeddings.ts
 * @description Generates and caches dense semantic vector coordinates representing node metadata.
 */

export class GraphEmbeddingsEngine {
  private static embeddingCache: Map<string, number[]> = new Map();

  /**
   * Generates mock high-dimensional representations for semantic traversal similarity
   */
  public static getEmbedding(text: string): number[] {
    const normalized = text.toLowerCase().trim();
    if (this.embeddingCache.has(normalized)) {
      return this.embeddingCache.get(normalized)!;
    }

    // Seeded random vectors representing simulated embedding states (e.g. size 16 for efficiency)
    const size = 16;
    const vector: number[] = [];
    let sum = 0;

    for (let i = 0; i < size; i++) {
      let charVal = normalized.charCodeAt(i % normalized.length) || 45;
      const val = Math.sin(charVal * (i + 1) * 3.14159) * 0.5 + 0.5;
      vector.push(val);
      sum += val * val;
    }

    // Normalize vector (Cosine normalization)
    const normFactor = Math.sqrt(sum) || 1.0;
    const normalizedVector = vector.map((v) => v / normFactor);

    this.embeddingCache.set(normalized, normalizedVector);
    return normalizedVector;
  }

  /**
   * Calculates cosine similarity coefficient between two coordinate strings
   */
  public static calculateCosineSimilarity(textA: string, textB: string): number {
    const vecA = this.getEmbedding(textA);
    const vecB = this.getEmbedding(textB);

    let dotProduct = 0;
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
    }

    return Number(Math.max(0, Math.min(1.0, dotProduct)).toFixed(4));
  }
}
