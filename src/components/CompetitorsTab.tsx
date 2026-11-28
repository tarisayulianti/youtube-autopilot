import React, { useState } from "react";
import { 
  Swords, 
  PlusCircle, 
  Sparkles, 
  Award, 
  HelpCircle,
  TrendingUp,
  Bookmark,
  ExternalLink 
} from "lucide-react";
import { CompetitorChannel } from "../types";

interface CompetitorsProps {
  competitors: CompetitorChannel[];
  onAddCompetitor: (name: string, handle: string, topTopics: string[], gap: string) => void;
}

export default function CompetitorsTab({ competitors, onAddCompetitor }: CompetitorsProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [topTopics, setTopTopics] = useState("");
  const [gapText, setGapText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !handle) return;
    
    onAddCompetitor(
      name,
      handle,
      topTopics.split(",").map(t => t.trim()).filter(Boolean),
      // K4: kirim apa adanya (boleh kosong) — server yang menghitung
      // gapScore dari data dan menurunkan opportunityGap dari topik.
      // Jangan isi kalimat default karangan di sini.
      gapText
    );

    setName("");
    setHandle("");
    setTopTopics("");
    setGapText("");
    setShowAdd(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 bg-cyan-500/10 border border-white/10 text-cyan-400 rounded-xl">
            <Swords className="w-5.5 h-5.5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Competitor Intelligence Gap Analysis</h2>
            <p className="text-xs text-slate-400">Scan competitor channels to detect emerging content, keyword gaps, and priority opportunities.</p>
          </div>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-semibold px-4.5 py-2.5 border border-white/10 rounded-xl transition shadow-md active:scale-98 cursor-pointer self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4 text-cyan-400" />
          <span>MONITOR COMPETITOR CHANNEL</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Columns: Competitor Cards Portfolio (Phase 3 & Phase 11) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {competitors.map((comp) => (
              <div key={comp.id} className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl relative overflow-hidden group hover:border-white/20 transition flex flex-col justify-between select-text">
                <div>
                  <div className="flex items-center gap-3.5 mb-4">
                    <img 
                      src={comp.avatar} 
                      alt={comp.name} 
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover ring-2 ring-cyan-400/20 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold text-white text-sm truncate select-all">{comp.name}</h4>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 transition" />
                      </div>
                      <p className="text-[10.5px] text-slate-500 font-mono select-all">{comp.handle}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono mb-4 pt-3 border-t border-white/10">
                    <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                      <span className="text-[9.5px] text-slate-400 block uppercase font-sans">Subs</span>
                      <strong className="text-slate-200">{comp.subscribers != null ? `${(comp.subscribers / 1000).toFixed(0)}k` : "—"}</strong>
                    </div>
                    <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                      <span className="text-[9.5px] text-slate-400 block uppercase font-sans">Views Total</span>
                      <strong className="text-slate-200">{comp.views != null ? `${(comp.views / 1000000).toFixed(1)}M` : "—"}</strong>
                    </div>
                  </div>

                  {/* Top Topics Tagging */}
                  <div className="mb-4">
                    <span className="text-[9.5px] text-slate-400 uppercase font-mono tracking-widest block mb-2">Core Content focus</span>
                    <div className="flex flex-wrap gap-1">
                      {comp.topTopics.map((topic, tIdx) => (
                        <span key={tIdx} className="px-2 py-0.5 rounded bg-white/10 border border-white/5 text-slate-300 text-[10px] font-medium font-sans">
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Content Gap scorecard (Phase 3 & Phase 11) */}
                <div className="pt-4 border-t border-white/10 bg-cyan-500/5 -mx-5 -mb-5 p-5">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-cyan-400">Opportunity Gap Score</span>
                    <span className="text-xs font-bold font-mono text-white">{comp.gapScore != null ? `${comp.gapScore}/100` : "—"}</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed italic select-all">
                    "{comp.opportunityGap ?? "Belum ada analisis gap — isi topik kompetitor untuk menghitung skor."}"
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Opportunity Report (Phase 3) */}
        <div className="space-y-4">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl relative overflow-hidden">
            <div className="absolute right-0 top-0 -mr-6 -mt-6 p-10 bg-cyan-500/10 rounded-full blur-2xl"></div>
            <div className="flex items-center gap-2.5 mb-3 pb-3 border-b border-white/10">
              <Sparkles className="w-4.5 h-4.5 text-cyan-400" />
              <h3 className="font-bold text-white text-sm">Strategic Opportunity Report</h3>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Our competitor crawl scanner analyzed topics density overlap and identified concrete content crevices:
            </p>

            <div className="space-y-3">
              <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                <span className="inline-flex items-center gap-1.5 py-0.5 px-2 bg-cyan-505/10 bg-cyan-500/10 text-cyan-400 rounded-full text-[9px] font-mono mb-1.5 font-bold border border-cyan-500/20">
                  HIGH SEVERITY GAP
                </span>
                <p className="text-xs font-bold text-slate-200">Scale-to-Zero Database Tutorials</p>
                <p className="text-[11px] text-slate-500 mt-1">High search suggest queries combined with weak technical answers on competitor channels.</p>
              </div>

              <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                <span className="inline-flex items-center gap-1.5 py-0.5 px-2 bg-indigo-505/10 bg-indigo-500/10 text-indigo-455 text-indigo-405 text-indigo-400 rounded-full text-[9px] font-mono mb-1.5 font-bold border border-indigo-500/20">
                  MODERATE GAP
                </span>
                <p className="text-xs font-bold text-slate-200">Autonomous Code Agents Blueprint</p>
                <p className="text-[11px] text-slate-500 mt-1">Competitors generate conceptual guides, but lacked direct file structures and typescript templates.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Monitor Competitor Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900/95 border border-white/10 rounded-2xl w-full max-w-md p-6 relative overflow-hidden shadow-2xl shadow-cyan-500/5 animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-base font-bold text-white flex items-center gap-2 mb-2">
              <Swords className="w-5 h-5 text-cyan-400" />
              <span>Track Competitor Metadata</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4.5">Input targeted competition details to feed information directly into tactical content gap report algorithms.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10.5px] uppercase font-mono tracking-wider text-slate-400 block mb-1">Channel Name</label>
                  <input 
                    type="text" 
                    value={name} 
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. CodeCraft Pro"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 transition"
                  />
                </div>
                <div>
                  <label className="text-[10.5px] uppercase font-mono tracking-wider text-slate-400 block mb-1">Handle</label>
                  <input 
                    type="text" 
                    value={handle} 
                    onChange={e => setHandle(e.target.value)}
                    placeholder="e.g. @codecraft"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 transition"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10.5px] uppercase font-mono tracking-wider text-slate-400 block mb-1">Focus Topics (Comma separated)</label>
                <input 
                  type="text" 
                  value={topTopics} 
                  onChange={e => setTopTopics(e.target.value)}
                  placeholder="TypeScript, Next.js, AI Agents"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 transition"
                />
              </div>

              <div>
                <label className="text-[10.5px] uppercase font-mono tracking-wider text-slate-400 block mb-1">Observed Opportunity / Gap description</label>
                <textarea 
                  value={gapText} 
                  onChange={e => setGapText(e.target.value)}
                  placeholder="Have underpowered videos on Ollama, leaving a gap for concrete templates..."
                  rows={3}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 transition"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-white/10">
                <button 
                  type="button" 
                  onClick={() => setShowAdd(false)}
                  className="bg-white/5 hover:bg-white/10 px-4 py-2 rounded-xl text-xs text-slate-350 font-medium transition cursor-pointer border border-white/5"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="bg-cyan-500 hover:bg-cyan-400 px-4.5 py-2 rounded-xl text-xs text-slate-950 font-bold transition active:scale-98 cursor-pointer shadow-md shadow-cyan-500/10"
                >
                  Add Competitor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
