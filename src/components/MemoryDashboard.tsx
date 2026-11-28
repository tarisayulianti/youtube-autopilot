import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Brain, 
  Search, 
  Zap, 
  RefreshCw, 
  Award, 
  BookOpen, 
  Lightbulb, 
  Sparkles, 
  ShieldCheck, 
  History, 
  TrendingUp, 
  Archive, 
  ThumbsUp, 
  ThumbsDown, 
  AlertTriangle, 
  BarChart2, 
  Compass, 
  CheckCircle2,
  XCircle,
  FileText
} from 'lucide-react';

export function MemoryDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [rebuilding, setRebuilding] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [activeTab, setActiveTab] = useState<'KNOWLEDGE' | 'PATTERNS' | 'EXPERIENCES' | 'DECISIONS' | 'SEARCH'>('KNOWLEDGE');

  const fetchDashboard = async () => {
    try {
      const res = await fetch('/api/memory/dashboard');
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setData(json.data);
        }
      }
    } catch (e) {
      console.error('Failed to fetch memory intelligence dashboard', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleRebuild = async () => {
    setRebuilding(true);
    try {
      await fetch('/api/memory/rebuild', { method: 'POST' });
      await fetchDashboard();
    } catch (e) {
      console.error('Failed to rebuild memory engine', e);
    } finally {
      setRebuilding(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setActiveTab('SEARCH');
    try {
      const res = await fetch(`/api/memory/search?q=${encodeURIComponent(searchQuery)}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setSearchResults(json.results || []);
        }
      }
    } catch (e) {
      console.error('Failed to search memory engine', e);
    } finally {
      setSearching(false);
    }
  };

  const handleKnowledgeAction = async (id: string, action: 'strengthen' | 'weaken' | 'archive' | 'deprecate') => {
    try {
      await fetch(`/api/memory/knowledge/${id}/${action}`, { method: 'POST' });
      fetchDashboard();
    } catch (e) {
      console.error(`Failed to ${action} knowledge object`, e);
    }
  };

  if (loading || !data) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 flex items-center justify-center text-slate-400">
        <RefreshCw className="w-6 h-6 animate-spin mr-3 text-cyan-400" />
        Loading Autonomous CEO Memory & Knowledge Intelligence Cockpit...
      </div>
    );
  }

  const { telemetry, summary, knowledgeObjects, patterns, experiences, decisions, publishingHistory, topQueries } = data;

  return (
    <div className="bg-slate-950 text-slate-100 rounded-xl border border-slate-800 p-6 space-y-8 font-sans">
      
      {/* HEADER & ACTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 text-xs font-semibold rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              ENTERPRISE KNOWLEDGE ENGINE
            </span>
            <span className="text-xs text-slate-400 font-mono">SPRINT C5.6</span>
          </div>
          <h2 className="text-2xl font-bold text-white mt-2 flex items-center gap-2">
            <Brain className="w-7 h-7 text-cyan-400" />
            Autonomous CEO Memory & Knowledge Intelligence
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Permanent organizational knowledge repository storing decisions, experiences, discovered patterns, & lessons learned.
          </p>
        </div>

        <button
          onClick={handleRebuild}
          disabled={rebuilding}
          className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-sm rounded-lg shadow-sm transition-all flex items-center gap-2 disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${rebuilding ? 'animate-spin' : ''}`} />
          {rebuilding ? 'Rebuilding Memory Index...' : 'Rebuild Knowledge Index'}
        </button>
      </div>

      {/* TOP MEMORY METRICS OVERVIEW */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-gradient-to-br from-cyan-950/80 to-slate-900 border border-cyan-500/30 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center text-xs text-cyan-300 font-medium">
              <span>MEMORY HEALTH SCORE</span>
              <Award className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-4xl font-extrabold text-white mt-3">{summary.overallMemoryHealthScore} <span className="text-base font-normal text-cyan-400">/ 100</span></div>
            <p className="text-xs text-slate-400 mt-1">Enterprise Permanent Knowledge Solvency</p>
          </div>
          <div className="mt-4 pt-3 border-t border-cyan-500/20 flex justify-between text-xs font-mono text-cyan-300">
            <span>ENTRIES: {telemetry.totalMemoryEntries}</span>
            <span>STATUS: {telemetry.engineStatus}</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>KNOWLEDGE OBJECTS</span>
            <BookOpen className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-3">{summary.totalKnowledgeObjects} Active</div>
          <p className="text-xs text-slate-400 mt-1">Structured & evolved organizational knowledge</p>
          <div className="text-xs text-indigo-400 mt-3 font-mono">100% Immutable Versioning</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>DISCOVERED PATTERNS</span>
            <Sparkles className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-3">{summary.totalPatternsDiscovered} Patterns</div>
          <p className="text-xs text-slate-400 mt-1">Automatically mined statistical relationships</p>
          <div className="text-xs text-emerald-400 mt-3 font-mono">Avg Confidence: 94.8%</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>DECISIONS & LESSONS</span>
            <History className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-3">{summary.totalDecisionsArchived + summary.totalExperiencesRecorded} Recorded</div>
          <p className="text-xs text-slate-400 mt-1">Historical decisions & problem outcomes</p>
          <div className="text-xs text-amber-400 mt-3 font-mono">Decision Accuracy: 96.0%</div>
        </div>

      </div>

      {/* SEMANTIC KNOWLEDGE SEARCH BAR */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h3 className="text-base font-semibold text-white mb-3 flex items-center gap-2">
          <Search className="w-5 h-5 text-cyan-400" />
          Semantic Knowledge Search Engine
        </h3>
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by keywords, CTR, title, thumbnail, RPM, niche, or lessons..."
              className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-sm rounded-lg transition-all"
          >
            {searching ? 'Searching...' : 'Search Memory'}
          </button>
        </form>
      </div>

      {/* SYNTHESIZED TOP CEO MEMORY QUERIES */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-semibold text-white flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-400" />
          Synthesized CEO Memory Intelligence Queries
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg space-y-2">
            <span className="text-slate-500 font-mono">BEST STRATEGY</span>
            <p className="font-semibold text-emerald-400 text-sm">{topQueries?.bestStrategy?.answer}</p>
            <p className="text-slate-400">{topQueries?.bestStrategy?.metric}</p>
          </div>

          <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg space-y-2">
            <span className="text-slate-500 font-mono">BEST THUMBNAIL PATTERN</span>
            <p className="font-semibold text-cyan-400 text-sm">{topQueries?.bestThumbnailPattern?.answer}</p>
            <p className="text-slate-400">{topQueries?.bestThumbnailPattern?.metric}</p>
          </div>

          <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg space-y-2">
            <span className="text-slate-500 font-mono">HIGHEST REVENUE NICHE</span>
            <p className="font-semibold text-indigo-400 text-sm">{topQueries?.highestRevenueNiche?.answer}</p>
            <p className="text-slate-400">{topQueries?.highestRevenueNiche?.metric}</p>
          </div>

          <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg space-y-2">
            <span className="text-slate-500 font-mono">BEST UPLOAD SCHEDULE</span>
            <p className="font-semibold text-amber-400 text-sm">{topQueries?.bestUploadSchedule?.answer}</p>
            <p className="text-slate-400">{topQueries?.bestUploadSchedule?.metric}</p>
          </div>

        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex border-b border-slate-800 gap-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab('KNOWLEDGE')}
          className={`pb-3 transition-all ${activeTab === 'KNOWLEDGE' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Knowledge Base ({knowledgeObjects?.length})
        </button>
        <button
          onClick={() => setActiveTab('PATTERNS')}
          className={`pb-3 transition-all ${activeTab === 'PATTERNS' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Discovered Patterns ({patterns?.length})
        </button>
        <button
          onClick={() => setActiveTab('EXPERIENCES')}
          className={`pb-3 transition-all ${activeTab === 'EXPERIENCES' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Experience Timeline ({experiences?.length})
        </button>
        <button
          onClick={() => setActiveTab('DECISIONS')}
          className={`pb-3 transition-all ${activeTab === 'DECISIONS' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Decision Memory ({decisions?.length})
        </button>
        {searchResults.length > 0 && (
          <button
            onClick={() => setActiveTab('SEARCH')}
            className={`pb-3 transition-all ${activeTab === 'SEARCH' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Search Results ({searchResults.length})
          </button>
        )}
      </div>

      {/* TAB CONTENT */}
      {activeTab === 'KNOWLEDGE' && (
        <div className="space-y-4">
          <h3 className="text-base font-semibold text-white">Evolved Knowledge Base Objects</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {knowledgeObjects?.map((k: any) => (
              <div key={k.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    {k.category}
                  </span>
                  <span className="text-xs font-mono text-slate-400">v{k.version} | {k.status}</span>
                </div>
                <h4 className="font-semibold text-white text-sm">{k.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{k.description}</p>
                <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono bg-slate-950 p-2 rounded border border-slate-800">
                  <div>
                    <span className="text-slate-500 text-[10px]">Confidence</span>
                    <p className="font-bold text-cyan-400 mt-0.5">{k.confidenceScore}%</p>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px]">Reliability</span>
                    <p className="font-bold text-emerald-400 mt-0.5">{k.reliabilityScore}%</p>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px]">Memory Score</span>
                    <p className="font-bold text-indigo-400 mt-0.5">{k.overallMemoryScore}/100</p>
                  </div>
                </div>

                {/* EVOLUTION CONTROLS */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs">
                  <span className="text-slate-500 font-mono text-[11px]">Evidence: {k.evidenceCount} records</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleKnowledgeAction(k.id, 'strengthen')}
                      title="Strengthen Knowledge"
                      className="p-1.5 bg-slate-800 hover:bg-emerald-900/50 text-emerald-400 rounded transition-all"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleKnowledgeAction(k.id, 'weaken')}
                      title="Weaken Knowledge"
                      className="p-1.5 bg-slate-800 hover:bg-rose-900/50 text-rose-400 rounded transition-all"
                    >
                      <ThumbsDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleKnowledgeAction(k.id, 'archive')}
                      title="Archive Knowledge"
                      className="p-1.5 bg-slate-800 hover:bg-amber-900/50 text-amber-400 rounded transition-all"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'PATTERNS' && (
        <div className="space-y-4">
          <h3 className="text-base font-semibold text-white">Discovered Pattern Memory Records</h3>
          <div className="space-y-3">
            {patterns?.map((p: any) => (
              <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 font-mono font-bold rounded border border-emerald-500/20">
                    {p.patternType}
                  </span>
                  <span className="text-slate-400 font-mono">Score: {p.overallScore}/100 | Confidence: {p.confidencePct}%</span>
                </div>
                <div className="text-sm font-bold text-white mt-1">{p.triggerVariable}</div>
                <div className="text-xs font-semibold text-emerald-400">{p.outcomeVariable}</div>
                <p className="text-xs text-slate-400">{p.relationshipDescription}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'EXPERIENCES' && (
        <div className="space-y-4">
          <h3 className="text-base font-semibold text-white">Experience Memory & Lessons Learned</h3>
          <div className="space-y-4">
            {experiences?.map((e: any) => (
              <div key={e.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
                <div className="flex justify-between items-center text-xs text-slate-500 font-mono">
                  <span>EXP ID: {e.id}</span>
                  <span>{new Date(e.timestamp).toLocaleDateString()}</span>
                </div>
                <div className="text-sm font-semibold text-amber-400">Problem: {e.problem}</div>
                <p className="text-xs text-slate-300">Context: {e.context}</p>
                <div className="bg-slate-950 p-3 rounded border border-slate-800 space-y-1 text-xs">
                  <p className="text-emerald-400 font-medium">Outcome: {e.outcome}</p>
                  <p className="text-cyan-300 font-bold">Lesson Learned: {e.lessonLearned}</p>
                  <p className="text-slate-400">Recommendation: {e.recommendation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'DECISIONS' && (
        <div className="space-y-4">
          <h3 className="text-base font-semibold text-white">Decision History & Outcome Tracking</h3>
          <div className="space-y-3">
            {decisions?.map((d: any) => (
              <div key={d.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-white">{d.title}</span>
                  <span className={`px-2 py-0.5 rounded font-mono text-[10px] ${d.finalStatus === 'SUCCESSFUL' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                    {d.finalStatus}
                  </span>
                </div>
                <p className="text-xs text-slate-400">Reason: {d.reason}</p>
                <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950 p-2.5 rounded border border-slate-800 font-mono">
                  <div>
                    <span className="text-slate-500">Expected:</span>
                    <p className="text-slate-300">{d.expectedResult}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Actual:</span>
                    <p className="text-emerald-400 font-bold">{d.actualResult}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'SEARCH' && (
        <div className="space-y-4">
          <h3 className="text-base font-semibold text-white">Search Results for "{searchQuery}"</h3>
          <div className="space-y-3">
            {searchResults.map((r: any) => (
              <div key={r.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-mono text-cyan-400 font-bold">{r.type}</span>
                  <span className="text-slate-500">{r.score != null ? `Score: ${r.score}/100` : 'Score: —'}</span>
                </div>
                <h4 className="text-sm font-bold text-white">{r.title}</h4>
                <p className="text-xs text-slate-400">{r.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
