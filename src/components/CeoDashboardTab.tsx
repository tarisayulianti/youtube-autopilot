import React, { useState, useEffect } from "react";
import { MeasurableChartContainer } from "./MeasurableChartContainer";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";
import { 
  TrendingUp, 
  Award, 
  Activity, 
  Sparkles, 
  ShieldAlert, 
  DollarSign, 
  Brain, 
  CheckCircle, 
  ArrowRight,
  Zap,
  Globe,
  Loader2,
  Clock
} from "lucide-react";
import YouTubeConnector from "./YouTubeConnector";
import SmartInfoTooltip from "./SmartInfoTooltip";
import { ChannelData, VideoData, TrendKeyword, AiRecommendation, PredictionResult, ModelLog } from "../types";

interface CeoDashboardProps {
  channel: ChannelData;
  onSync: () => void;
  isSyncing: boolean;
  onRefreshDashboard?: () => void;
  videos?: VideoData[];
  trends?: TrendKeyword[];
  recommendations?: AiRecommendation[];
  predictions?: PredictionResult[];
  logs?: ModelLog[];
}

export default function CeoDashboardTab({ 
  channel, 
  onSync, 
  isSyncing, 
  onRefreshDashboard,
  videos = [],
  trends = [],
  recommendations = [],
  predictions = [],
  logs = []
}: CeoDashboardProps) {
  
  // Local notification banner state
  const [notification, setNotification] = useState<{ text: string; type: "success" | "info" | "error" } | null>(null);
  
  // Track last assessment timestamp
  const [lastSyncTime, setLastSyncTime] = useState<string>(() => {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  });

  // Track state of which decision is currently executing to show granular loading state
  const [executingId, setExecutingId] = useState<string | null>(null);

  // Automatically update timestamp whenever isSyncing flips from true to false
  useEffect(() => {
    if (!isSyncing) {
      setLastSyncTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }
  }, [isSyncing]);

  // Handle local notifications timeout
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // 1. Calculate dynamic KPI scores based on the latest backend state
  const ctrValue = channel?.ctr ?? null;
  
  // HONESTY (K4): CTR tanpa sumber -> skor kesehatan null (dulu fallback 6.8 karangan).
  // Retensi tanpa data -> null JUGA (dulu fallback netral 40 karangan).
  // Health score adalah komposit CTR + retensi; bila salah satu komponen
  // tidak ada datanya, skornya tidak bisa dihitung -> null ("Belum ada data"),
  // bukan diisi angka pengganti.
  const retentionPart: number | null = videos.length > 0 && videos[0].averagePercentageViewed != null
    ? (videos[0].averagePercentageViewed / 100 * 50)
    : null;
  const healthScore: number | null = ctrValue == null || retentionPart == null ? null : Math.min(100, Math.max(10, Math.round(
    (ctrValue / 10 * 50) + retentionPart
  )));

  // Growth dihitung HANYA dari field channel yang benar-benar ada (tanpa
  // fallback 12400/245300/324100/4893000 dan tanpa basis 80 karangan).
  // null = datanya tidak ada → tampil "—".
  const growthScore = (channel?.subscribersDiff != null && channel?.subscribers != null && channel?.viewsDiff != null && channel?.views != null)
    ? Math.min(100, Math.max(10, Math.round(
        ((channel.subscribersDiff / Math.max(1, channel.subscribers)) * 500) +
        ((channel.viewsDiff / Math.max(1, channel.views)) * 100)
      )))
    : null;

  // K4: akurasi null = belum diukur → null (bukan fallback 85 karangan).
  const confidenceScore = logs.length > 0 && logs[0].accuracy != null
    ? Math.round(logs[0].accuracy)
    : null;

  // Tidak ada model untuk skor ini → null (bukan 50 + jumlah rekomendasi × 8).
  const contentOpportunityScore: number | null = null;

  const trendOpportunityScore = trends.length > 0
    ? Math.round(trends.reduce((acc, t) => Math.max(acc, t.trendScore), 0))
    : null;

  // Tidak ada model untuk skor ini → null (bukan basis 70 + ...).
  const revenueOpportunityScore: number | null = null;

  // 2. Radar metrics representing strategic channels parameters
  const radarData = [
    { subject: 'Channel Health', value: healthScore, fullMark: 100 },
    { subject: 'Growth Index', value: growthScore, fullMark: 100 },
    { subject: 'AI Confidence', value: confidenceScore, fullMark: 100 },
    { subject: 'Content Gaps', value: contentOpportunityScore, fullMark: 100 },
    { subject: 'Trend Volume', value: trendOpportunityScore, fullMark: 100 },
    { subject: 'Revenue Ratio', value: revenueOpportunityScore, fullMark: 100 },
  ];

  // TIDAK ada data revenue nyata di komponen ini: tidak ada estimasi RPM
  // ($2.00), tidak ada klaim perbaikan autopilot +35%, tidak ada lantai
  // chart karangan. Chart diganti status "Belum ada data" di bawah.

  // 4. Actionable recommendations mapped directly from real AI suggestions database
  const colors = [
    "border-cyan-500/20 text-cyan-400 bg-cyan-500/5",
    "border-purple-500/20 text-purple-400 bg-purple-500/5",
    "border-emerald-500/20 text-emerald-400 bg-emerald-500/5",
  ];

  const strategicDecisions = recommendations.slice(0, 3).map((rec, idx) => ({
    id: rec.id,
    title: rec.title,
    impact: rec.predictedViews != null ? `High (+${(rec.predictedViews / 1000).toFixed(0)}k potential views)` : "—",
    confidence: rec.score != null ? `${rec.score}% Confidence score` : "—",
    badge: rec.category.toUpperCase() || "AI OPPORTUNITY",
    color: colors[idx % colors.length],
    raw: rec
  }));

  // Helper calculating subscriber growth rate MoM
  const subGrowthPercent = channel?.subscribersDiff && channel?.subscribers
    ? ((channel.subscribersDiff / Math.max(1, channel.subscribers - channel.subscribersDiff)) * 100).toFixed(1)
    : "—";

  // Execute strategic decision handler
  const handleExecuteDecision = async (id: string, title: string) => {
    setExecutingId(id);
    setNotification({ text: `Deploying strategic autopilot directive...`, type: "info" });
    
    try {
      const response = await fetch("/api/state/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recommendationId: id, title })
      });
      const data = await response.json();
      
      if (data && data.success) {
        // Update local sync time and trigger parent loadStateData re-fetch to update all charts/KPIs
        setLastSyncTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        setNotification({ text: `Directive deployed: "${title}". Autopilot re-allocated resource queue successfully!`, type: "success" });
        if (onRefreshDashboard) {
          await onRefreshDashboard();
        }
      } else {
        setNotification({ text: `Failed to execute directive. Please check connection parameters.`, type: "error" });
      }
    } catch (err) {
      setNotification({ text: `Network communication error deploying tactical directive.`, type: "error" });
    } finally {
      setExecutingId(null);
    }
  };

  // Explicit Empty State if YouTube account is not connected
  if (!channel || !channel.isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] p-8 text-center bg-white/5 border border-white/10 rounded-3xl" id="ceo-dashboard-empty">
        <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full mb-4">
          <ShieldAlert className="w-10 h-10" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">No Active Channel Connection</h3>
        <p className="text-sm text-slate-400 max-w-md mb-6 leading-relaxed">
          The AI Executive Control Dashboard requires a connected channel. Please use the connector client below to link your account.
        </p>
        <div className="w-full max-w-xl">
          <YouTubeConnector onRefreshDashboard={onRefreshDashboard} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200" id="ceo-dashboard-root">
      
      {/* Toast Notification Banner */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl border shadow-2xl flex items-center gap-3 animate-in slide-in-from-top-4 duration-300 ${
          notification.type === "success" 
            ? "bg-slate-900 border-emerald-500/30 text-emerald-400" 
            : notification.type === "error" 
            ? "bg-slate-900 border-rose-500/30 text-rose-400" 
            : "bg-slate-900 border-cyan-500/30 text-cyan-400"
        }`}>
          {notification.type === "info" && <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />}
          {notification.type === "success" && <CheckCircle className="w-4 h-4 text-emerald-400" />}
          {notification.type === "error" && <ShieldAlert className="w-4 h-4 text-rose-400" />}
          <span className="text-xs font-semibold">{notification.text}</span>
        </div>
      )}

      {/* Title block */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="absolute right-0 top-0 -mr-6 -mt-6 p-12 bg-cyan-500/5 rounded-full blur-2xl"></div>
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-cyan-500/10 border border-white/10 text-cyan-400 rounded-xl">
            <Award className="w-5.5 h-5.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-mono tracking-widest text-cyan-400 font-semibold">Module 17 Executive Control</span>
              <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
                <Clock className="w-3 h-3 text-cyan-500/70" />
                <span>Last Sync: {lastSyncTime}</span>
              </div>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">AI CEO Growth & Health Dashboard</h2>
          </div>
        </div>
        <button
          onClick={onSync}
          disabled={isSyncing}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-slate-950 text-xs font-bold px-4.5 py-2.5 rounded-xl transition shadow-lg shadow-cyan-500/10 active:scale-98 cursor-pointer disabled:opacity-50"
        >
          <Sparkles className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} />
          <span>{isSyncing ? "RE-ASSESSING CHANNEL..." : "TRIGGER DEEP HEURISTIC DIAGNOSTIC"}</span>
        </button>
      </div>

      {/* High-Contrast KPI Hub featuring 6 core scores */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        
        {/* Channel Health Score */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-4.5 rounded-2xl relative overflow-hidden flex flex-col justify-between group hover:border-white/20 transition">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400">Channel Health</span>
            <div className="flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              <SmartInfoTooltip 
                title="Channel Health Score"
                text="Indeks komposit stabilitas channel berdasarkan rasio retensi penonton berbanding benchmark niche."
                detail={{
                  title: "Channel Health Index",
                  category: "Executive Governance",
                  description: "Algoritma komposit memadukan CTR, Average Percentage Viewed, dan konsistensi publikasi.",
                  kpis: ["Retention Benchmark: > 45%"],
                  endpoint: "/api/channel"
                }}
              />
            </div>
          </div>
          <div className="my-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-white tracking-tight">{healthScore != null ? `${healthScore}%` : "—"}</span>
            <span className={`text-[10px] font-mono font-bold ${healthScore != null && healthScore >= 85 ? "text-emerald-400" : "text-amber-400"}`}>
              {healthScore == null ? "Belum ada data" : healthScore >= 85 ? "Excellent" : healthScore >= 70 ? "Stable" : "Needs Review"}
            </span>
          </div>
          <p className="text-[9.5px] text-slate-500 font-sans leading-snug">Index analyzing audience retention ratio vs benchmark.</p>
        </div>

        {/* Growth Score */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-4.5 rounded-2xl relative overflow-hidden flex flex-col justify-between group hover:border-white/20 transition">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400">Growth Index</span>
            <div className="flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
              <SmartInfoTooltip 
                title="Growth Velocity Index"
                text="Metrik akselerasi pertumbuhan penonton baru dan laju konversi subscriber dari bulan ke bulan."
                detail={{
                  title: "Audience Influx Velocity",
                  category: "Audience Intelligence",
                  description: "Kecepatan penyerapan konten oleh pemirsa baru di feed rekomendasi YouTube.",
                  kpis: [],
                  endpoint: "/api/channel"
                }}
              />
            </div>
          </div>
          <div className="my-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-white tracking-tight">{growthScore != null ? `${growthScore}%` : "—"}</span>
            <span className="text-[10px] font-mono text-emerald-400 font-bold">{subGrowthPercent === "—" ? "—" : `+${subGrowthPercent}% MoM`}</span>
          </div>
          <p className="text-[9.5px] text-slate-500 font-sans leading-snug">Continuous velocity metric tracking core audience influx.</p>
        </div>

        {/* AI Confidence Score */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-4.5 rounded-2xl relative overflow-hidden flex flex-col justify-between group hover:border-white/20 transition">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400">AI Confidence</span>
            <div className="flex items-center gap-1">
              <Brain className="w-3.5 h-3.5 text-indigo-400" />
              <SmartInfoTooltip 
                title="AI Model Confidence Score"
                text="Tingkat kalibrasi dan akurasi prediksi model neural network terhadap performa views video aktual."
                detail={{
                  title: "Predictive Model Confidence",
                  category: "Cognitive AI",
                  description: "Tingkat kepastian model XGBoost/Transformer sebelum keputusan dipublikasikan.",
                  kpis: [],
                  endpoint: "/api/predictions"
                }}
              />
            </div>
          </div>
          <div className="my-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-white tracking-tight">{confidenceScore != null ? `${confidenceScore}%` : "—"}</span>
            <span className="text-[10px] font-mono text-cyan-400 font-bold">
              {confidenceScore == null ? "—" : confidenceScore >= 85 ? "Calibrated" : "Retraining"}
            </span>
          </div>
          <p className="text-[9.5px] text-slate-500 font-sans leading-snug">Statistical metric defining algorithmic predictive accuracy.</p>
        </div>

        {/* Content Opportunity Score */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-4.5 rounded-2xl relative overflow-hidden flex flex-col justify-between group hover:border-white/20 transition">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400">Gap Index</span>
            <div className="flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <SmartInfoTooltip 
                title="Content Gap Index"
                text="Mengukur peluang topik dengan volume pencarian tinggi yang belum tersaturasi di niche."
                detail={{
                  title: "Niche Content Opportunity Gap",
                  category: "Intelligence Engine",
                  description: "Peluang blue ocean konten berdasarkan query demand yang belum tersaturasi.",
                  kpis: [],
                  endpoint: "/api/recommendations"
                }}
              />
            </div>
          </div>
          <div className="my-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-white tracking-tight">{contentOpportunityScore != null ? `${contentOpportunityScore}%` : "—"}</span>
            <span className="text-[10px] font-mono text-amber-400 font-bold">
              {contentOpportunityScore == null ? "—" : contentOpportunityScore >= 75 ? "High Potential" : "Moderate"}
            </span>
          </div>
          <p className="text-[9.5px] text-slate-500 font-sans leading-snug">Measures high search volume queries not covered on channel.</p>
        </div>

        {/* Trend Opportunity Score */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-4.5 rounded-2xl relative overflow-hidden flex flex-col justify-between group hover:border-white/20 transition">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400">Trends Target</span>
            <div className="flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-purple-400" />
              <SmartInfoTooltip 
                title="Real-time Trends Alignment"
                text="Koefisien relevansi topik channel dengan tren viral YouTube 48 jam terakhir."
                detail={{
                  title: "Real-time Trend Target Vector",
                  category: "Market Intel",
                  description: "Deteksi breakout keyword dan lonjakan minat penonton global secara otomatis.",
                  kpis: [],
                  endpoint: "/api/trends"
                }}
              />
            </div>
          </div>
          <div className="my-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-white tracking-tight">{trendOpportunityScore != null ? `${trendOpportunityScore}%` : "—"}</span>
            <span className="text-[10px] font-mono text-purple-400 font-bold">
              {trendOpportunityScore == null ? "—" : trendOpportunityScore >= 90 ? "Optimal" : "Stable"}
            </span>
          </div>
          <p className="text-[9.5px] text-slate-500 font-sans leading-snug">Relevance coefficient vs newest viral tech keywords.</p>
        </div>

        {/* Revenue Opportunity Score */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-4.5 rounded-2xl relative overflow-hidden flex flex-col justify-between group hover:border-white/20 transition">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400">Revenue Opp</span>
            <div className="flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
              <SmartInfoTooltip 
                title="Revenue Optimization Potential"
                text="Proyeksi pertumbuhan monetisasi RPM dan sponsorship dengan otomasi autopilot aktif."
                detail={{
                  title: "Revenue & Capital Optimization",
                  category: "Revenue & Capital",
                  description: "Optimasi penempatan mid-roll ad breaks, sponsor floor pricing, dan e-commerce hooks.",
                  kpis: [],
                  endpoint: "/api/channel"
                }}
              />
            </div>
          </div>
          <div className="my-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-white tracking-tight">{revenueOpportunityScore != null ? `${revenueOpportunityScore}%` : "—"}</span>
            <span className="text-[10px] font-mono text-emerald-400 font-bold">
              —
            </span>
          </div>
          <p className="text-[9.5px] text-slate-500 font-sans leading-snug">Calculates RPM & sponsorship growth with autopilot active.</p>
        </div>

      </div>

      {/* Real-time YouTube Channel Connector Section (Module 18) */}
      <YouTubeConnector onRefreshDashboard={onRefreshDashboard} />

      {/* Main analytical grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Radar Map of Strategic Indexes */}
        <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Heuristic Strategic Vectors</h3>
            <p className="text-[10px] text-slate-400 mb-2">Multivariate correlation mapping of primary channel metrics in a unified vision layout.</p>
          </div>
          
          <div className="w-full flex items-center justify-center">
            <MeasurableChartContainer height={288}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.08)" />
                  <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={9} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="rgba(255,255,255,0.15)" fontSize={8} />
                  <Radar 
                    name="Operational Vector" 
                    dataKey="value" 
                    stroke="#22d3ee" 
                    fill="#06b6d4" 
                    fillOpacity={0.25} 
                  />
                </RadarChart>
              </ResponsiveContainer>
            </MeasurableChartContainer>
          </div>

          <div className="pt-3 border-t border-white/10 text-center font-mono text-[10px] text-cyan-400/80">
            <span>Overall Optimization Coefficient calculated at <strong>{healthScore != null && growthScore != null && confidenceScore != null ? `${Math.round((healthScore + growthScore + confidenceScore) / 3)}/100` : "—"}</strong></span>
          </div>
        </div>

        {/* Business and Growth Forecasting */}
        <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-semibold text-white">Revenue Opportunities Strategy projection</h3>
              <p className="text-[10px] text-slate-400">Estimated cumulative output comparing fully autonomous Autopilot with standard human operational workflows.</p>
            </div>
            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-mono text-[9px] font-bold">
              Belum ada data
            </span>
          </div>

          <div className="w-full mt-4">
            <div className="flex items-center justify-center h-64 rounded-xl border border-white/5 bg-white/5 text-slate-400 text-xs font-mono">
              Belum ada data revenue — hubungkan data monetisasi nyata terlebih dahulu.
            </div>
          </div>

          <div className="mt-2 pt-4 border-t border-white/10 grid grid-cols-3 gap-2 text-center text-[10px] font-mono">
            <div className="bg-white/5 p-2 rounded-xl">
              <span className="text-slate-500 block">Work Time Saved</span>
              <strong className="text-cyan-400 text-xs">—</strong>
            </div>
            <div className="bg-white/5 p-2 rounded-xl">
              <span className="text-slate-500 block">CTR Increase</span>
              <strong className="text-emerald-400 text-xs">—</strong>
            </div>
            <div className="bg-white/5 p-2 rounded-xl">
              <span className="text-slate-500 block">Watchtime gain</span>
              <strong className="text-indigo-400 text-xs">—</strong>
            </div>
          </div>
        </div>

      </div>

      {/* Actionable Executive Decision Roadmap */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl">
        <div className="pb-3 border-b border-white/10 mb-4 flex justify-between items-center">
          <div>
            <h3 className="font-bold text-white text-sm">CEO Core Decision Checklist</h3>
            <p className="text-[11px] text-slate-400">High impact actions recommended by the AI Autopilot model. Click to deploy instantaneously.</p>
          </div>
          <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 font-mono text-[9px] uppercase font-bold">
            ACTION QUEUE: {strategicDecisions.length} OPPORTUNITIES
          </span>
        </div>

        <div className="space-y-3">
          {strategicDecisions.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 border border-dashed border-white/10 rounded-xl text-center bg-white/2 bg-opacity-10">
              <Sparkles className="w-8 h-8 text-cyan-400/50 mb-2 animate-pulse" />
              <h4 className="text-xs font-semibold text-slate-300">Decision Queue Pristine</h4>
              <p className="text-[10px] text-slate-400 max-w-sm mt-1">
                All strategic suggestions have been executed. Click "TRIGGER DEEP HEURISTIC DIAGNOSTIC" above to generate fresh, real-time growth opportunities.
              </p>
            </div>
          ) : (
            strategicDecisions.map((decision) => (
              <div 
                key={decision.id} 
                className="p-4 bg-white/5 rounded-xl border border-white/10 hover:border-white/20 transition flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <span className={`px-2 py-0.5 rounded font-mono text-[8.5px] font-bold border ${decision.color} shrink-0`}>
                    {decision.badge}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-100">{decision.title}</h4>
                    <p className="text-[10.5px] text-slate-400 mt-0.5">Estimated Impact Coefficient: <strong className="text-cyan-400 font-mono">{decision.impact}</strong></p>
                  </div>
                </div>

                <div className="flex items-center gap-3 justify-end">
                  <span className="text-[10px] text-slate-500 font-mono hidden md:inline-block">
                    {decision.confidence}
                  </span>
                  <button 
                    className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white font-bold py-1.5 px-3 rounded-lg text-[10.5px] transition cursor-pointer active:scale-97 disabled:opacity-50"
                    onClick={() => handleExecuteDecision(decision.id, decision.title)}
                    disabled={executingId !== null}
                  >
                    {executingId === decision.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>
                        <span>EXECUTE NOW</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
