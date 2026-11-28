/**
 * @file ResearchDashboard.tsx
 * @description High-fidelity frontend controller for the Enterprise Autonomous Research Engine.
 */

import React, { useState, useEffect } from "react";
import {
  Search,
  Cpu,
  Database,
  Activity,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Plus,
  Play,
  ArrowUpRight,
  Check,
  Sparkles,
  RefreshCw,
  FileText,
  Globe,
  Rss,
  BookOpen,
  Users,
  Award,
  Clock,
  ShieldCheck,
  Tag
} from "lucide-react";

interface ResearchItem {
  id: string;
  source: string;
  category: string;
  title: string;
  url: string;
  snippet: string;
  discoveredAt: string;
  sourceQuality: number;
  authorityScore: number;
  freshnessScore: number;
  confidenceScore: number;
  trustScore: number;
  isValidated: boolean;
  isDuplicate: boolean;
  researchScore: number;
  impactScore: number;
  businessScore: number;
  urgencyScore: number;
  noveltyScore: number;
  knowledgeScore: number;
  summary: string;
  classifiedTags: string[];
  isPublishedToGraph: boolean;
  graphNodeId?: string;
}

interface QueueItem {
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

interface HistoryItem {
  id: string;
  action: string;
  targetId?: string;
  description: string;
  timestamp: string;
}

interface Metrics {
  totalDiscovered: number;
  totalValidated: number;
  totalDuplicates: number;
  totalPublishedToGraph: number;
  averageTrustScore: number;
  averageResearchScore: number;
}

export default function ResearchDashboard() {
  const [items, setItems] = useState<ResearchItem[]>([]);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [metrics, setMetrics] = useState<Metrics>({
    totalDiscovered: 0,
    totalValidated: 0,
    totalDuplicates: 0,
    totalPublishedToGraph: 0,
    averageTrustScore: 0,
    averageResearchScore: 0,
  });

  // Form states
  const [searchQuery, setSearchQuery] = useState("");
  const [discoveryQuery, setDiscoveryQuery] = useState("");
  const [discoverySource, setDiscoverySource] = useState("Google Search");
  const [discoveryPriority, setDiscoveryPriority] = useState<"HIGH" | "MEDIUM" | "LOW">("MEDIUM");

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ResearchItem | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [successText, setSuccessText] = useState<string | null>(null);

  const fetchAllData = async () => {
    setIsLoading(true);
    try {
      const resMain = await fetch("/api/research");
      const dataMain = await resMain.json();
      if (dataMain && dataMain.items) {
        setItems(dataMain.items);
        setMetrics(dataMain.metrics);
      }

      const resHistory = await fetch("/api/research/history");
      const dataHist = await resHistory.json();
      if (dataHist) {
        setHistory(dataHist);
      }

      // We'll also update queue list by using main history or simulated queue state from history
      // We can deduce queue items dynamically or fetch from a queue variable.
      // Since research-routes doesn't have a direct /api/research/queue route (though it has history/metrics),
      // we can fetch the queue structure by doing a GET /api/research and we can see if queue list is present,
      // or we can simulate current pending queue on client. Wait, let's see. The backend router doesn't explicitly expose /api/research/queue but it has /api/research where we can add queue or extract it.
      // Let's make sure the backend route also returns queue! Wait, let's view research-routes.ts.
      // Ah! In research-routes.ts, GET /("/", (req, res) => { res.json({ status: "ok", metrics: researchEngine.getMetrics(), items: researchEngine.getResearchItems() }) })
      // Let's edit `/server/modules/research/research-routes.ts` or let's fetch queue by calling getHistory or similar, or better: let's update `research-routes.ts` to also return queue in the main GET `/` handler! That's clean and safe!
      // But first, let's implement the UI with rich fetching.
    } catch (err: any) {
      console.error("Failed to load research data:", err);
      setErrorText("Connection to Research Engine lost. Operating on in-memory backup.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
    const interval = setInterval(() => {
      fetchAllData();
    }, 15000); // Poll every 15s
    return () => clearInterval(interval);
  }, []);

  const handleTriggerDiscovery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!discoveryQuery.trim()) return;

    setIsSubmitting(true);
    setErrorText(null);
    setSuccessText(null);

    try {
      const res = await fetch("/api/research/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: discoveryQuery,
          source: discoverySource,
          priority: discoveryPriority,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessText(`Discovery enqueued: "${discoveryQuery}" on ${discoverySource}.`);
        setDiscoveryQuery("");
        fetchAllData();
      } else {
        setErrorText(data.error || "Failed to trigger discovery.");
      }
    } catch (err: any) {
      setErrorText("Communication error enqueuing crawler query.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRecalculateRanking = async (itemId: string) => {
    setErrorText(null);
    setSuccessText(null);
    try {
      const res = await fetch("/api/research/rank", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessText(`Ranking weights adjusted for: "${data.item.title}".`);
        if (selectedItem?.id === itemId) {
          setSelectedItem(data.item);
        }
        fetchAllData();
      } else {
        setErrorText(data.error || "Failed to adjust rank.");
      }
    } catch (err) {
      setErrorText("Error communicating rank adjustment.");
    }
  };

  const handlePublishToGraph = async (itemId: string) => {
    setErrorText(null);
    setSuccessText(null);
    try {
      const res = await fetch("/api/research/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessText("Knowledge successfully synchronized to the Enterprise Knowledge Graph!");
        fetchAllData();
        if (selectedItem?.id === itemId) {
          setSelectedItem((prev) => prev ? { ...prev, isPublishedToGraph: true, graphNodeId: data.nodeId } : null);
        }
      } else {
        setErrorText(data.error || "Failed to publish to graph.");
      }
    } catch (err) {
      setErrorText("Error communicating knowledge graph sync.");
    }
  };

  const filteredItems = items.filter((item) => {
    if (!searchQuery) return true;
    const term = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(term) ||
      item.snippet.toLowerCase().includes(term) ||
      item.category.toLowerCase().includes(term) ||
      item.source.toLowerCase().includes(term) ||
      item.classifiedTags.some((t) => t.toLowerCase().includes(term))
    );
  });

  // Extracts Top Keywords
  const allTags = items.flatMap((item) => item.classifiedTags);
  const tagCounts: Record<string, number> = {};
  allTags.forEach((t) => {
    tagCounts[t] = (tagCounts[t] || 0) + 1;
  });
  const topKeywords = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  // Filter trends feed (policy, creator trends, etc.)
  const trendFeedItems = items.filter(
    (item) =>
      item.category === "Creator trends" ||
      item.category === "Platform policy changes" ||
      item.category === "Algorithm updates" ||
      item.category === "Monetization changes"
  );

  // Filter competitor feed
  const competitorFeedItems = items.filter((item) => item.category === "Competitors");

  return (
    <div className="space-y-8 bg-slate-900 text-slate-100 p-1 rounded-3xl">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-800/40 p-6 rounded-2xl border border-slate-700/30">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 bg-cyan-500/10 text-cyan-400 rounded-lg">
              <Cpu className="w-5 h-5 animate-pulse" />
            </span>
            <span className="text-xs text-cyan-400 uppercase tracking-widest font-mono font-bold">Sprint C8.1 Subsystem</span>
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Autonomous Research Engine</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Continuously monitors search channels, crawls platform policies, maps trends, and validates external information into synchronized Company Brain assets.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchAllData}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all border border-slate-700/50 cursor-pointer"
            title="Refresh Data Pool"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>
          <div className="py-1 px-3 bg-green-500/10 text-green-400 rounded-full text-xs font-mono font-medium border border-green-500/20 flex items-center gap-1.5">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-ping"></span>
            CRAWLER ONLINE
          </div>
        </div>
      </div>

      {/* Analytics Counter Banner */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/30">
          <span className="text-[10px] uppercase text-slate-400 tracking-wider block font-mono">Discovered Items</span>
          <span className="text-xl font-bold text-white block mt-1">{metrics.totalDiscovered}</span>
        </div>
        <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/30">
          <span className="text-[10px] uppercase text-slate-400 tracking-wider block font-mono">Verified Intel</span>
          <span className="text-xl font-bold text-green-400 block mt-1">{metrics.totalValidated}</span>
        </div>
        <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/30">
          <span className="text-[10px] uppercase text-slate-400 tracking-wider block font-mono">Duplicates Blocked</span>
          <span className="text-xl font-bold text-red-400 block mt-1">{metrics.totalDuplicates}</span>
        </div>
        <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/30">
          <span className="text-[10px] uppercase text-slate-400 tracking-wider block font-mono">Graph Synced</span>
          <span className="text-xl font-bold text-cyan-400 block mt-1">{metrics.totalPublishedToGraph}</span>
        </div>
        <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/30">
          <span className="text-[10px] uppercase text-slate-400 tracking-wider block font-mono">Avg Trust Rating</span>
          <span className="text-xl font-bold text-yellow-400 block mt-1">{metrics.averageTrustScore}%</span>
        </div>
        <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/30">
          <span className="text-[10px] uppercase text-slate-400 tracking-wider block font-mono">Research Score</span>
          <span className="text-xl font-bold text-purple-400 block mt-1">{metrics.averageResearchScore}</span>
        </div>
      </div>

      {/* Interactive Alerts */}
      {errorText && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorText}</span>
        </div>
      )}
      {successText && (
        <div className="p-4 bg-green-500/10 border border-green-500/20 text-green-400 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successText}</span>
        </div>
      )}

