import { generateGeminiContentSafe } from './gemini-helper.js';
import { ResearchResult } from './research-engine.js';

export interface IdeaResult {
  videoTitle: string;
  rawIdeas: string[];
}

export async function generateIdea(topicHint: string, research: ResearchResult): Promise<IdeaResult> {
  const prompt = `Generate viral high-CTR YouTube video title ideas based on topic research.
      Topic: "${topicHint}"
      Research context: ${JSON.stringify(research)}
      
      Return a JSON block containing a list of title concepts and a chosen primary title:
      {
        "videoTitle": "The absolute best primary title, keeping it punchy, action-oriented, and high-CTR (under 60 characters)",
        "rawIdeas": ["List of 3-4 other viral title options you brainstormed"]
      }`;

  const text = await generateGeminiContentSafe({
    contents: prompt,
    responseMimeType: "application/json",
    temperature: 0.8,
  });

  if (text) {
    try {
      const data = JSON.parse(text);
      return {
        videoTitle: data.videoTitle || `How to Master ${topicHint} Fast`,
        rawIdeas: data.rawIdeas || [`Deploying ${topicHint} easily`, `${topicHint} Blueprint`]
      };
    } catch {}
  }

  // High-fidelity fallback
  const ideas = [
    `I Automated ${topicHint} in Under 10 Minutes!`,
    `The Brutal Truth About ${topicHint} Nobody Tells You`,
    `How 1 Workflow Solved My Biggest ${topicHint} Problem`,
    `Why Modern Developers are Moving to Automated ${topicHint}`
  ];
  return {
    videoTitle: ideas[0],
    rawIdeas: ideas
  };
}

