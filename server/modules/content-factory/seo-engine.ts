import { generateGeminiContentSafe } from './gemini-helper.js';
import { IdeaResult } from './idea-engine.js';

export interface SEOResult {
  longDescription: string;
  seoKeywords: string[];
  hashtags: string[];
}

export async function optimizeSEO(topicHint: string, idea: IdeaResult): Promise<SEOResult> {
  const prompt = `Generate optimized SEO tags, description, and hashtags for a YouTube video.
      Title: "${idea.videoTitle}"
      Topic: "${topicHint}"
      
      Return a JSON block containing description, keywords, and hashtags:
      {
        "longDescription": "high-quality, keyword-rich video description with chapters, timelines, links, and summaries",
        "seoKeywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
        "hashtags": ["#tag1", "#tag2", "#tag3"]
      }`;

  const text = await generateGeminiContentSafe({
    contents: prompt,
    responseMimeType: "application/json",
    temperature: 0.6,
  });

  if (text) {
    try {
      const data = JSON.parse(text);
      return {
        longDescription: data.longDescription || `Comprehensive breakdown of ${topicHint}.`,
        seoKeywords: data.seoKeywords || [topicHint.toLowerCase(), 'tutorial', 'automation', 'productivity'],
        hashtags: data.hashtags || [`#${topicHint.replace(/\s+/g, '')}`, '#Tech', '#AI']
      };
    } catch {}
  }

  // High-fidelity fallback
  return {
    longDescription: `In this comprehensive tech breakdown, we explore the cutting-edge aspects of ${topicHint}. Learn step-by-step methodologies to scale your applications and automate workflows with ease.\n\nChapters:\n0:00 Introduction & Hook\n1:15 Core Principles\n3:40 Implementation Walkthrough\n5:50 Best Practices & Outro`,
    seoKeywords: [topicHint.toLowerCase(), 'tutorial', 'coding', 'automation', 'scaling'],
    hashtags: [`#${topicHint.replace(/\s+/g, '')}`, '#Automation', '#Development', '#TechTips']
  };
}