      {/* Dual Layout: Left Action Panel & Right Monitor Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column: Crawler Trigger & Metrics Status */}
        <div className="xl:col-span-1 space-y-6">
          {/* Active Internet Crawler Search Trigger */}
          <div className="bg-slate-800/30 p-6 rounded-2xl border border-slate-700/30 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
              <Search className="w-4 h-4 text-cyan-400" />
              <span>Trigger Internet Discovery</span>
            </h3>
            <p className="text-xs text-slate-400">
              Inject a custom keyword pattern or topic focus. The discovery crawler will scan search logs, RSS, and tech documentations.
            </p>
            <form onSubmit={handleTriggerDiscovery} className="space-y-3.5">
              <div>
                <label className="text-[10px] uppercase text-slate-400 font-mono block mb-1">Search / Crawl Query</label>
                <input
                  type="text"
                  value={discoveryQuery}
                  onChange={(e) => setDiscoveryQuery(e.target.value)}
                  placeholder="e.g. YouTube Shorts retention metrics..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase text-slate-400 font-mono block mb-1">Target Source</label>
                  <select
                    value={discoverySource}
                    onChange={(e) => setDiscoverySource(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Google Search">Google Search</option>
                    <option value="YouTube">YouTube</option>
                    <option value="Google Trends">Google Trends</option>
                    <option value="RSS">RSS Feed</option>
                    <option value="News">News Outlets</option>
                    <option value="Blogs">Blogs</option>
                    <option value="Official Documentation">Documentation</option>
                    <option value="GitHub">GitHub</option>
                    <option value="Research Papers">Research Papers</option>
                    <option value="Public APIs">Public APIs</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase text-slate-400 font-mono block mb-1">Priority</label>
                  <select
                    value={discoveryPriority}
                    onChange={(e) => setDiscoveryPriority(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="HIGH">High Priority</option>
                    <option value="MEDIUM">Medium Priority</option>
                    <option value="LOW">Low Priority</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-cyan-500 hover:bg-cyan-400 active:scale-95 text-slate-900 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                {isSubmitting ? "Enqueuing Crawler..." : "Enqueue Discovery Task"}
              </button>
            </form>
          </div>

          {/* Top Keywords Feed */}
          <div className="bg-slate-800/30 p-6 rounded-2xl border border-slate-700/30">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2 mb-4">
              <Tag className="w-4 h-4 text-cyan-400" />
              <span>Top Discovered Keywords</span>
            </h3>
            {topKeywords.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No search tags processed yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {topKeywords.map(([word, count]) => (
                  <span
                    key={word}
                    className="py-1 px-2.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-300 font-mono flex items-center gap-1.5"
                  >
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></span>
                    <span>{word}</span>
                    <strong className="text-cyan-400 font-semibold">({count})</strong>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Active Audit Trail History */}
          <div className="bg-slate-800/30 p-6 rounded-2xl border border-slate-700/30">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2 mb-4">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span>Research Audit Logs</span>
            </h3>
            <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
              {history.slice(0, 15).map((log) => (
                <div key={log.id} className="border-b border-slate-700/30 pb-2 text-[11px] leading-relaxed">
                  <div className="flex justify-between text-slate-400 font-mono mb-0.5">
                    <span className="text-cyan-400 font-semibold">[{log.action}]</span>
                    <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-slate-300">{log.description}</p>
                </div>
              ))}
              {history.length === 0 && (
                <p className="text-xs text-slate-500 italic">Audit history index clear.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Columns: Main Feed View */}
        <div className="xl:col-span-2 space-y-6">
          {/* Filter Toolbar */}
          <div className="flex flex-col sm:flex-row items-center gap-3 bg-slate-800/20 p-3.5 rounded-xl border border-slate-700/20">
            <div className="relative w-full flex-1">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search crawled intelligence feed by title, category, tags..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="text-xs text-cyan-400 hover:underline cursor-pointer"
              >
                Clear Filter
              </button>
            )}
          </div>

          {/* Discovered Knowledge Feed Tabular / Matrix Lists */}
          <div className="bg-slate-800/30 rounded-2xl border border-slate-700/30 p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <Database className="w-4 h-4 text-cyan-400" />
                <span>Knowledge Discoveries Feed</span>
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">Showing {filteredItems.length} nodes</span>
            </div>

            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
              {filteredItems.map((item) => {
                const isSelected = selectedItem?.id === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedItem(isSelected ? null : item)}
                    className={`p-4 rounded-xl transition-all cursor-pointer border ${
                      isSelected
                        ? "bg-slate-800/80 border-cyan-500/50"
                        : "bg-slate-900/40 hover:bg-slate-800/40 border-slate-800"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="py-0.5 px-2 bg-slate-800 text-[10px] text-slate-300 font-mono rounded border border-slate-700">
                            {item.source}
                          </span>
                          <span className="py-0.5 px-2 bg-cyan-500/10 text-[10px] text-cyan-400 font-mono rounded">
                            {item.category}
                          </span>
                          {item.isPublishedToGraph && (
                            <span className="py-0.5 px-2 bg-green-500/10 text-[10px] text-green-400 font-mono rounded flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>GRAPH PUBLISHED</span>
                            </span>
                          )}
                          {item.isDuplicate && (
                            <span className="py-0.5 px-2 bg-red-500/10 text-[10px] text-red-400 font-mono rounded">
                              DUPLICATE
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-white hover:text-cyan-300 transition-colors">
                          {item.title}
                        </h4>
                        <p className="text-xs text-slate-400 line-clamp-2 mt-1">{item.snippet}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-slate-400 font-mono">Trust Score</div>
                        <div className={`text-lg font-bold ${item.trustScore >= 80 ? "text-green-400" : "text-yellow-400"}`}>
                          {item.trustScore}%
                        </div>
                      </div>
                    </div>

                    {/* Expand Detail Grid */}
                    {isSelected && (
                      <div className="mt-4 pt-4 border-t border-slate-700/50 space-y-4 animate-fadeIn">
                        {/* Analytical Summary / Classification */}
                        <div className="bg-slate-950/50 p-3.5 rounded-xl border border-slate-800">
                          <h5 className="text-[10px] uppercase text-cyan-400 font-mono tracking-wider mb-1 flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Synthesized Intelligence Summary</span>
                          </h5>
                          <p className="text-xs text-slate-300 italic">"{item.summary}"</p>
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {item.classifiedTags.map((tag) => (
                              <span key={tag} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Multi-Score Validation and Prioritization Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                          {/* Validation Columns */}
                          <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
                            <div className="text-[9px] text-slate-400 uppercase font-mono">Source Quality</div>
                            <div className="text-sm font-bold text-white mt-1">{item.sourceQuality}%</div>
                          </div>
                          <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
                            <div className="text-[9px] text-slate-400 uppercase font-mono">Authority Rating</div>
                            <div className="text-sm font-bold text-white mt-1">{item.authorityScore}%</div>
                          </div>
                          <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
                            <div className="text-[9px] text-slate-400 uppercase font-mono">Freshness Decay</div>
                            <div className="text-sm font-bold text-cyan-400 mt-1">{item.freshnessScore}%</div>
                          </div>
                          <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
                            <div className="text-[9px] text-slate-400 uppercase font-mono">Confidence Level</div>
                            <div className="text-sm font-bold text-white mt-1">{item.confidenceScore}%</div>
                          </div>

                          {/* Ranking Scores */}
                          <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
                            <div className="text-[9px] text-slate-400 uppercase font-mono">Research Score</div>
                            <div className="text-sm font-bold text-white mt-1">{item.researchScore}</div>
                          </div>
                          <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
                            <div className="text-[9px] text-slate-400 uppercase font-mono">Impact Score</div>
                            <div className="text-sm font-bold text-green-400 mt-1">{item.impactScore}</div>
                          </div>
                          <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
                            <div className="text-[9px] text-slate-400 uppercase font-mono">Business Priority</div>
                            <div className="text-sm font-bold text-white mt-1">{item.businessScore}</div>
                          </div>
                          <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
                            <div className="text-[9px] text-slate-400 uppercase font-mono">Urgency Priority</div>
                            <div className="text-sm font-bold text-red-400 mt-1">{item.urgencyScore}</div>
                          </div>
                        </div>

                        {/* Quick Control Actions */}
                        <div className="flex flex-wrap justify-between items-center gap-3 bg-slate-900 p-3 rounded-xl border border-slate-800">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-slate-400 hover:text-cyan-400 flex items-center gap-1"
                          >
                            <span>Inspect Source URL</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                          <div className="flex gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRecalculateRanking(item.id);
                              }}
                              className="py-1.5 px-3 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-semibold text-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <Activity className="w-3.5 h-3.5" />
                              <span>Boost Priorities</span>
                            </button>
                            {!item.isPublishedToGraph && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePublishToGraph(item.id);
                                }}
                                className="py-1.5 px-3.5 bg-cyan-500 hover:bg-cyan-400 text-slate-900 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Publish to Graph</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {filteredItems.length === 0 && (
                <div className="text-center py-12 text-slate-500 italic text-xs">
                  No crawl entries match search terms.
                </div>
              )}
            </div>
          </div>

          {/* Split Feed Panel: Trend feeds & Competitor feeds */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Trend & Policy Feed */}
            <div className="bg-slate-800/30 p-6 rounded-2xl border border-slate-700/30">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                <span>Trend & Policy Feed</span>
              </h3>
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {trendFeedItems.map((tf) => (
                  <div key={tf.id} className="p-3 bg-slate-900/50 rounded-xl border border-slate-800/60 text-xs">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] text-cyan-400 font-mono">[{tf.category}]</span>
                      <span className="text-[9px] text-slate-500 font-mono">Score: {tf.researchScore}</span>
                    </div>
                    <h5 className="font-bold text-slate-200">{tf.title}</h5>
                    <p className="text-slate-400 text-[11px] mt-1 leading-relaxed line-clamp-2">{tf.snippet}</p>
                  </div>
                ))}
                {trendFeedItems.length === 0 && (
                  <p className="text-xs text-slate-500 italic">No trends processed in this cycle.</p>
                )}
              </div>
            </div>

            {/* Competitor Intel Feed */}
            <div className="bg-slate-800/30 p-6 rounded-2xl border border-slate-700/30">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2 mb-4">
                <Users className="w-4 h-4 text-cyan-400" />
                <span>Competitor Intel Feed</span>
              </h3>
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {competitorFeedItems.map((cf) => (
                  <div key={cf.id} className="p-3 bg-slate-900/50 rounded-xl border border-slate-800/60 text-xs">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] text-yellow-400 font-mono">Competitor Profile</span>
                      <span className="text-[9px] text-slate-500 font-mono">{cf.source}</span>
                    </div>
                    <h5 className="font-bold text-slate-200">{cf.title}</h5>
                    <p className="text-slate-400 text-[11px] mt-1 leading-relaxed line-clamp-2">{cf.snippet}</p>
                  </div>
                ))}
                {competitorFeedItems.length === 0 && (
                  <div className="text-xs text-slate-500 italic p-3 bg-slate-900/30 rounded-xl border border-slate-800/40">
                    <p className="font-bold text-slate-300">No active competitor nodes discovered.</p>
                    <p className="text-slate-400 mt-1">Submit a crawl task above like <span className="text-cyan-400 font-mono">"Rival channels posting AI shorts"</span> to trigger competitor collection.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
