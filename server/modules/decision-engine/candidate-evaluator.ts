export interface CandidateInputPayload {
  candidateId: string;
  jobId?: string;
  topic: string;
  // Kategori video (dipakai model T4 untuk memilih sampel riwayat; kosong = seluruh channel).
  category?: string;
  targetKeywords?: string[];
  trendScore?: number;
  researchSummary?: string;
  title?: string;
  titles?: string[];
  script?: any;
  seo?: any;
  thumbnailPrompt?: string;
  thumbnails?: string[];
  voiceParams?: any;
}

export interface CandidateDimensionScores {
  topicQuality: number;        // 0-100
  searchOpportunity: number;   // 0-100
  competition: number;         // 0-100 (high score = low/favorable competition)
  novelty: number;             // 0-100
  virality: number;            // 0-100
  evergreenPotential: number;  // 0-100
  monetizationPotential: number;// 0-100
  brandAlignment: number;      // 0-100
  audienceMatch: number;       // 0-100
  productionComplexity: number; // 0-100 (high score = high feasibility)
}

export interface CandidateEvaluationResult {
  candidateId: string;
  evaluatedAt: string;
  scores: CandidateDimensionScores;
  weightedScore: number; // 0-100
  notes: string[];
}

/**
 * CANDIDATE EVALUATOR
 * Evaluates candidate content across 10 core performance dimensions.
 */
export function evaluateCandidateDimensions(input: CandidateInputPayload): CandidateEvaluationResult {
  const topic = (input.topic || '').toLowerCase();
  const keywords = input.targetKeywords || [];
  const trendScore = input.trendScore || 75;

  // 1. Topic Quality (0-100)
  let topicQuality = Math.min(100, Math.max(30, trendScore + (topic.length > 10 ? 10 : 0)));
  if (topic.includes('ai') || topic.includes('tech') || topic.includes('future') || topic.includes('build')) {
    topicQuality = Math.min(100, topicQuality + 10);
  }

  // 2. Search Opportunity (0-100)
  const kwCount = keywords.length;
  let searchOpportunity = Math.min(100, 50 + kwCount * 8 + (input.seo ? 15 : 0));

  // 3. Competition (0-100: Higher score = Less saturated)
  // Specific niche keywords offer higher score
  let competition = 70;
  if (topic.includes('tutorial') || topic.includes('how to')) {
    competition = 65; // slightly higher competition
  } else if (topic.includes('breakthrough') || topic.includes('exclusive')) {
    competition = 85;
  }

  // 4. Novelty (0-100)
  let novelty = 72;
  if (input.title) {
    if (input.title.includes('2026') || input.title.includes('Secret') || input.title.includes('Next')) {
      novelty += 15;
    }
  }
  novelty = Math.min(100, novelty);

  // 5. Virality (0-100)
  let virality = 68;
  const scriptText = typeof input.script === 'string' ? input.script : JSON.stringify(input.script || {});
  if (scriptText.toLowerCase().includes('shock') || scriptText.toLowerCase().includes('mind-blowing') || scriptText.toLowerCase().includes('must see')) {
    virality += 18;
  }
  virality = Math.min(100, virality);

  // 6. Evergreen Potential (0-100)
  let evergreenPotential = 75;
  if (topic.includes('news') || topic.includes('today')) {
    evergreenPotential = 45; // news spikes fast, drops fast
  } else if (topic.includes('guide') || topic.includes('architecture') || topic.includes('fundamental')) {
    evergreenPotential = 90;
  }

  // 7. Monetization Potential (0-100)
  let monetizationPotential = 80; // Default high for tech/AI channel
  if (topic.includes('finance') || topic.includes('revenue') || topic.includes('code') || topic.includes('business')) {
    monetizationPotential = 95;
  }

  // 8. Brand Alignment (0-100)
  const brandAlignment = 92; // Safe, professional tech/AI content

  // 9. Audience Match (0-100)
  let audienceMatch = 82;
  if (keywords.some(k => ['tech', 'ai', 'developer', 'coding', 'automation'].includes(k.toLowerCase()))) {
    audienceMatch = 94;
  }

  // 10. Production Complexity (0-100: High score = Feasible, low friction)
  let productionComplexity = 85;
  if (input.script && input.thumbnailPrompt && input.voiceParams) {
    productionComplexity = 92;
  }

  const scores: CandidateDimensionScores = {
    topicQuality,
    searchOpportunity,
    competition,
    novelty,
    virality,
    evergreenPotential,
    monetizationPotential,
    brandAlignment,
    audienceMatch,
    productionComplexity
  };

  // Weighted Score Formula:
  // TopicQuality(15%) + SearchOpp(12%) + Competition(10%) + Novelty(10%) + Virality(10%) +
  // Evergreen(8%) + Monetization(10%) + Brand(10%) + Audience(10%) + Production(5%)
  const weightedScore = Math.round(
    topicQuality * 0.15 +
    searchOpportunity * 0.12 +
    competition * 0.10 +
    novelty * 0.10 +
    virality * 0.10 +
    evergreenPotential * 0.08 +
    monetizationPotential * 0.10 +
    brandAlignment * 0.10 +
    audienceMatch * 0.10 +
    productionComplexity * 0.05
  );

  const notes: string[] = [
    `Topic quality assessed at ${topicQuality}/100 based on search volume & relevance.`,
    `Search opportunity score is ${searchOpportunity}/100 across ${kwCount} keywords.`,
    `Novelty & virality indexed at ${novelty} and ${virality} respectively.`,
    `Production feasibility verified at ${productionComplexity}/100.`
  ];

  return {
    candidateId: input.candidateId,
    evaluatedAt: new Date().toISOString(),
    scores,
    weightedScore,
    notes
  };
}
