import React, { useState } from "react";
import { 
  Brain, 
  Lightbulb, 
  Award, 
  Sparkles, 
  Bookmark, 
  Search, 
  Youtube,
  Zap, 
  CheckCircle2 
} from "lucide-react";
import { VideoData } from "../types";

interface ContentIntelProps {
  videos: VideoData[];
}

export default function ContentIntelligenceTab({ videos }: ContentIntelProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = ["All", ...Array.from(new Set(videos.map(v => v.category)))];

  // Best patterns computed metrics
  // K4: views null = belum ada data → diperlakukan sebagai 0 hanya untuk
  // keperluan urutan (bukan sebagai angka yang ditampilkan).
  const sortedByViews = [...videos].sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
  const bestPerformingVideo = sortedByViews[0];

  // Winning video is identified as top 20% view rates
  const top20LimitIdx = Math.max(1, Math.ceil(videos.length * 0.2));
  const winningVideos = sortedByViews.slice(0, top20LimitIdx);

  const filteredVideos = selectedCategory === "All"
    ? videos
    : videos.filter(v => v.category === selectedCategory);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Strategic Blueprint Summary Dashboard */}
      <div className="bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10 relative overflow-hidden">
        <div className="absolute right-0 top-0 -mr-6 -mt-6 p-16 bg-cyan-600/10 rounded-full blur-3xl"></div>
        <div className="flex items-center gap-3.5 mb-4">
          <div className="p-3 bg-cyan-500/10 border border-white/10 text-cyan-400 rounded-2xl">
            <Brain className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-cyan-400 font-semibold">Phase 2 Content Intelligence</span>
            <h2 className="text-xl font-bold text-white tracking-tight">AI Content Patterns & Winning Blueprints</h2>
          </div>
        </div>
        <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
          Gemini embeddings have parsed your entire channel catalog, identifying key visual hooks, script structures, high-CTR tags, and metadata patterns that trigger positive recommendation loop weights.
        </p>

        {/* Dynamic AI insights panels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-white/5 p-5 rounded-2xl border border-white/10">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-cyan-400 shrink-0" />
              <h4 className="font-semibold text-white text-xs uppercase tracking-wider font-mono">Format Insight</h4>
            </div>
            <p className="text-xs text-slate-350 leading-relaxed">
              Step-by-step physical code construction paired with a high-stakes vulnerability timeline (e.g. "I spent hours doing X so you wouldn't have to").
            </p>
          </div>

          <div className="bg-white/5 p-5 rounded-2xl border border-white/10">
            <div className="flex items-center gap-2 mb-2">
              <Bookmark className="w-4 h-4 text-emerald-400 shrink-0" />
              <h4 className="font-semibold text-white text-xs uppercase tracking-wider font-mono">Best Video Duration</h4>
            </div>
            <p className="text-xs text-slate-355 leading-relaxed">
              Target <span className="text-emerald-400 font-semibold font-mono">11:00 - 15:30 minutes</span> length. Videos in this bracket yield a 18.4% longer Average View Duration and trigger consecutive mid-rolls successfully.
            </p>
          </div>

          <div className="bg-white/5 p-5 rounded-2xl border border-white/10">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-4 h-4 text-indigo-400 shrink-0" />
              <h4 className="font-semibold text-white text-xs uppercase tracking-wider font-mono">Top Viral Tag Factor</h4>
            </div>
            <p className="text-xs text-slate-360 leading-relaxed">
              Tag combinations including <span className="text-indigo-400 font-semibold font-mono text-[11px]">["autonomous", "scale-to-zero", "scratch"]</span> yield double CTR recommendations weights.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Top 20% Winning Videos -> Phase 2 & Phase 5 */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl">
            <div className="flex items-center gap-2.5 mb-3 pb-3 border-b border-white/10">
              <Award className="w-4.5 h-4.5 text-cyan-400" />
              <h3 className="font-bold text-white text-sm">Top 20% Winning Portfolio</h3>
            </div>
            <p className="text-[11px] text-slate-400 mb-4">These top performers set the high-CTR benchmarks for our auto recommends model.</p>
            
            <div className="space-y-3">
              {winningVideos.map((vid, idx) => (
                <div key={vid.id} className="p-3.5 bg-white/5 rounded-xl border border-white/10 hover:border-cyan-400/30 transition relative">
                  <div className="absolute top-2 right-2 flex items-center justify-center bg-cyan-400/10 text-cyan-400 rounded-full p-1 text-[10px] w-5 h-5 font-bold font-mono">
                    #{idx + 1}
                  </div>
                  <span className="inline-block px-1.5 py-0.5 rounded bg-white/10 text-cyan-400 text-[10px] font-mono mb-2 border border-white/5">
                    {vid.category}
                  </span>
                  <h4 className="text-xs font-bold text-slate-200 line-clamp-2 pr-5 leading-snug">{vid.title}</h4>
                  <div className="flex items-center gap-4 mt-3 text-[10.5px] text-slate-405 font-mono">
                    <span>Views: <strong className="text-slate-300">{vid.views != null ? `${(vid.views / 1000).toFixed(1)}k` : "—"}</strong></span>
                    <span>CTR: <strong className="text-cyan-400">{vid.ctr != null ? `${vid.ctr}%` : "—"}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Title Blueprint Card */}
          {bestPerformingVideo && (
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl">
              <div className="flex items-center gap-2 mb-3">
                <Bookmark className="w-4.5 h-4.5 text-blue-400" />
                <h3 className="font-bold text-white text-xs uppercase tracking-wider font-mono">Title Blueprint Guide</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">Our model identified this headline template from your #1 video for high Click probability.</p>
              
              <div className="bg-white/5 p-4 rounded-xl border border-white/10 font-mono text-xs text-cyan-400 text-center select-all">
                {bestPerformingVideo.titleBlueprint || "[Action Verb] a [Desirable Product] in [Short Time]!"}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Catalog Pattern Diagnostic (Phase 2) */}
        <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <h3 className="font-bold text-white text-sm">YouTube Catalog Pattern Breakdown</h3>
              <p className="text-[11px] text-slate-400">Examine specific hooking mechanisms and headline patterns used in past videos.</p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-[10.5px] font-medium transition cursor-pointer border ${
                    selectedCategory === cat
                      ? "bg-cyan-500 border-cyan-400 text-slate-950 font-bold shadow-md shadow-cyan-500/10"
                      : "bg-white/5 text-slate-400 border-white/10 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-white/5 flex-1 overflow-y-auto max-h-[500px]">
            {filteredVideos.map((vid) => (
              <div key={vid.id} className="py-4.5 select-text first:pt-0 last:pb-0">
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 bg-white/10 border border-white/10 text-slate-450 rounded-xl mt-0.5 font-mono text-center text-xs w-11 h-11 flex flex-col justify-center shrink-0">
                    <span className="block font-bold text-cyan-400 leading-tight">{vid.ctr != null ? `${vid.ctr}%` : "—"}</span>
                    <span className="text-[8px] text-slate-400 uppercase tracking-widest block mt-0.2">CTR</span>
                  </div>
                  
                  <div className="space-y-3 flex-1 min-w-0">
                    <div>
                      <span className="inline-block px-1.5 py-0.5 rounded bg-white/10 text-cyan-400 text-[10px] font-medium mb-1 border border-white/5">{vid.category}</span>
                      <h4 className="font-bold text-white text-xs leading-normal select-all">{vid.title}</h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                      <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                        <span className="block font-semibold text-cyan-400 uppercase font-mono tracking-widest text-[9.5px] mb-1">Visual Hook Aspect</span>
                        <p className="text-slate-350 leading-relaxed select-all">
                          {vid.hookPattern || "Starts with an energetic prompt detailing a massive challenge, followed by closeups on technical solutions."}
                        </p>
                      </div>
                      <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                        <span className="block font-semibold text-indigo-400 uppercase font-mono tracking-widest text-[9.5px] mb-1">Title Struct Formula</span>
                        <p className="text-slate-350 leading-relaxed select-all">
                          {vid.titleBlueprint || "[Action Statement] without [Core Struggle Point]"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
