import React, { useState, useEffect } from "react";
import { 
  Shield, 
  ShieldCheck, 
  Activity, 
  FileText, 
  AlertTriangle, 
  RefreshCw, 
  CheckCircle, 
  TrendingUp, 
  Plus, 
  ChevronRight, 
  XCircle, 
  Clock, 
  Sliders, 
  Cpu, 
  HelpCircle,
  ThumbsUp,
  Flame,
  Award
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { MeasurableChartContainer } from "./MeasurableChartContainer";

interface StrategicDoctrine {
  id: string;
  title: string;
  category: string;
  description: string;
  confidence: number;
  evidenceCount: number | null;
  causalSupport: number;
  realitySupport: number;
  survivalRate: number;
  status: "active" | "candidate" | "deprecated" | "rejected";
  createdAt: number;
  updatedAt: number;
}

interface DoctrineConflict {
  id: string;
  doctrineAId: string;
  doctrineBId: string;
  description: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  resolved: boolean;
  resolutionRecommendation: string;
  timestamp: number;
}

interface DoctrineScore {
  id: string;
  // K4 follow-up — skor nullable dari backend: null = belum ada data.
  overallDoctrineHealth: number | null;
  doctrineStability: number | null;
  constitutionIntegrity: number | null;
  conflictResolutionAccuracy: number | null;
  timestamp: number;
}

interface ExecutiveConstitution {
  id: string;
  articleNumber: number;
  articleText: string;
  derivedFromDoctrineId: string;
  createdAt: number;
}

export default function StrategicDoctrineDashboard() {
  const [doctrines, setDoctrines] = useState<StrategicDoctrine[]>([]);
  const [conflicts, setConflicts] = useState<DoctrineConflict[]>([]);
  const [scores, setScores] = useState<DoctrineScore[]>([]);
  const [constitution, setConstitution] = useState<ExecutiveConstitution[]>([]);
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mining, setMining] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [promotionError, setPromotionError] = useState<string | null>(null);
  const [activeSegment, setActiveSegment] = useState<"all" | "active" | "candidate" | "deprecated" | "rejected">("all");

  const loadData = async () => {
    try {
      setLoading(true);
      const [resDocs, resConf, resScores, resConst, resRep] = await Promise.all([
        fetch("/api/doctrine/doctrines").then(r => r.json()),
        fetch("/api/doctrine/conflicts").then(r => r.json()),
        fetch("/api/doctrine/scores").then(r => r.json()),
        fetch("/api/doctrine/constitution").then(r => r.json()),
        fetch("/api/doctrine/report").then(r => r.json())
      ]);

      setDoctrines(resDocs);
      setConflicts(resConf);
      setScores(resScores);
      setConstitution(resConst);
      setReport(resRep);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load strategic doctrine indexes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const triggerMiningEngine = async () => {
    try {
      setMining(true);
      const response = await fetch("/api/doctrine/run", { method: "POST" });
      const data = await response.json();
      if (data.success) {
        await loadData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setMining(false);
    }
  };

  const resolveConflict = async (id: string) => {
    try {
      setResolvingId(id);
      const response = await fetch("/api/doctrine/resolve-conflict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "Bypassed contention via permanent brand trust priority rule." })
      });
      const data = await response.json();
      if (data.success) {
        await loadData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setResolvingId(null);
    }
  };

  const promoteCandidate = async (id: string) => {
    try {
      setPromotionError(null);
      const response = await fetch("/api/doctrine/promote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Strict validation gates failed.");
      }
      await loadData();
    } catch (err: any) {
      setPromotionError(err.message);
      setTimeout(() => setPromotionError(null), 8000);
    }
  };

  if (loading && !mining) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
        <p className="text-xs text-slate-400 font-mono text-center">Loading Strategic Governance layer...</p>
      </div>
    );
  }

  // K4 follow-up — tanpa skor yang tercatat, tampilkan "Belum ada data"
  // (dulu: fallback karangan 94.0/95.0/98.0/100).
  const latestScore: DoctrineScore | null = scores.length > 0
    ? scores[scores.length - 1]
    : null;

  // Filter doctrines
  const filteredDoctrines = doctrines.filter(d => {
    if (activeSegment === "all") return true;
    return d.status === activeSegment;
  });

  return (
    <div className="space-y-6 text-white font-sans">
      
      {/* Title & Mining Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white/5 border border-white/10 p-5 rounded-2xl">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-cyan-400" />
            Strategic Doctrine Engine
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Enforces continuous algorithmic governance rules, permanent business principles, and the Executive Constitution.
          </p>
        </div>
        <button
          onClick={triggerMiningEngine}
          disabled={mining}
          className="bg-cyan-500 hover:bg-cyan-400 active:scale-95 text-slate-900 text-xs font-bold py-2.5 px-4 rounded-xl flex items-center gap-2 transition cursor-pointer shadow-lg shadow-cyan-500/20 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${mining ? 'animate-spin' : ''}`} />
          {mining ? "MINING DECISION GRAPH..." : "CRAWL & MINE PATTERNS"}
        </button>
      </div>

      {promotionError && (
        <div className="bg-rose-950/70 border border-rose-500/30 text-rose-300 p-4 rounded-xl text-xs flex items-center gap-3 animate-pulse">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          <div>
            <strong className="block font-semibold">STRICT VALIDATION GATE SHUTDOWN</strong>
            {promotionError}
          </div>
        </div>
      )}

      {/* Grid: Global Core Performance Indices */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Core Doctrine Health */}
        <div className="bg-white/5 border border-white/10 p-4 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Doctrine Health</span>
            <span className="p-1.5 bg-cyan-500/10 text-cyan-400 rounded-lg">
              <Shield className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-white">{latestScore?.overallDoctrineHealth != null ? `${latestScore.overallDoctrineHealth}%` : "—"}</span>
            <span className="text-[10px] text-emerald-400 font-mono flex items-center">
              <TrendingUp className="w-3 h-3" /> {latestScore?.overallDoctrineHealth != null ? "HIGH" : "Belum ada data"}
            </span>
          </div>
          <div className="mt-2 w-full bg-slate-800 h-1 rounded-full overflow-hidden">
            <div className="bg-cyan-400 h-full rounded-full" style={{ width: `${latestScore?.overallDoctrineHealth ?? 0}%` }}></div>
          </div>
        </div>

        {/* Doctrine Stability */}
        <div className="bg-white/5 border border-white/10 p-4 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Systemic Stability</span>
            <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <Activity className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-white">{latestScore?.doctrineStability != null ? `${latestScore.doctrineStability}%` : "—"}</span>
            <span className="text-[10px] text-emerald-400 font-mono">{latestScore?.doctrineStability != null ? "STABLE" : "Belum ada data"}</span>
          </div>
          <div className="mt-2 w-full bg-slate-800 h-1 rounded-full overflow-hidden">
            <div className="bg-emerald-400 h-full rounded-full" style={{ width: `${latestScore?.doctrineStability ?? 0}%` }}></div>
          </div>
        </div>

        {/* Constitution Compliance */}
        <div className="bg-white/5 border border-white/10 p-4 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Constitution Integrity</span>
            <span className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg">
              <FileText className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-white">{latestScore?.constitutionIntegrity != null ? `${latestScore.constitutionIntegrity}%` : "—"}</span>
            <span className="text-[10px] text-cyan-400 font-mono">{latestScore?.constitutionIntegrity != null ? "PERMANENT" : "Belum ada data"}</span>
          </div>
          <div className="mt-2 w-full bg-slate-800 h-1 rounded-full overflow-hidden">
            <div className="bg-indigo-400 h-full rounded-full" style={{ width: `${latestScore?.constitutionIntegrity ?? 0}%` }}></div>
          </div>
        </div>

        {/* Conflict Resolution Rate */}
        <div className="bg-white/5 border border-white/10 p-4 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Conflict Accuracy</span>
            <span className="p-1.5 bg-amber-500/10 text-amber-500 rounded-lg">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-white">{latestScore?.conflictResolutionAccuracy != null ? `${latestScore.conflictResolutionAccuracy}%` : "—"}</span>
            <span className="text-[10px] text-emerald-400 font-mono">{latestScore?.conflictResolutionAccuracy != null ? "RESOLVED" : "Belum ada data"}</span>
          </div>
          <div className="mt-2 w-full bg-slate-800 h-1 rounded-full overflow-hidden">
            <div className="bg-amber-400 h-full rounded-full" style={{ width: `${latestScore?.conflictResolutionAccuracy ?? 0}%` }}></div>
          </div>
        </div>

      </div>

      {/* Grid Main panel layouts: Left = Constitution Viewer & Conflicts; Right = Doctrines manager */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* Executive Constitution Viewer */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-400" />
                Executive Constitution
              </h2>
              <span className="text-[10px] bg-cyan-500/15 text-cyan-400 py-0.5 px-2 rounded font-mono font-bold">
                L4/L5 ANCHOR
              </span>
            </div>

            <div className="space-y-4">
              {constitution.length > 0 ? (
                constitution.map((art) => (
                  <div key={art.id} className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                      <Award className="w-3.5 h-3.5 text-cyan-400" />
                      <span>ARTICLE {art.articleNumber}</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed font-sans">{art.articleText}</p>
                    <span className="text-[10px] text-slate-500 block font-mono">Derived from {art.derivedFromDoctrineId}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 font-mono text-center py-4">No active constitutional parameters generated.</p>
              )}
            </div>
          </div>

          {/* Conflict & Contradiction Center */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Conflict Resolution Hub
              </h2>
              <span className="text-[10px] bg-slate-800 text-slate-400 py-0.5 px-2 rounded font-mono">
                {conflicts.filter(c => !c.resolved).length} Unresolved
              </span>
            </div>

            <div className="space-y-3">
              {conflicts.length > 0 ? (
                conflicts.map((conf) => (
                  <div 
                    key={conf.id} 
                    className={`p-3 border rounded-xl space-y-3 transition ${
                      conf.resolved 
                        ? 'bg-emerald-950/10 border-emerald-500/10 text-slate-400' 
                        : 'bg-amber-955/20 border-amber-500/25 text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-bold font-mono uppercase px-2 py-0.5 rounded ${
                        conf.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {conf.severity}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {conf.resolved ? 'Resolved' : 'Active Contention'}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed">{conf.description}</p>
                    
                    {conf.resolved ? (
                      <div className="p-2.5 bg-emerald-500/5 text-emerald-400 border border-emerald-500/10 rounded-lg text-[11px] font-mono leading-relaxed">
                        <strong>Resolution strategy:</strong> {conf.resolutionRecommendation}
                      </div>
                    ) : (
                      <button
                        onClick={() => resolveConflict(conf.id)}
                        disabled={resolvingId === conf.id}
                        className="w-full bg-amber-500 hover:bg-amber-400 active:scale-98 text-slate-900 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Sliders className="w-3.5 h-3.5" />
                        {resolvingId === conf.id ? "REMEDYING..." : "DEPLOY RESOLUTION OVERRIDE"}
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 font-mono text-center py-4">No strategic contradictions reported by validators.</p>
              )}
            </div>
          </div>

        </div>

        {/* Right column: Doctrines lifecycle & list */}
        <div className="space-y-6 lg:col-span-2">
          
          {/* Doctrine Lifecycle Panel */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="border-b border-white/10 pb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                Doctrine Lifecycle Management
              </h2>
              
              {/* Filter controls */}
              <div className="flex gap-1.5">
                {(["all", "active", "candidate", "deprecated", "rejected"] as const).map((segment) => (
                  <button
                    key={segment}
                    onClick={() => setActiveSegment(segment)}
                    className={`text-[10px] px-2.5 py-1 rounded-lg font-bold font-mono uppercase border transition cursor-pointer ${
                      activeSegment === segment 
                        ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' 
                        : 'bg-white/5 text-slate-400 border-transparent hover:text-slate-200'
                    }`}
                  >
                    {segment}
                  </button>
                ))}
              </div>
            </div>

            {/* List of filtered doctrines */}
            <div className="space-y-4">
              {filteredDoctrines.length > 0 ? (
                filteredDoctrines.map((doc) => (
                  <div key={doc.id} className="bg-white/5 hover:bg-white-[0.07] border border-white/10 rounded-2xl p-4 space-y-3 transition duration-150">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold tracking-widest text-cyan-400 font-mono uppercase bg-cyan-500/10 py-0.5 px-2 rounded">
                          {doc.category}
                        </span>
                        <h3 className="text-sm font-bold text-white mt-1.5 flex items-center gap-1.5">
                          {doc.title}
                        </h3>
                      </div>
                      
                      {/* State status indicator */}
                      <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded uppercase ${
                        doc.status === 'active' 
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/20' 
                          : doc.status === 'candidate' 
                          ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/20' 
                          : doc.status === 'deprecated'
                          ? 'bg-slate-700/35 text-slate-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}>
                        {doc.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-sans">{doc.description}</p>

                    {/* Metrics grid for this doctrine */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 bg-white/5 p-2.5 rounded-xl border border-white/5">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Confidence</span>
                        <span className="text-xs font-semibold font-mono text-cyan-300">{doc.confidence}%</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Evidence Count</span>
                        <span className="text-xs font-semibold font-mono text-slate-300">{doc.evidenceCount != null ? `${doc.evidenceCount} samples` : "—"}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Reality Support</span>
                        <span className="text-xs font-semibold font-mono text-emerald-300">{doc.realitySupport}%</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Causal Support</span>
                        <span className="text-xs font-semibold font-mono text-indigo-300">{doc.causalSupport}%</span>
                      </div>
                    </div>

                    {/* Action buttons: Allow manual promotion if candidate */}
                    {doc.status === "candidate" && (
                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => promoteCandidate(doc.id)}
                          className="bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-900 text-[10px] font-extrabold px-3 py-1.5 rounded-lg flex items-center gap-1 transition cursor-pointer"
                        >
                          <CheckCircle className="w-3 h-3" />
                          PROMPT TO PERMANENT ACTIVE LAYER
                        </button>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 font-mono text-center py-8">No doctrines matching the active segment filter.</p>
              )}
            </div>
          </div>

          {/* Historical overall score trend */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              Strategic Doctrine Health History
            </h2>
            <div className="w-full">
              <MeasurableChartContainer height={176}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={scores.slice(-10)}>
                    <defs>
                      <linearGradient id="colorHealth" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                    <XAxis dataKey="timestamp" stroke="#64748b" fontSize={10} tickFormatter={(val) => new Date(val).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} />
                    <YAxis stroke="#64748b" fontSize={10} domain={[80, 100]} />
                    <Tooltip labelFormatter={(label) => new Date(String(label)).toLocaleString()} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', fontSize: 12 }} />
                    <Area type="monotone" dataKey="overallDoctrineHealth" stroke="#06b6d4" fillOpacity={1} fill="url(#colorHealth)" />
                  </AreaChart>
                </ResponsiveContainer>
              </MeasurableChartContainer>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
