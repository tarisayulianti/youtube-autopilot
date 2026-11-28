import React from "react";
import { 
  TrendingUp, 
  Search, 
  Flame, 
  ArrowUpRight, 
  Sparkles, 
  Zap, 
  Award,
  BookOpen
} from "lucide-react";
import { TrendKeyword } from "../types";

interface TrendsTabProps {
  trends: TrendKeyword[];
  onTriggerAnalysis: () => void;
  isAnalyzing: boolean;
}

export default function TrendsTab({ trends, onTriggerAnalysis, isAnalyzing }: TrendsTabProps) {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Strategic Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10 relative overflow-hidden">
        <div className="absolute right-0 top-0 -mr-6 -mt-6 p-12 bg-cyan-500/10 rounded-full blur-2xl"></div>
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 bg-cyan-500/10 border border-white/10 text-cyan-405 text-cyan-400 rounded-xl">
            <Flame className="w-5.5 h-5.5 animate-bounce" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-cyan-400 font-semibold">Phase 4 Discovery Engine</span>
            <h2 className="text-xl font-bold text-white tracking-tight">Real-Time YouTube Trend Intelligence Center</h2>
          </div>
        </div>
        <button
          onClick={onTriggerAnalysis}
          disabled={isAnalyzing}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-slate-950 text-xs font-bold px-4.5 py-2.5 rounded-xl transition duration-200 shadow-md shadow-cyan-500/10 active:scale-98 cursor-pointer disabled:opacity-50"
        >
          <Sparkles className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
          <span>{isAnalyzing ? "SCRAPING ENGINE ACTIVE..." : "TRIGGER AI TREND SCRAPE"}</span>
        </button>
      </div>

      {/* Grid: Trend Scores & Google suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Columns: Rising Keywords Metrics (Phase 4 & Phase 11) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden p-6">
            <div className="flex justify-between items-center mb-6 pb-3 border-b border-white/10">
              <div>
                <h3 className="font-bold text-white text-sm">Emerging Keyword Momentum</h3>
                <p className="text-[11px] text-slate-400">Google Search patterns & YT autocomplete suggested volume scores.</p>
              </div>
              <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-400 font-mono text-[10px]">SCALED 0-100</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {trends.map((t, idx) => (
                <div key={idx} className="bg-white/5 p-4.5 rounded-xl border border-white/10 hover:border-cyan-400/20 transition group select-text">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[9.5px] uppercase font-mono tracking-wider font-semibold text-cyan-400 px-2 py-0.5 rounded bg-white/10 border border-white/10">
                      {t.category}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] text-slate-405 font-mono text-slate-400">{t.searchVolume}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 transition" />
                    </div>
                  </div>

                  <h4 className="font-bold text-white text-xs select-all">{t.keyword}</h4>

                  {/* Trend Score meter (Phase 4) */}
                  <div className="mt-4 flex items-center justify-between gap-4 font-mono">
                    <div className="grow bg-white/10 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${t.trendScore > 90 ? 'bg-gradient-to-r from-blue-500 to-cyan-453 bg-cyan-400' : 'bg-cyan-400'}`}
                        style={{ width: `${t.trendScore}%` }}
                      ></div>
                    </div>
                    <div className="shrink-0 flex items-center gap-1">
                      <span className="text-[11px] font-bold text-white font-mono">{t.trendScore}</span>
                      <span className="text-[9px] text-slate-400 uppercase tracking-widest font-sans font-semibold">Score</span>
                    </div>
                  </div>

                  {/* Suggested viral topics under keyword */}
                  {t.trendingVideos && t.trendingVideos.length > 0 && (
                    <div className="mt-3.5 pt-3 border-t border-white/10 space-y-1">
                      <span className="text-[9px] text-slate-450 text-slate-400 uppercase font-mono tracking-wider block">Suggested Angle:</span>
                      {t.trendingVideos.map((tv, tvIdx) => (
                        <p key={tvIdx} className="text-[11px] text-slate-350 truncate flex items-center gap-1 select-all">
                          <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full shrink-0"></span>
                          <span>{tv}</span>
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Google suggestion queries and strategic recommendations */}
        <div className="space-y-4">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl">
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-white/10">
              <Zap className="w-4.5 h-4.5 text-cyan-400" />
              <h3 className="font-bold text-white text-sm">Strategic Trend Opportunity</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Our automated analysis identifies that <strong className="text-cyan-400">Multi-Agent System configurations</strong> & <strong className="text-white">Live API streaming tools</strong> carry the record search accelerations.
            </p>

            <div className="bg-white/5 p-4 rounded-xl border border-white/10">
              <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider block mb-2">High-Potential Viral Concept:</span>
              <p className="text-xs font-bold text-slate-200 line-clamp-3 leading-snug">"I connected Gemini 3.5 Live API to active Discord channels for continuous content planning loops."</p>
              
              <div className="flex items-center justify-between text-[11px] text-slate-450 text-slate-400 font-mono mt-4 pt-3 border-t border-white/10">
                <span>Predicted CTR Target</span>
                <span className="font-bold text-emerald-400">9.4% +</span>
              </div>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl font-sans">
            <div className="flex items-center gap-2.5 mb-3">
              <BookOpen className="w-4 h-4 text-slate-400" />
              <h3 className="font-bold text-white text-xs uppercase tracking-wider font-mono">Trending FAQ's</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">Questions currently displaying major search surges on YouTube search suggestions:</p>
            
            <div className="space-y-2.5 text-xs text-slate-300 font-medium">
              <div className="p-2.5 bg-white/5 rounded-lg border border-white/10 select-all">"How to handle auth safely on full stack client server apps?"</div>
              <div className="p-2.5 bg-white/5 rounded-lg border border-white/10 select-all">"Is local Ollama execution too heavy for budget containers??"</div>
              <div className="p-2.5 bg-white/5 rounded-lg border border-white/10 select-all">"Which cloud database supports actual zero-scale tiers?"</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
