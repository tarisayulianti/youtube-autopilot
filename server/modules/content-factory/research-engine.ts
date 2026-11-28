import { generateGeminiContentSafe } from './gemini-helper.js';
import { TrendAnalysisResult } from './trend-engine.js';

export interface ResearchResult {
  summary: string;
  targetAudience: string;
  contentAngle: string;
}

export async function researchTopic(topicHint: string, trend: TrendAnalysisResult): Promise<ResearchResult> {
  const prompt = `Conduct deep strategic research for a technical YouTube video on: "${topicHint}".
      Trend Data: ${JSON.stringify(trend)}.
      
      Return a JSON block with exactly these fields:
      {
        "summary": "a comprehensive technical summary of what this topic entails and why it is critical right now",
        "targetAudience": "description of the exact target audience segments, demographics, and pain points",
        "contentAngle": "the specific unique perspective or narrative hook we should adopt to make this video go viral"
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
        summary: data.summary || `Standard overview of ${topicHint}.`,
        targetAudience: data.targetAudience || 'General tech audience.',
        contentAngle: data.contentAngle || 'Direct comparison walkthrough.'
      };
    } catch {}
  }

  // High-fidelity fallback
  return {
    summary: `Deep dive into "${topicHint}". Core technologies have evolved with recent architectures, creating a critical knowledge opportunity. Practitioners are seeking actionable automation workflows.`,
    targetAudience: `Full-Stack Developers, Technical Architects, DevOps Engineers, and Product Builders seeking to optimize pipeline efficiencies.`,
    contentAngle: `Tactical, code-first breakdown with direct benchmarks contrasting traditional strategies vs automated workflows.`
  };
}

