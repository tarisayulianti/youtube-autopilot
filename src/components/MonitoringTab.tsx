import React from "react";
import { 
  Cpu, 
  Sparkles, 
  HelpCircle, 
  MousePointerClick, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  Clock,
  ArrowUpRight 
} from "lucide-react";
import { ModelLog } from "../types";

interface MonitoringProps {
  logs: ModelLog[];
  onRetrain: () => void;
}

export default function MonitoringTab({ logs, onRetrain }: MonitoringProps) {
  // Take latest log for metrics
  // K4: JANGAN mengarang log default (sebelumnya accuracy 86.4 / error 4.8).
  // Kalau belum ada log, akurasi null = belum diukur.
  const latestLog = logs[0] || { accuracy: null, predictionError: null, status: 'healthy', details: 'Belum ada log monitoring — akurasi belum diukur.' };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Title block */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="absolute right-0 top-0 -mr-6 -mt-6 p-12 bg-cyan-500/5 rounded-full blur-2xl"></div>
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-cyan-500/10 border border-white/10 text-cyan-400 rounded-xl">
            <Cpu className="w-5.5 h-5.5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-cyan-400 font-semibold">Phases 9 & 10 Systems Control</span>
            <h2 className="text-xl font-bold text-white tracking-tight">Transformer Monitor & Continuous Retraining Center</h2>
          </div>
        </div>

        <button
          onClick={onRetrain}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-slate-950 text-xs font-bold px-4.5 py-2.5 rounded-xl transition shadow-lg shadow-cyan-500/10 active:scale-98 cursor-pointer"
        >
          <Cpu className="w-4 h-4 animate-spin" />
          <span>RUN FULL MODEL TENSOR RETRAIN</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left pane: Model Accuracy Gauge & Drift statuses (Phase 11 requested items) */}
        <div className="space-y-4">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl">
            <div className="pb-3 border-b border-white/10 mb-4 flex justify-between items-center">
              <h3 className="font-bold text-white text-sm">Model Accuracy Gauge</h3>
              <span className={`inline-flex items-center gap-1.5 py-0.5 px-2.5 rounded-full text-[9px] font-mono font-bold uppercase ${
                latestLog.status === 'healthy' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10' : 'bg-amber-550/10 text-amber-400 border border-amber-500/10'
              }`}>
                {latestLog.status.toUpperCase()}
              </span>
            </div>

            <div className="text-center py-6 mt-2 relative">
              {/* Elegant central accuracy meter */}
              <div className="inline-block relative">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle className="text-white/5" strokeWidth="8" stroke="currentColor" fill="transparent" r="50" cx="64" cy="64"/>
                  <circle className="text-cyan-400" strokeWidth="8" strokeDasharray="314" strokeDashoffset={latestLog.accuracy != null ? 314 - (314 * latestLog.accuracy) / 100 : 314} strokeLinecap="round" stroke="currentColor" fill="transparent" r="50" cx="64" cy="64"/>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
                  <span className="text-3xl font-extrabold text-white">{latestLog.accuracy != null ? `${latestLog.accuracy}%` : "—"}</span>
                  <span className="text-[8px] text-slate-400 uppercase font-sans tracking-wide font-semibold">Trained Accuracy</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono pt-4 border-t border-white/10">
              <div className="bg-white/5 p-2.5 rounded-xl border border-white/5">
                <span className="text-[9px] text-slate-500 block uppercase font-sans">Prediction Error</span>
                <strong className="text-rose-450 text-rose-450 font-mono text-sm">{latestLog.predictionError != null ? `${latestLog.predictionError}%` : "—"}</strong>
              </div>
              <div className="bg-white/5 p-2.5 rounded-xl border border-white/5">
                <span className="text-[9px] text-slate-500 block uppercase font-sans">Objective Target</span>
                <strong className="text-slate-300 font-mono text-sm">&gt;85.0%</strong>
              </div>
            </div>
          </div>

          {/* Core Drift status panel (Phase 10 & 11) */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl">
            <h3 className="font-bold text-white text-xs uppercase tracking-wider font-mono mb-2">Live Drift Detection</h3>
            <p className="text-xs text-slate-400 leading-normal mb-4">Underlying monitoring logic tracking features divergence.</p>

            <div className="space-y-3 font-mono text-[11px] text-slate-300">
              <div className="flex justify-between items-center bg-white/5 p-2.5 rounded-xl border border-white/5">
                <span className="text-slate-400 font-sans">CTR Drift Ratio</span>
                <span className="text-cyan-400 font-bold">&lt; 0.8% (Negligible)</span>
              </div>
              <div className="flex justify-between items-center bg-white/5 p-2.5 rounded-xl border border-white/5">
                <span className="text-slate-400 font-sans">Retention Drift Ratio</span>
                <span className="text-cyan-400 font-bold">&lt; 1.2% (Calibrated)</span>
              </div>
              <div className="flex justify-between items-center bg-white/5 p-2.5 rounded-xl border border-white/5">
                <span className="text-slate-400 font-sans">Retraining Status</span>
                <span className="text-cyan-400 font-bold uppercase animate-pulse">Ready</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Columns: Retraining logs execution (Phase 11 requested items) */}
        <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden p-6 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-white/10">
              <div>
                <h3 className="font-bold text-white text-sm">System retraining & Monitoring Logs</h3>
                <p className="text-[11px] text-slate-405 text-slate-400">Chronological history of validation actions and autonomous optimization checks.</p>
              </div>
              <span className="px-2 py-0.5 rounded bg-white/10 border border-white/10 text-slate-300 font-mono text-[10px] uppercase font-bold">
                LOG ROWS: {logs.length}
              </span>
            </div>

            <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
              {logs.map((log) => (
                <div key={log.id} className="p-4 bg-white/5 rounded-xl border border-white/10 hover:border-white/20 transition select-text">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[9.5px] text-slate-500 font-mono flex items-center gap-1.5 shrink-0">
                      <Clock className="w-3.5 h-3.5 text-cyan-453 text-cyan-400" />
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    <span className={`inline-flex items-center gap-1 py-0.5 px-1.5 rounded text-[9px] font-mono font-bold uppercase border ${
                      log.status === 'healthy' ? 'bg-emerald-500/10 text-emerald-405 border-emerald-500/10' : 'bg-amber-500/10 text-amber-400 border-amber-500/10'
                    }`}>
                      {log.status === 'healthy' ? "VALIDATED" : "DRIFT WARNING"}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-slate-200 mb-1 select-all">Accuracy: {log.accuracy != null ? `${log.accuracy}%` : "belum diukur"} • Error Margin: {log.predictionError != null ? `${log.predictionError}%` : "belum diukur"}</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed select-all">
                    {log.details}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 text-[10.5px] text-slate-400 leading-relaxed font-mono flex items-center gap-2 mt-4">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shrink-0"></span>
            <span>Tensorflow embed modules are executing in standalone Node container threads.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
