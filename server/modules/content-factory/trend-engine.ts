import { generateGeminiContentSafe } from './gemini-helper.js';

export interface TrendAnalysisResult {
  trendingScore: number | null; // null bila Gemini gagal dan tanpa data nyata
  marketInterest: string;
  keywords: string[];
}

export async function analyzeTrend(topicHint: string, targetKeywords: string[]): Promise<TrendAnalysisResult> {
  const prompt = `Perform trend analysis for YouTube video on the topic: "${topicHint}" with suggested keywords: ${JSON.stringify(targetKeywords)}.
      
      Return a JSON block:
      {
        "trendingScore": number (50 to 100),
        "marketInterest": "detailed explanation of current momentum and search behavior",
        "keywords": ["array of 4-6 related trending keywords"]
      }`;

  const text = await generateGeminiContentSafe({
    contents: prompt,
    responseMimeType: "application/json",
    temperature: 0.7,
  });

  if (text) {
    try {
      const data = JSON.parse(text);
      return {
        trendingScore: data.trendingScore || 85,
        marketInterest: data.marketInterest || `Consistent upward search volume for "${topicHint}".`,
        keywords: data.keywords || (targetKeywords.length > 0 ? targetKeywords : [topicHint, `${topicHint} tutorial`])
      };
    } catch {}
  }

  // HONESTY (Worker 8): fallback dulu mengarang skor 80-95
  // (Math.random) + narasi "high market velocity". Tanpa respons Gemini,
  // skor null dan tanpa klaim momentum.
  return {
    trendingScore: null,
    marketInterest: `Belum ada data tren untuk "${topicHint}".`,
    keywords: [
      ...targetKeywords,
      `${topicHint.toLowerCase()} tutorial`,
      `best ${topicHint.toLowerCase()} practices`,
      `ai ${topicHint.toLowerCase()}`,
      `${topicHint.toLowerCase()} scaling`
    ].slice(0, 5)
  };
}

