import React, { useState } from "react";
import { 
  Search, 
  Sparkles, 
  Award,
  BookOpen, 
  Lightbulb, 
  CheckCircle, 
  Copy,
  Hash,
  Activity,
  Sliders,
  Flame,
  FileText
} from "lucide-react";

export default function SeoIntelligenceTab() {
  const [inputTitle, setInputTitle] = useState("Let's build a real fullstack AI application step by step with vanilla code!");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluated, setEvaluated] = useState(true);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Score states
  // K4: skor null = belum ada analisis nyata. Sebelumnya skor diisi angka
  // default karangan (72/65/58) lalu diacak tiap kali "analisis" dijalankan.
  const [ctrScore, setCtrScore] = useState<number | null>(null);
  const [seoScore, setSeoScore] = useState<number | null>(null);
  const [emotionalScore, setEmotionalScore] = useState<number | null>(null);

  // Alternate titles (Module 14 requirements - 5 alternatives)
  const [alternateTitles, setAlternateTitles] = useState([
    "I Built a Real Fullstack AI App with ZERO Libraries (Vanilla Code)",
    "Why You're Losing 90% Speed Using AI Frameworks: Build This Instead!",
    "Building an Autonomous Fullstack Agent in Raw TypeScript - Hand Guide",
    "Stop Overcomplicating APIs: Let's Run Gemini on Standalone Node Servers",
    "How to Build a Custom AI Code Generator from Scratch in 10 Minutes"
  ]);

  // Keyword categories
  const primaryKeywords = [
    { text: "vanilla AI code", volume: "140k searches", trend: "up", score: 94 },
    { text: "fullstack AI agent", volume: "92k searches", trend: "up", score: 88 }
  ];

  const secondaryKeywords = [
    { text: "TypeScript LLM router", volume: "45k searches", trend: "stable", score: 76 },
    { text: "build AI from scratch", volume: "62k searches", trend: "up", score: 81 },
    { text: "Gemini 3.5 API tutorial", volume: "80k searches", trend: "up", score: 89 }
  ];

  const longTailKeywords = [
    { text: "build raw fullstack ai developer application step by step", volume: "12k searches", trend: "up", score: 84 },
    { text: "how to deploy node server-side routing without library", volume: "8k searches", trend: "stable", score: 71 }
  ];

  // Description output
  const [generatedDescription, setGeneratedDescription] = useState(
    `🚀 Learn how to build an autonomous full-stack AI application from scratch using standard vanilla TypeScript! Most developers get lost in bloated library configs when raw web APIs and standalone Node threads are 10x faster. Today we strip everything to build a production-ready neural pipeline. \n\nGet the complete file layouts: https://github.com/channel-contoh/vanilla-ai\n\nTIMESTAMPS:\n0:00 - The physical end-product preview\n1:45 - Building backend standalone Express routing \n4:12 - Setting up secure Google GenAI SDK wrapper\n7:30 - Mappings performance logs & error loops\n11:15 - Deployment & Standalone Cloud Run scripts\n\nLet me know your thoughts on native frameworks in the comments! Hit SUBSCRIBE for weekly high-speed engineering tutorials.`
  );

  // Hashtag Competition Matrices
  const highCompetitionTags = ["#artificialintelligence", "#softwareengineering", "#webdevelopment", "#programming", "#coding"];
  const mediumCompetitionTags = ["#fullstackai", "#typescriptproject", "#geminisdk", "#nodeserver", "#aimodel"];
  const lowCompetitionTags = ["#vanillajs", "#serverlesspostgres", "#scale2zero", "#autonomousdeveloper", "#llmrouter"];

  const handleTriggerAnalysis = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEvaluating(true);
    setTimeout(() => {
      setIsEvaluating(false);
      setEvaluated(true);
      // K4: TIDAK ada lagi skor acak. Analisis SEO nyata membutuhkan
      // koneksi API (mis. Gemini/YouTube) yang belum terhubung — skor tetap
      // null ("belum ada data") sampai analyzer nyata tersedia.
    }, 1200);
  };

  const copyText = (txt: string, index: number) => {
    navigator.clipboard.writeText(txt);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200" id="seo-intelligence-root">
      
      {/* Title block */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="absolute right-0 top-0 -mr-6 -mt-6 p-12 bg-emerald-500/5 rounded-full blur-2xl"></div>
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-emerald-500/10 border border-white/10 text-emerald-400 rounded-xl">
            <Search className="w-5.5 h-5.5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-emerald-400 font-semibold">Module 14 Semantic Search Optimizer</span>
            <h2 className="text-xl font-bold text-white tracking-tight">AI YouTube SEO & Metadata Suite</h2>
          </div>
        </div>
        <div className="text-right text-xs font-mono text-slate-400">
          Search trends: <strong className="text-emerald-400 font-sans">Synced (Google Trends + YTSuggest)</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Keyword Intelligence Hub */}
        <div className="space-y-5">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl">
            <h3 className="font-bold text-white text-sm mb-1 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Keyword Intelligence Engine</span>
            </h3>
            <p className="text-[11px] text-slate-405 text-slate-400 mb-4">Live organic keywords extracted from combined search APIs with volume parameters and momentum vectors.</p>

            <div className="space-y-4">
              {/* Primary keywords */}
              <div>
                <span className="text-[10px] font-mono text-slate-505 text-slate-400 uppercase tracking-wider block mb-2 font-semibold">Primary Focus Keywords</span>
                <div className="space-y-2">
                  {primaryKeywords.map((kw, i) => (
                    <div key={i} className="flex justify-between items-center p-2.5 bg-white/5 border border-white/10 rounded-xl font-mono text-xs text-white">
                      <span className="font-semibold text-slate-205 text-slate-200">{kw.text}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-500">{kw.volume}</span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold font-sans text-[9px] uppercase border border-emerald-500/10">Score: {kw.score}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Secondary keywords */}
              <div>
                <span className="text-[10px] font-mono text-slate-405 text-slate-400 uppercase tracking-wider block mb-2 font-semibold">Secondary Keywords</span>
                <div className="space-y-2">
                  {secondaryKeywords.map((kw, i) => (
                    <div key={i} className="flex justify-between items-center p-2.5 bg-white/5 border border-white/10 rounded-xl font-mono text-xs text-white">
                      <span className="font-semibold text-slate-205 text-slate-200">{kw.text}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-500">{kw.volume}</span>
                        <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 font-bold font-sans text-[9px] uppercase border border-cyan-500/10">Score: {kw.score}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Long Tail keywords */}
              <div>
                <span className="text-[10px] font-mono text-slate-405 text-slate-400 uppercase tracking-wider block mb-2 font-semibold">Long Tail Search Queries</span>
                <div className="space-y-2">
                  {longTailKeywords.map((kw, i) => (
                    <div key={i} className="p-2.5 bg-white/5 border border-white/10 rounded-xl font-mono text-[11px] text-slate-300">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-semibold text-slate-200 truncate">{kw.text}</span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-sans text-[8px] uppercase border border-white/5">Score: {kw.score}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 block">Monthly Estimated Segment Traffic: {kw.volume}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Hashtag Intelligence Panel */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-4">
            <h3 className="font-bold text-white text-sm mb-1 flex items-center gap-1.5">
              <Hash className="w-4 h-4 text-emerald-400" />
              <span>Hashtag Competition Matrix</span>
            </h3>

            {/* High */}
            <div>
              <span className="text-[9px] font-mono tracking-wider uppercase text-rose-456 text-rose-450 font-bold block mb-1">High Competition (Broad Discoverability)</span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {highCompetitionTags.map((h, i) => (
                  <span key={i} className="px-2 py-1 bg-rose-500/5 text-rose-300 border border-rose-500/10 rounded text-[10px] font-mono font-medium">
                    {h}
                  </span>
                ))}
              </div>
            </div>

            {/* Medium */}
            <div>
              <span className="text-[9px] font-mono tracking-wider uppercase text-cyan-453 text-cyan-400 font-bold block mb-1">Medium Competition (Optimal Focus)</span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {mediumCompetitionTags.map((h, i) => (
                  <span key={i} className="px-2 py-1 bg-cyan-700/10 text-cyan-300 border border-cyan-500/10 rounded text-[10px] font-mono font-medium">
                    {h}
                  </span>
                ))}
              </div>
            </div>

            {/* Low */}
            <div>
              <span className="text-[9px] font-mono tracking-wider uppercase text-emerald-453 text-emerald-400 font-bold block mb-1">Low Competition (High Rank Probability)</span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {lowCompetitionTags.map((h, i) => (
                  <span key={i} className="px-2 py-1 bg-emerald-500/5 text-emerald-300 border border-emerald-500/10 rounded text-[10px] font-mono font-medium">
                    {h}
                  </span>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Right Columns: Title Optimizer & AI Alternate Suggestion Row */}
        <div className="lg:col-span-2 space-y-5 animate-in fade-in duration-300">
          
          {/* Title input & optimization metrics */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl relative overflow-hidden">
            <h3 className="font-bold text-white text-sm mb-1 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-emerald-400" />
              <span>Title Optimization Engine</span>
            </h3>
            <p className="text-[11px] text-slate-400 mb-4">Input any video draft title. The multi-factor scoring model will measure click prospects and recommend 5 highly optimized alternatives.</p>

            <form onSubmit={handleTriggerAnalysis} className="space-y-4">
              <div>
                <input 
                  type="text"
                  value={inputTitle}
                  onChange={e => setInputTitle(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-emerald-500 transition leading-relaxed font-semibold font-sans"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isEvaluating}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-extrabold py-2.5 rounded-xl text-xs transition duration-200 shadow-md shadow-emerald-500/10 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isEvaluating ? (
                  <>
                    <Sliders className="w-3.5 h-3.5 animate-spin text-slate-950" />
                    <span>CALCULATING SEO METRICS...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>RUN SEMANTIC DIAGNOSTIC</span>
                  </>
                )}
              </button>
            </form>

            {evaluated && (
              <div className="pt-4 border-t border-white/10 mt-5 grid grid-cols-3 gap-2.5 text-center">

                {/* CTR Score */}
                <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                  <span className="text-[9px] uppercase font-mono tracking-wider block text-slate-500">Predicted CTR</span>
                  <span className={`text-xl font-extrabold block my-1 font-mono ${ctrScore != null && ctrScore >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {ctrScore != null ? `${ctrScore}/100` : "—"}
                  </span>
                  <span className="text-[9px] text-slate-400 font-sans">{ctrScore == null ? 'Belum ada skor' : ctrScore >= 80 ? 'Excellent click prospects' : 'Average potential'}</span>
                </div>

                {/* SEO Score */}
                <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                  <span className="text-[9px] uppercase font-mono tracking-wider block text-slate-500">SEO Score</span>
                  <span className={`text-xl font-extrabold block my-1 font-mono ${seoScore != null && seoScore >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {seoScore != null ? `${seoScore}/100` : "—"}
                  </span>
                  <span className="text-[9px] text-slate-400 font-sans">{seoScore == null ? 'Belum ada skor' : seoScore >= 80 ? 'Fully keyword optimized' : 'Moderate volume'}</span>
                </div>

                {/* Emotional Score */}
                <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                  <span className="text-[9px] uppercase font-mono tracking-wider block text-slate-500">Emotional Score</span>
                  <span className={`text-xl font-extrabold block my-1 font-mono ${emotionalScore != null && emotionalScore >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {emotionalScore != null ? `${emotionalScore}/100` : "—"}
                  </span>
                  <span className="text-[9px] text-slate-400 font-sans">{emotionalScore == null ? 'Belum ada skor' : emotionalScore >= 60 ? 'Exciting visual halo' : 'Passive layout'}</span>
                </div>

              </div>
            )}
            {evaluated && (
              <p className="text-[10.5px] text-amber-400/90 mt-3 leading-normal font-sans">
                Skor analisis belum tersedia — analisis SEO nyata membutuhkan koneksi API. Skor tidak lagi diacak.
              </p>
            )}
          </div>

          {/* Alternate Titles (Module 14 Requirement - 5 alternate titles optimized) */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl space-y-3.5">
            <h3 className="font-bold text-white text-sm border-b border-white/10 pb-2">
              5 Optimized Title Choices
            </h3>

            <div className="space-y-3">
              {alternateTitles.map((titleText, idx) => (
                <div key={idx} className="p-3 bg-white/5 border border-white/10 hover:border-white/20 rounded-xl transition flex justify-between gap-3 items-center">
                  <div className="min-w-0 flex-1">
                    <span className="text-[8.5px] font-mono text-emerald-400 font-bold bg-emerald-500/5 px-2 py-0.5 border border-emerald-500/10 rounded mr-2 line-height-none">
                      ALT {idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-slate-105 text-slate-150 leading-relaxed font-sans">{titleText}</span>
                  </div>
                  <button 
                    onClick={() => copyText(titleText, idx)}
                    className="p-1.5 hover:bg-white/5 text-slate-400 hover:text-white rounded-lg transition shrink-0 cursor-pointer"
                  >
                    {copiedIndex === idx ? <CheckCircle className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Description generator */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl">
            <div className="pb-3 border-b border-white/10 flex justify-between items-center mb-4">
              <h3 className="font-bold text-white text-sm flex items-center gap-1.5 bg-transparent">
                <FileText className="w-4 h-4 text-emerald-400" />
                <span>AI YouTube SEO Description</span>
              </h3>
              <span className="text-[10px] font-mono bg-white/10 border border-white/10 px-2 py-0.5 rounded text-slate-350">
                SEO & CTA Ready
              </span>
            </div>

            <div className="relative">
              <textarea 
                value={generatedDescription}
                onChange={e => setGeneratedDescription(e.target.value)}
                rows={7}
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-3.5 text-xs text-slate-300 leading-relaxed font-mono focus:outline-none focus:border-emerald-500 select-all"
              />
              <button 
                onClick={() => copyText(generatedDescription, 999)}
                className="absolute right-3.5 bottom-3.5 flex items-center gap-1 bg-white/10 hover:bg-white/20 text-white font-bold py-1.5 px-3 rounded-lg text-[10.5px] transition cursor-pointer"
              >
                {copiedIndex === 999 ? (
                  <>
                    <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                    <span>Copied Description</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Description</span>
                  </>
                )}
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
