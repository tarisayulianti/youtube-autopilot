import React, { useState } from "react";
import { 
  Lightbulb, 
  Sparkles, 
  HelpCircle, 
  MousePointerClick, 
  Video, 
  TrendingUp, 
  CheckCircle2, 
  Loader2,
  BookOpen,
  ArrowRight,
  FileText,
  Clapperboard,
  Anchor,
  Clock
} from "lucide-react";
import { AiRecommendation, ScriptItem } from "../types";

interface RecommendationsProps {
  recommendations: AiRecommendation[];
  onGenerateScript: (recId: string, title: string, category: string) => Promise<ScriptItem | null>;
  loadingScriptId: string | null;
}

export default function RecommendationsTab({ 
  recommendations, 
  onGenerateScript, 
  loadingScriptId 
}: RecommendationsProps) {
  const [selectedRecId, setSelectedRecId] = useState<string | null>(null);
  const [scriptData, setScriptData] = useState<ScriptItem | null>(null);
  const [loadingScript, setLoadingScript] = useState(false);

  const handleSelectRecommendation = async (rec: AiRecommendation) => {
    setSelectedRecId(rec.id);
    setScriptData(null);
    setLoadingScript(true);

    try {
      // Fetch or auto-generate script from server database
      const res = await onGenerateScript(rec.id, rec.title, rec.category);
      if (res) {
        setScriptData(res);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingScript(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Title */}
      <div className="bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10 flex items-center gap-3.5">
        <div className="p-2.5 bg-cyan-500/10 border border-white/10 text-cyan-400 rounded-xl">
          <Lightbulb className="w-5.5 h-5.5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">AI Content Recommendations & Script Hub</h2>
          <p className="text-xs text-slate-400">Discover top-tier video outlines formulated from audience demand metrics. Direct script generation with long & short outlines.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left list: Recommendations (Phase 5 & Phase 11) */}
        <div className="lg:col-span-15 lg:col-span-5 space-y-3 max-h-[650px] overflow-y-auto pr-1">
          <div className="p-1 px-3 bg-white/5 border border-white/10 rounded-xl flex justify-between items-center text-[10.5px] font-mono text-slate-400">
            <span>RECOMMENDED TEMPLATES:</span>
            <span className="font-bold text-cyan-400">{recommendations.length}</span>
          </div>

          {recommendations.map((rec) => {
            const isSelected = selectedRecId === rec.id;
            return (
              <div 
                key={rec.id}
                onClick={() => handleSelectRecommendation(rec)}
                className={`p-4 rounded-xl border transition cursor-pointer select-none text-left relative ${
                  isSelected 
                    ? "bg-white/10 backdrop-blur-xl border-cyan-400 shadow-lg shadow-cyan-500/10 translate-x-1" 
                    : "bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10"
                }`}
              >
                <div className="flex justify-between items-center mb-2.5">
                  <span className="px-1.5 py-0.5 rounded bg-white/10 border border-white/5 text-slate-300 text-[9.5px] font-mono">
                    {rec.category}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">Rec-Score:</span>
                    <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-500/10 px-1.5 py-0.2 rounded border border-white/5">{rec.score ?? "—"}</span>
                  </div>
                </div>

                <h4 className="text-xs font-bold text-white leading-normal pr-4 select-all">{rec.title}</h4>
                
                {/* Score forecast labels */}
                <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono mt-3.5 pt-2 border-t border-white/10 text-slate-400">
                  <div className="text-center bg-white/5 p-1 rounded border border-white/5">
                    <span className="text-slate-500 block text-[8px] uppercase">Pred-CTR</span>
                    <strong className="text-cyan-400">{rec.predictedCtr != null ? `${rec.predictedCtr}%` : "—"}</strong>
                  </div>
                  <div className="text-center bg-white/5 p-1 rounded border border-white/5">
                    <span className="text-slate-500 block text-[8px] uppercase">Est-Views</span>
                    <strong className="text-slate-200">{rec.predictedViews == null ? "—" : (rec.predictedViews >= 1000 ? (rec.predictedViews / 1000).toFixed(0) + "k" : rec.predictedViews)}</strong>
                  </div>
                  <div className="text-center bg-white/5 p-1 rounded border border-white/5">
                    <span className="text-slate-500 block text-[8px] uppercase">Engagement</span>
                    <strong className="text-emerald-400">{rec.predictedEngagement ?? "—"}</strong>
                  </div>
                </div>

                {isSelected && (
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 bg-cyan-500/10 p-1 rounded-full text-cyan-400 border border-white/5">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right pane: Script generator output (Phases 6 & 7) */}
        <div className="lg:col-span-7 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden min-h-[480px] flex flex-col">
          {selectedRecId ? (
            <div className="flex-1 flex flex-col p-5 select-text">
              {/* Header Title Information */}
              <div className="pb-4 border-b border-white/10 flex items-start justify-between gap-4">
                <div>
                  <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 border border-white/10 rounded text-[9px] font-mono tracking-widest uppercase">
                    Continuous Scripting Engine
                  </span>
                  <h3 className="font-bold text-white text-sm mt-1.5 leading-snug select-all">
                    {recommendations.find(r => r.id === selectedRecId)?.title}
                  </h3>
                  <div className="flex items-center gap-3 text-[10.5px] text-slate-500 mt-1 font-mono">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-slate-400" /> Target Duration: {recommendations.find(r => r.id === selectedRecId)?.targetDuration}</span>
                    <span>Reasoning: <span className="text-slate-400 select-all">{recommendations.find(r => r.id === selectedRecId)?.reason}</span></span>
                  </div>
                </div>
              </div>

              {loadingScript ? (
                <div className="flex-1 flex flex-col items-center justify-center py-20 text-slate-400 font-mono text-xs gap-3">
                  <Loader2 className="w-7 h-7 text-cyan-400 animate-spin" />
                  <span>Drafting creative hook & script sections with Gemini...</span>
                </div>
              ) : scriptData ? (
                <div className="space-y-6 mt-4.5 overflow-y-auto max-h-[500px] pr-1">
                  {/* Split Tabs Layout: Long Form Script & Shorts Clip planner */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Long Form Panel (Phase 6) */}
                    <div className="bg-white/5 p-4.5 border border-white/10 rounded-xl space-y-4">
                      <div className="flex items-center gap-2 pb-2.5 border-b border-white/10 text-slate-350 text-slate-300">
                        <FileText className="w-4 h-4 text-cyan-403 text-cyan-400 animate-pulse" />
                        <h4 className="font-bold text-[11px] uppercase tracking-wider font-mono">1. Long Form Teleprompter Script</h4>
                      </div>

                      <div className="space-y-3.5 text-xs text-slate-300">
                        <div className="space-y-1">
                          <span className="text-[10px] text-cyan-400 font-mono block uppercase">Opening Hook (0:00 - 0:15)</span>
                          <p className="p-2.5 bg-white/5 rounded-lg italic border border-white/10 leading-relaxed select-all">
                            "{scriptData.longForm.hook}"
                          </p>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] text-cyan-400 font-mono block uppercase">Introduction Layout (0:15 - 1:00)</span>
                          <p className="p-2.5 bg-white/5 rounded-lg text-slate-350 leading-relaxed select-all">
                            "{scriptData.longForm.intro}"
                          </p>
                        </div>

                        {/* Script Main Content Segments */}
                        {scriptData.longForm.mainContent.map((sec, idx) => (
                          <div key={idx} className="space-y-2.5 pt-3 border-t border-white/10">
                            <span className="text-[10px] text-indigo-400 font-mono block uppercase">{sec.sectionTitle}</span>
                            
                            <div className="bg-white/5 p-2.5 rounded-lg border border-white/10 space-y-2">
                              <p className="leading-relaxed select-all">"{sec.content}"</p>
                              
                              <div className="bg-white/10 p-2 rounded-md text-[10px] text-slate-400 italic select-all">
                                <strong className="text-slate-300 font-sans block uppercase text-[9px] tracking-wider not-italic mb-1">Interactive Video Visuals:</strong>
                                "{sec.visual}"
                              </div>
                            </div>
                          </div>
                        ))}

                        <div className="space-y-1 pt-3 border-t border-white/10">
                          <span className="text-[10px] text-cyan-400 font-mono block uppercase">Outro / Call to Action</span>
                          <p className="p-2.5 bg-white/5 rounded-lg text-slate-350 leading-relaxed select-all">
                            "{scriptData.longForm.cta}"
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Short Form Clip Planner & Clip Finder timestamps (Phases 6 & 7) */}
                    <div className="space-y-4">
                      {/* Shorts Loop section */}
                      <div className="bg-white/5 p-4.5 border border-white/10 rounded-xl space-y-4">
                        <div className="flex items-center gap-2 pb-2.5 border-b border-white/10 text-slate-300">
                          <Clapperboard className="w-4 h-4 text-cyan-400" />
                          <h4 className="font-bold text-[11px] uppercase tracking-wider font-mono">2. Short-Form 30s Loop Plan</h4>
                        </div>

                        <div className="space-y-3 text-xs text-slate-300">
                          <div className="space-y-1">
                            <span className="text-[10px] text-cyan-400 font-mono block uppercase">Rapid Hook (0:00 - 0:03)</span>
                            <p className="p-2 bg-white/5 rounded-lg italic border border-white/10 leading-relaxed select-all">
                              "{scriptData.shorts.hook}"
                            </p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] text-cyan-400 font-mono block uppercase">High-Value Core Point</span>
                            <p className="p-2 bg-white/5 rounded-lg text-slate-350 leading-relaxed select-all">
                              "{scriptData.shorts.mainPoint}"
                            </p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] text-cyan-400 font-mono block uppercase">Shorts Transition Outro</span>
                            <p className="p-2 bg-white/5 rounded-lg text-slate-350 leading-relaxed select-all">
                              "{scriptData.shorts.cta}"
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Phase 7 Shorts Clip Finder timestamp highlights */}
                      <div className="bg-white/5 p-4.5 border border-white/10 rounded-xl space-y-3.5">
                        <div className="flex items-center gap-2 pb-2 border-b border-white/10 text-slate-300">
                          <Anchor className="w-4 h-4 text-indigo-400" />
                          <h4 className="font-bold text-[11px] uppercase tracking-wider font-mono">3. Shorts Video Timestamps clips</h4>
                        </div>
                        <p className="text-[11px] text-slate-400">Predicted timestamp points of interest suitable for micro-clip hooks:</p>

                        <div className="space-y-2 text-[11px] text-slate-400">
                          <div className="p-2.5 bg-white/5 rounded-lg border border-white/10">
                            <div className="flex justify-between items-center mb-1">
                              <span className="font-bold font-mono text-cyan-400">00:01:05 - 00:01:45</span>
                              <span className="text-[9px] text-slate-500 font-mono uppercase">Vulnerability Hook</span>
                            </div>
                            <p className="text-[10.5px] italic leading-normal select-all">"Exposes cloud hosting invoice figures showing zero development costs, ideal for driving retention."</p>
                          </div>

                          <div className="p-2.5 bg-white/5 rounded-lg border border-white/10">
                            <div className="flex justify-between items-center mb-1">
                              <span className="font-bold font-mono text-cyan-400">00:05:12 - 00:05:50</span>
                              <span className="text-[9px] text-slate-500 font-mono uppercase">Coding Segment</span>
                            </div>
                            <p className="text-[10.5px] italic leading-normal select-all">"A rapid walkthrough of raw endpoints routing logic, providing instant visual code gratification."</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center py-20 text-slate-500 text-xs">
                  <FileText className="w-8 h-8 text-slate-600 mb-2" />
                  <span>Script data failed to load. Click AI generate scripts.</span>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center select-none text-slate-500">
              <Sparkles className="w-8 h-8 text-cyan-553 text-cyan-400 mb-3 animate-pulse" />
              <p className="font-bold text-slate-400 text-sm">Autonomous Teleprompter Suite</p>
              <p className="text-[11px] text-slate-500 max-w-sm mt-1 leading-relaxed">
                Click any recommendation card on the left pane to analyze structural script segments, high-stakes short loops, and timestamp suggestions using Gemini.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
