import React, { useState } from "react";
import { 
  Target, 
  Sparkles, 
  HelpCircle, 
  MousePointerClick, 
  TrendingUp, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  Cpu, 
  Play,
  ArrowRight,
  BookOpen,
  Info
} from "lucide-react";
import { PredictionResult } from "../types";

interface PredictionCenterProps {
  predictions: PredictionResult[];
  onPredict: (title: string, category: string, duration: number) => Promise<any>;
  onSimulateReality: (predId: string) => void;
  isPredicting: boolean;
  onRetrain: () => void;
}

export default function PredictionCenterTab({
  predictions,
  onPredict,
  onSimulateReality,
  isPredicting,
  onRetrain
}: PredictionCenterProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Tech");
  const [duration, setDuration] = useState("720"); // 12 mins
  const [outcomeReason, setOutcomeReason] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    try {
      const res = await onPredict(title, category, Number(duration));
      if (res && res.reason) {
        setOutcomeReason(res.reason);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Title block */}
      <div className="bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 bg-cyan-500/10 border border-white/10 text-cyan-400 rounded-xl">
            <Target className="w-5.5 h-5.5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Estimasi Performa dari Riwayat Channel</h2>
            <p className="text-xs text-slate-400">Estimasi statistik deterministik — median riwayat video channel sendiri, bukan model AI. Input yang sama selalu menghasilkan angka yang sama; akurasi diukur lewat backtest leave-one-out, bukan klaim.</p>
          </div>
        </div>

        <button
          onClick={onRetrain}
          className="inline-flex items-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 px-4 py-2 rounded-xl text-xs font-semibold text-slate-200 active:scale-98 cursor-pointer"
        >
          <Cpu className="w-4 h-4 text-cyan-400" />
          <span>FORCE MANUAL RETRAIN</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left pane: Laboratory Input form (Phase 8 predictor) */}
        <div className="lg:col-span-4 bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/10">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
            <h3 className="font-bold text-white text-xs uppercase tracking-wider font-mono">Predictor Inputs</h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[10.5px] uppercase font-mono tracking-wider text-slate-400 block mb-1">Proposed Video Title</label>
              <input 
                type="text" 
                value={title} 
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. How I automated my SaaS database with code..."
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 transition select-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10.5px] uppercase font-mono tracking-wider text-slate-400 block mb-1">Target Category</label>
                <select 
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-white/10 border border-white/10 rounded-xl px-2.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 transition cursor-pointer select-none"
                >
                  <option value="Tech" className="bg-slate-950 text-white">Tech</option>
                  <option value="Finance" className="bg-slate-950 text-white">Finance</option>
                  <option value="Education" className="bg-slate-950 text-white">Education</option>
                  <option value="Lifestyle" className="bg-slate-950 text-white">Lifestyle</option>
                </select>
              </div>
              <div>
                <label className="text-[10.5px] uppercase font-mono tracking-wider text-slate-400 block mb-1">Length (secs)</label>
                <input 
                  type="number" 
                  value={duration} 
                  onChange={e => setDuration(e.target.value)}
                  placeholder="e.g. 720"
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isPredicting}
              className="w-full bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-slate-950 rounded-xl py-3 px-4 text-xs font-bold transition disabled:opacity-50 cursor-pointer shadow-md shadow-cyan-500/10 active:scale-98"
            >
              {isPredicting ? "MENGHITUNG ESTIMASI..." : "HITUNG ESTIMASI DARI RIWAYAT"}
            </button>
          </form>

          {outcomeReason && (
            <div className="bg-white/5 p-4 border border-white/10 rounded-xl mt-5 text-[11px] select-text">
              <span className="block font-bold text-cyan-400 uppercase font-mono tracking-widest text-[9.5px] mb-1">Penjelasan estimasi:</span>
              <p className="text-slate-300 leading-normal font-medium max-w-sm italic">
                "{outcomeReason}"
              </p>
            </div>
          )}
        </div>

        {/* Right pane: Predictions & Reality logs (Phases 9 & 10 Feedback loops) */}
        <div className="lg:col-span-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-5 border-b border-white/10 flex justify-between items-center bg-white/5">
              <div>
                <h3 className="font-bold text-white text-sm">Feedback Loop: Forecasts vs Reality</h3>
                <p className="text-[11.5px] text-slate-405">Compare calculated forecasts against simulated live YouTube stats triggers.</p>
              </div>
              <span className="inline-flex gap-1 py-1 px-2.5 bg-white/10 border border-white/10 rounded-lg text-[10.5px] text-slate-300 font-mono">
                LOOPS COUNT: <strong className="text-cyan-400">{predictions.length}</strong>
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-400">
                <thead className="bg-white/5 text-[10px] font-semibold text-slate-400 uppercase tracking-widest font-mono border-b border-white/10">
                  <tr>
                    <th className="py-3 px-5">Proposed Video</th>
                    <th className="py-3 px-4 text-center">CTR Forecast</th>
                    <th className="py-3 px-4 text-center">Predicted Views</th>
                    <th className="py-3 px-4 text-center">Actual Views</th>
                    <th className="py-3 px-4 text-right">Action Trigger</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {predictions.map((p) => {
                    const errorFraction = p.actualViews 
                      ? Math.abs(p.predictedViews - p.actualViews) / p.predictedViews 
                      : 0;
                    const errorPct = errorFraction * 100;

                    return (
                      <tr key={p.id} className="hover:bg-white/5 opacity-90 hover:opacity-100 transition select-text">
                        <td className="py-4 px-5">
                          <p className="font-semibold text-white leading-normal line-clamp-1 max-w-[240px] select-all">{p.title}</p>
                          <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase">{p.category} • {Math.round(p.duration / 60)} mins</p>
                          {p.sampleSize ? (
                            <p className="text-[10px] text-slate-500 mt-1 leading-normal max-w-[280px]">
                              Median {p.sampleSize} video ({p.sampleScope === "category" ? `kategori ${p.category}` : "seluruh channel"})
                              {p.backtest?.medianAbsPctErrorViews != null
                                ? ` • galat backtest median ${p.backtest.medianAbsPctErrorViews}%`
                                : ""}
                            </p>
                          ) : (
                            <p className="text-[10px] text-amber-400/80 mt-1 leading-normal max-w-[280px]">
                              Estimasi lama (sebelum T4) — tanpa info sampel/backtest.
                            </p>
                          )}
                        </td>
                        <td className="py-4 px-4 text-center font-semibold text-cyan-400 font-mono select-all">
                          {p.predictedCtr}%
                          {p.ctrRangeLow != null && p.ctrRangeHigh != null && (
                            <span className="block text-[9px] font-normal text-slate-500 font-sans mt-0.5">
                              rentang {p.ctrRangeLow}–{p.ctrRangeHigh}%
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-center font-bold text-slate-350 font-mono select-all">
                          {p.predictedViews.toLocaleString()}
                          {p.viewsRangeLow != null && p.viewsRangeHigh != null && (
                            <span className="block text-[9px] font-normal text-slate-500 font-sans mt-0.5">
                              rentang {p.viewsRangeLow.toLocaleString()}–{p.viewsRangeHigh.toLocaleString()}
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-center font-mono font-bold select-all">
                          {p.actualViews ? (
                            <span className={p.status === 'drifted' ? 'text-rose-450 text-rose-405' : 'text-emerald-400'}>
                              {p.actualViews.toLocaleString()}
                              <span className="block text-[9px] font-normal text-slate-500 font-sans mt-0.5">
                                Error: {errorPct.toFixed(1)}%
                              </span>
                              {p.actualSimulated && (
                                <span className="block text-[9px] font-normal text-amber-400 font-sans mt-0.5">
                                  (simulasi — bukan data YouTube nyata)
                                </span>
                              )}
                            </span>
                          ) : (
                            <span className="text-slate-400 text-[10px] uppercase tracking-wider bg-white/5 border border-white/5 px-1.5 py-0.5 rounded font-semibold font-sans">
                              Not Analyzed
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-right">
                          {p.actualViews ? (
                            <div className="inline-flex items-center gap-1.5 justify-end text-[10px] font-semibold font-sans font-mono animate-in fade-in">
                              {p.status === 'drifted' ? (
                                <span className="text-rose-400 bg-rose-500/10 py-1 px-2.5 rounded-full flex items-center gap-1 border border-rose-550/15">
                                  <AlertTriangle className="w-3.5 h-3.5" />
                                  <span>DRIFT AUTO TRIED</span>
                                </span>
                              ) : (
                                <span className="text-emerald-400 bg-emerald-500/10 py-1 px-2.5 rounded-full flex items-center gap-1 border border-emerald-550/15">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Trained Match</span>
                                </span>
                              )}
                            </div>
                          ) : (
                            <button
                              onClick={() => onSimulateReality(p.id)}
                              className="bg-white/10 hover:bg-white/20 active:scale-97 text-slate-200 border border-white/5 rounded-lg py-1 px-3 text-[10.5px] font-semibold tracking-wider flex items-center gap-1.5 transition cursor-pointer"
                            >
                              <Play className="w-3 h-3 text-cyan-400 fill-cyan-500" />
                              <span>SIMULASIKAN REALITA</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Model retention diagnostic call out */}
          <div className="p-4 bg-white/5 border-t border-white/10 flex items-start gap-3">
            <Info className="w-4.5 h-4.5 text-cyan-400 shrink-0 mt-0.5" />
            <p className="text-[10.5px] text-slate-405 leading-normal">
              <strong>Simulasi Realita:</strong> tombol <strong className="text-cyan-453">"Simulasikan Realita"</strong> TIDAK mengambil data YouTube nyata — ini simulator untuk menguji deteksi drift: nilai "actual" yang muncul adalah hasil simulasi (ditandai di tabel), bukan performa video sungguhan. Estimasi di atas dihitung dari median riwayat video channel sendiri; judul video tidak mengubah angka.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
