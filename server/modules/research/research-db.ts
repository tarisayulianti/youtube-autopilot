/**
 * @file research-db.ts
 * @description In-memory database storing research items, query histories, discovery configurations, and validation matrices.
 */

export interface ResearchItem {
  id: string;
  source: "Google Search" | "YouTube" | "Google Trends" | "RSS" | "News" | "Blogs" | "Official Documentation" | "GitHub" | "Research Papers" | "Public APIs";
  category: "Topics" | "Keywords" | "Competitors" | "New AI models" | "Creator trends" | "Audience interests" | "Algorithm updates" | "SEO updates" | "Advertising trends" | "Monetization changes" | "Platform policy changes";
  title: string;
  url: string;
  snippet: string;
  discoveredAt: string;
  
  // Validation Metrics
  sourceQuality: number; // 0-100
  authorityScore: number; // 0-100
  freshnessScore: number; // 0-100
  confidenceScore: number; // 0-100
  trustScore: number; // 0-100
  isValidated: boolean;
  isDuplicate: boolean;

  // Ranking Scores
  researchScore: number; // 0-100
  impactScore: number; // 0-100
  businessScore: number; // 0-100
  urgencyScore: number; // 0-100
  noveltyScore: number; // 0-100
  knowledgeScore: number; // 0-100

  // Summary / Classification
  summary: string;
  classifiedTags: string[];
  isPublishedToGraph: boolean;
  graphNodeId?: string;
}

export interface ResearchQueueItem {
  id: string;
  query: string;
  source: string;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  priority: "HIGH" | "MEDIUM" | "LOW";
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  error?: string;
}

export interface ResearchHistoryRecord {
  id: string;
  action: string;
  targetId?: string;
  description: string;
  timestamp: string;
}

export interface ResearchMetrics {
  totalDiscovered: number;
  totalValidated: number;
  totalDuplicates: number;
  totalPublishedToGraph: number;
  averageTrustScore: number;
  averageResearchScore: number;
}

class ResearchDatabase {
  private static instance: ResearchDatabase;

  public items: Map<string, ResearchItem> = new Map();
  public queue: ResearchQueueItem[] = [];
  public history: ResearchHistoryRecord[] = [];
  
  public metrics: ResearchMetrics = {
    totalDiscovered: 0,
    totalValidated: 0,
    totalDuplicates: 0,
    totalPublishedToGraph: 0,
    averageTrustScore: 0,
    averageResearchScore: 0,
  };

  private constructor() {
    this.seedResearch();
  }

  public static getInstance(): ResearchDatabase {
    if (!ResearchDatabase.instance) {
      ResearchDatabase.instance = new ResearchDatabase();
    }
    return ResearchDatabase.instance;
  }

  private seedResearch() {
    const seedItems: ResearchItem[] = [
      {
        id: "res-item-001",
        source: "Google Trends",
        category: "Creator trends",
        title: "The Rise of Autonomous AI Agents in Production",
        url: "https://trends.google.com/trends/ai-agents",
        snippet: "Search queries for multi-agent coordination framework and autonomous workflows surged by 240% over the last fiscal quarter.",
        discoveredAt: new Date(Date.now() - 7200000).toISOString(),
        sourceQuality: 92,
        authorityScore: 90,
        freshnessScore: 98,
        confidenceScore: 95,
        trustScore: 93,
        isValidated: true,
        isDuplicate: false,
        researchScore: 92,
        impactScore: 90,
        businessScore: 85,
        urgencyScore: 80,
        noveltyScore: 94,
        knowledgeScore: 91,
        summary: "Search popularity data validates the massive spike in production-grade multi-agent autonomous enterprise architecture.",
        classifiedTags: ["AI agents", "autonomous", "market research"],
        isPublishedToGraph: true,
        graphNodeId: "node-trend-001",
      },
      {
        id: "res-item-002",
        source: "YouTube",
        category: "Creator trends",
        title: "Faceless YouTube Channel Automation Secrets 2026",
        url: "https://youtube.com/watch?v=faceless-secrets-2026",
        snippet: "Comprehensive guide demonstrating workflow strategies utilizing image-generation pipelines and customized voice-overs.",
        discoveredAt: new Date(Date.now() - 3600000).toISOString(),
        sourceQuality: 85,
        authorityScore: 82,
        freshnessScore: 95,
        confidenceScore: 88,
        trustScore: 86,
        isValidated: true,
        isDuplicate: false,
        researchScore: 84,
        impactScore: 88,
        businessScore: 92,
        urgencyScore: 85,
        noveltyScore: 78,
        knowledgeScore: 85,
        summary: "Analysis of high-performing automated channels indicates voice synthesizer quality is the primary retention driver.",
        classifiedTags: ["faceless automation", "retention metrics", "YouTube"],
        isPublishedToGraph: false,
      },
    ];

    seedItems.forEach((item) => {
      this.items.set(item.id, item);
    });

    this.queue = [
      {
        id: "q-001",
        query: "Vite 6 Multi-page Asset Splitting optimizations",
        source: "Official Documentation",
        status: "COMPLETED",
        priority: "MEDIUM",
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        startedAt: new Date(Date.now() - 3500000).toISOString(),
        completedAt: new Date(Date.now() - 3400000).toISOString(),
      },
      {
        id: "q-002",
        query: "Gemini 2.5 Flash context window pricing updates",
        source: "Google Search",
        status: "PENDING",
        priority: "HIGH",
        createdAt: new Date().toISOString(),
      },
    ];

    this.history = [
      {
        id: "hist-res-001",
        action: "DISCOVER",
        description: "Scanned Google Trends API endpoints and registered rise of autonomous AI agent keywords.",
        timestamp: new Date(Date.now() - 7200000).toISOString(),
      },
      {
        id: "hist-res-002",
        action: "VALIDATE",
        description: "Cross-referenced Rise of Autonomous Agents across Google Search and blogs, establishing 93% trust score.",
        timestamp: new Date(Date.now() - 7100000).toISOString(),
      },
    ];

    this.recalculateMetrics();
  }

  public recalculateMetrics() {
    const list = Array.from(this.items.values());
    const total = list.length;
    const validated = list.filter((i) => i.isValidated).length;
    const duplicates = list.filter((i) => i.isDuplicate).length;
    const published = list.filter((i) => i.isPublishedToGraph).length;

    const avgTrust = total > 0 ? Number((list.reduce((acc, i) => acc + i.trustScore, 0) / total).toFixed(1)) : 0;
    const avgResearch = total > 0 ? Number((list.reduce((acc, i) => acc + i.researchScore, 0) / total).toFixed(1)) : 0;

    this.metrics = {
      totalDiscovered: total,
      totalValidated: validated,
      totalDuplicates: duplicates,
      totalPublishedToGraph: published,
      averageTrustScore: avgTrust,
      averageResearchScore: avgResearch,
    };
  }
}

export const researchDb = ResearchDatabase.getInstance();
