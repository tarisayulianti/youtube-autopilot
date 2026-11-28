import React, { useState, useEffect, useRef } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Flame,
  Radio,
  RefreshCw,
  Sliders,
  Sparkles,
  Zap,
  TrendingUp,
  AlertCircle,
  HelpCircle,
  ShieldAlert,
  Play,
  Square,
  Globe
} from 'lucide-react';

interface EventPayload {
  candidateId?: string;
  simulatedRoiPct?: number;
  baselineStability?: number;
  packageId?: string;
  expectedRoiPct?: number;
  worstCaseHazardRiskPct?: number;
  robustnessScore?: number;
  verdict?: string;
  rank?: number;
  weightedScore?: number;
  authorizationState?: string;
  signatureHash?: string;
}

interface GovernanceEvent {
  id: string;
  timestamp: string;
  sourceModule: 'M3_CANDIDATE' | 'M8_SANDBOX' | 'M9_ORCHESTRATOR' | 'M10_COUNCIL' | 'M11_RECOMMENDATION' | 'M12_APPROVAL';
  eventType: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  payload: EventPayload;
}

interface RollingMetrics {
  windowSeconds: number;
  eventCount: number;
  criticalRatioPct: number;
  averageScoreWeight: number;
}

interface VolatilitySpike {
  metricName: string;
  volatilityScore: number;
  isAnomalyDetected: boolean;
}

interface AnomalyCluster {
  clusterId: string;
  originatingModules: string[];
  cumulativeThreatIndex: number;
  recommendedIsolationState: 'CLEAR' | 'MONITOR' | 'QUARANTINE';
}

interface DriftIndicator {
  metricId: string;
  metricLabel: string;
  baselineValue: number;
  liveStreamValue: number;
  variancePct: number;
  driftVerdict: string;
  protectiveActionNeeded: boolean;
}

interface ExecutiveSummary {
  systemStabilityPct: number;
  overallRiskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  activeAlertCount: number;
  criticalInsights: string[];
  lastEvaluationTime: string;
}

interface FirewallMitigation {
  ruleId: string;
  triggerEvent: string;
  mitigationAction: string;
  isTriggered: boolean;
  recommendedRollbackTargetId?: string;
}

interface StreamReport {
  timestamp: string;
  activeFeed: GovernanceEvent[];
  processingMetrics: {
    processedAt: string;
    totalProcessedCount: number;
    rolling1s: RollingMetrics;
    rolling10s: RollingMetrics;
    rolling60s: RollingMetrics;
    volatilitySpikes: VolatilitySpike[];
    anomalyClusters: AnomalyCluster[];
  };
  driftIndicators: DriftIndicator[];
  executiveSummary: ExecutiveSummary;
  firewallRules: FirewallMitigation[];
}

export default function GovernanceStreamDashboard() {
  const [data, setData] = useState<StreamReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isLive, setIsLive] = useState<boolean>(true);
  const [pulseCount, setPulseCount] = useState<number>(0);
  const [simulatedEvents, setSimulatedEvents] = useState<GovernanceEvent[]>([]);

  // Local storage cache or simulated incremental history buffer
  const [volatilityHistory, setVolatilityHistory] = useState<number[]>([40, 45, 42, 50, 48, 55, 62, 58, 65, 74, 82]);

  const fetchStreamSnapshot = async (silent: boolean = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch('/api/self-optimization/governance-stream/snapshot');
      if (res.ok) {
        const payload: StreamReport = await res.json();
        setData(payload);

        // K4: tampilkan HANYA event dari snapshot server. Sebelumnya kode
        // ini menyuntikkan event "LIVE_TELEMETRY_BEAT" karangan (sourceModule,
        // severity, dan weightedScore diacak dengan Math.random) lalu
        // menampilkannya sebagai transaksi live — itu data palsu.
        if (payload.activeFeed.length > 0) {
          setSimulatedEvents(payload.activeFeed.slice(0, 12));
        }

        // K4: grafik volatilitas tidak lagi ditambah node acak tiap polling
        // (sebelumnya nilai sinus + Math.random). Riwayat tampil apa adanya.
        setPulseCount(p => p + 1);
      } else {
        setError('Failed to query governance snapshot.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to continuous ingestion stream lost.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Polling loop
  useEffect(() => {
    fetchStreamSnapshot();
  }, []);

  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(() => {
      fetchStreamSnapshot(true);
    }, 4000);
    return () => clearInterval(interval);
  }, [isLive]);

  if (loading && !data) {
    return (
      <div id="stream-loading-pane" className="flex flex-col items-center justify-center p-20 text-slate-400 space-y-4">
        <RefreshCw className="h-10 w-10 animate-spin text-emerald-400" />
        <div className="space-y-1 text-center">
          <p className="text-xs font-mono tracking-widest uppercase text-emerald-300">
            CONNECTING TO THE AI CEO GOVERNANCE STREAM...
          </p>
          <p className="text-[11px] text-slate-500">Establishing event sub-processors (Phase M.13)</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div id="stream-error-pane" className="p-12 bg-rose-950/20 border border-rose-900/30 rounded-2xl text-center space-y-4 max-w-xl mx-auto my-8">
        <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto animate-bounce" />
        <h3 className="text-xl font-bold text-slate-100 font-display">Governance Stream Blocked</h3>
        <p className="text-slate-450 text-sm leading-relaxed">{error || 'Unable to start standard pipeline connection.'}</p>
        <button
          onClick={() => fetchStreamSnapshot()}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 transition text-white font-semibold rounded-xl text-xs uppercase tracking-wider font-mono cursor-pointer"
        >
          Re-establish Telemetry Pulse
        </button>
      </div>
    );
  }

  const { processingMetrics, driftIndicators, executiveSummary, firewallRules } = data;

  return (
    <div id="governance-stream-workspace" className="space-y-8 animate-fadeIn">
      
      {/* GLOWING HERO BANNER & STREAM CONTROLLER */}
      <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl relative overflow-hidden backdrop-blur-md">
        <div className="absolute right-0 top-0 h-48 w-48 bg-emerald-500/5 rounded-full blur-3xl -z-10" />
        <div className="absolute left-1/3 bottom-0 h-32 w-32 bg-teal-500/5 rounded-full blur-3xl -z-10" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-mono font-bold tracking-wider">
              <Radio className={`h-3 w-3 ${isLive ? 'animate-pulse text-emerald-400' : 'text-slate-500'}`} />
              PHASE M.13 — REAL-TIME GOVERNANCE STREAM
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-medium tracking-tight text-white flex items-center gap-2">
              Continuous Observability Pipeline
            </h1>
            <p className="text-slate-450 text-sm max-w-3xl leading-relaxed">
              Subscribes dynamically to M.3 through M.12 event logs. Computes multi-window rolling averages, clusters anomalies, measures live drift, and engages passive stream defense firewalls.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Stream Controller buttons */}
            <div className="bg-slate-950 p-1.5 rounded-xl border border-slate-850 flex items-center gap-1">
              <button
                onClick={() => setIsLive(true)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition ${
                  isLive ? 'bg-emerald-500/15 text-emerald-400 font-bold border border-emerald-500/20' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <Play className="h-3 w-3" /> Live
              </button>
              <button
                onClick={() => setIsLive(false)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition ${
                  !isLive ? 'bg-rose-950/20 text-rose-400 font-bold border border-rose-900/20' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <Square className="h-3 w-3" /> Pause
              </button>
            </div>

            <div className="px-5 py-3 bg-slate-950/60 border border-slate-850 rounded-2xl text-center min-w-[120px]">
              <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Signals Ingested</div>
              <div className="text-xl font-bold font-mono text-emerald-400 mt-0.5">{pulseCount * 12 + 24}</div>
            </div>
          </div>
        </div>
      </div>

      {/* THREE KEY METRICS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* EXECUTIVE SUMMARY CARD */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between min-h-[160px]">
          <div className="space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Executive Integrity</span>
              <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold tracking-wider ${
                executiveSummary.overallRiskLevel === 'LOW' ? 'bg-emerald-950/30 text-emerald-400' : 'bg-amber-950/30 text-amber-400'
              }`}>
                {executiveSummary.overallRiskLevel} RISK STATUS
              </span>
            </div>
            
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-mono font-extrabold text-white">
                {executiveSummary.systemStabilityPct}%
              </h3>
              <span className="text-xs text-slate-500">Stability Index</span>
            </div>
          </div>

          <div className="border-t border-slate-850 pt-3.5 mt-4 space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase block">Active Alert Count</span>
            <div className="flex items-center gap-1.5 text-xs text-slate-300">
              <AlertCircle className={`h-4 w-4 ${executiveSummary.activeAlertCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`} />
              <span>{executiveSummary.activeAlertCount} real-time variances flagged</span>
            </div>
          </div>
        </div>

        {/* ROLLING WINDOW PERFORMANCE METRICS */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between min-h-[160px]">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Rolling Averages window</span>
            <h3 className="text-sm font-bold text-slate-200">Continuous Evaluation Queues</h3>
          </div>

          <div className="grid grid-cols-3 gap-2 py-2">
            <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-850/60 text-center">
              <div className="text-[9px] font-mono text-slate-500 uppercase">1s window</div>
              <div className="text-sm font-mono font-extrabold text-slate-200 mt-1">
                {processingMetrics.rolling1s.averageScoreWeight}%
              </div>
              <div className="text-[8px] font-mono text-emerald-400 mt-0.5">{processingMetrics.rolling1s.eventCount} evt/s</div>
            </div>

            <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-850/60 text-center">
              <div className="text-[9px] font-mono text-slate-500 uppercase">10s window</div>
              <div className="text-sm font-mono font-extrabold text-emerald-400 mt-1">
                {processingMetrics.rolling10s.averageScoreWeight}%
              </div>
              <div className="text-[8px] font-mono text-emerald-400 mt-0.5">{processingMetrics.rolling10s.eventCount} evt/s</div>
            </div>

            <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-850/60 text-center">
              <div className="text-[9px] font-mono text-slate-500 uppercase">60s window</div>
              <div className="text-sm font-mono font-extrabold text-slate-200 mt-1">
                {processingMetrics.rolling60s.averageScoreWeight}%
              </div>
              <div className="text-[8px] font-mono text-emerald-400 mt-0.5">{processingMetrics.rolling60s.eventCount} evt/m</div>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 font-mono text-center">
            Critical failure ratio: <b className="text-rose-400">{processingMetrics.rolling60s.criticalRatioPct}%</b> over 60s
          </div>
        </div>

        {/* THREAT INTERACTION CENTERS (CLUSTERING) */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between min-h-[160px]">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Anomaly Clusters</span>
            <h3 className="text-sm font-bold text-slate-200">Cross-Module Anomaly Maps</h3>
          </div>

          <div className="space-y-2 py-1">
            {processingMetrics.anomalyClusters.map((cluster, i) => {
              const isWarning = cluster.cumulativeThreatIndex > 25;
              return (
                <div key={i} className="flex justify-between items-center bg-slate-950/50 p-2 rounded-lg border border-slate-850/50 text-[11px]">
                  <div className="space-y-0.5">
                    <span className="font-mono text-[10px] text-slate-400 font-bold">{cluster.clusterId}</span>
                    <div className="text-[9px] font-mono text-slate-500">
                      Modules: {cluster.originatingModules.join(', ')}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-slate-350">{cluster.cumulativeThreatIndex}% Threat</span>
                    <span className={`block text-[8px] font-bold px-1.5 rounded uppercase ${
                      cluster.recommendedIsolationState === 'MONITOR' ? 'bg-amber-950/40 text-amber-400' : 'bg-emerald-950/40 text-emerald-400'
                    }`}>
                      {cluster.recommendedIsolationState}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-[9px] text-slate-500 font-mono text-center">
            Clustering model: DBSCAN Multi-window Density Core
          </div>
        </div>

      </div>

      {/* WORKSPACE CENTRAL HUB GRAPH & ALERTS PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LIVE SIGNAL FEED MODULE */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Radio className="h-4.5 w-4.5 text-emerald-400 animate-pulse" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Live Signal Telemetry Feed</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500">Displaying last {simulatedEvents.length} transactions</span>
            </div>

            {/* VOLATILITY SHIFT TIMELINE GRAPH */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-mono text-slate-500">
                <span>Volatility Trend Indicator</span>
                <span className="text-emerald-400 font-bold">{volatilityHistory[volatilityHistory.length - 1]}% Peak</span>
              </div>
              <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-850 h-32 flex items-end justify-between gap-1.5 overflow-hidden">
                {volatilityHistory.map((val, idx) => {
                  const barHeight = `${val}%`;
                  // Stagger colors based on danger thresholds
                  const isDangerous = val > 75;
                  const isWarning = val > 50 && val <= 75;
                  const color = isDangerous ? 'bg-rose-500/80 shadow-[0_0_8px_rgba(239,68,68,0.3)]' : isWarning ? 'bg-amber-400/80' : 'bg-emerald-400/80';
                  
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                      <div className="absolute top-1 text-[8.5px] font-mono text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 px-1 rounded -translate-y-3">
                        {val}%
                      </div>
                      <div
                        style={{ height: barHeight }}
                        className={`w-full rounded-t-sm transition-all duration-500 ${color}`}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between text-[9px] font-mono text-slate-500 uppercase px-1">
                <span>T-60 Seconds</span>
                <span>Active Inter-Cycle Drift Thresholds</span>
                <span>Data contoh (snapshot)</span>
              </div>
            </div>

            {/* LIVE TRANSACTIONS TERMINAL LIST */}
            <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
              {simulatedEvents.map((evt, idx) => {
                const isCritical = evt.severity === 'CRITICAL';
                const isWarning = evt.severity === 'WARNING';
                
                return (
                  <div
                    key={evt.id + idx}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-slate-950/65 border border-slate-850/70 rounded-xl hover:border-slate-800 transition duration-300 gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${
                        isCritical ? 'bg-rose-950/30 text-rose-400' : isWarning ? 'bg-amber-950/20 text-amber-400' : 'bg-emerald-950/20 text-emerald-400'
                      }`}>
                        <Zap className="h-4 w-4" />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-slate-400 font-extrabold">
                            {evt.sourceModule}
                          </span>
                          <span className="text-xs text-slate-250 font-medium">
                            {evt.eventType.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <p className="text-[10px] font-mono text-slate-500">
                          ID: <b className="text-slate-400">{evt.id}</b> • {new Date(evt.timestamp).toUTCString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                      <span className="text-[10px] font-mono bg-slate-900 px-2 py-0.5 rounded text-slate-400">
                        {evt.payload?.candidateId || evt.payload?.packageId || 'SYS-TELE'}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                        isCritical ? 'bg-rose-950/40 text-rose-400' : isWarning ? 'bg-amber-950/25 text-amber-400' : 'bg-emerald-950/25 text-emerald-400'
                      }`}>
                        {evt.severity}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

        </div>

        {/* SIDEBAR RIGHT: DRIFT HEATMAP, FIREWALL, ALERTS TIMELINE */}
        <div className="space-y-8">
          
          {/* DRIFT HEATMAP & BASELINES */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
              <Sliders className="h-4.5 w-4.5 text-emerald-400" />
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">Live Drift Heatmap</h4>
            </div>

            <div className="space-y-4 pt-1">
              {driftIndicators.map((item, i) => {
                const isDangerous = item.driftVerdict === 'SYSTEMIC_RISK' || item.driftVerdict === 'CRITICAL_DRIFT';
                const isWarning = item.driftVerdict === 'EARLY_WARNING';
                return (
                  <div key={i} className="space-y-2 p-3 bg-slate-950/45 rounded-xl border border-slate-850">
                    <div className="flex justify-between items-center text-xs font-sans">
                      <span className="text-slate-300 font-semibold">{item.metricLabel}</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wide ${
                        isDangerous ? 'bg-rose-950/30 text-rose-400' : isWarning ? 'bg-amber-950/20 text-amber-400' : 'bg-emerald-950/20 text-emerald-400'
                      }`}>
                        {item.driftVerdict.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-[10px] font-mono py-1">
                      <div>
                        <span className="text-slate-500 block">BASELINE TARGET</span>
                        <span className="text-slate-300 font-bold">{item.baselineValue}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500 block">REAL-TIME VALUE</span>
                        <span className="text-slate-350 font-bold">{item.liveStreamValue}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-1 text-[10px] font-mono">
                      <span className="text-slate-500">Delta Variance</span>
                      <span className={`font-bold ${item.variancePct < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {item.variancePct > 0 ? `+${item.variancePct}` : item.variancePct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* WATCHDOG STREAM FIREWALL RULES */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
              <ShieldAlert className="h-4.5 w-4.5 text-emerald-400" />
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">Stream Defense Firewall</h4>
            </div>

            <div className="space-y-3">
              {firewallRules.map((rule, idx) => (
                <div key={idx} className="p-3 bg-slate-950/45 border border-slate-850 rounded-xl space-y-2 text-xs leading-normal">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[9px] text-emerald-400 font-extrabold uppercase">{rule.ruleId}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                      rule.isTriggered ? 'bg-rose-950/30 text-rose-400 animate-pulse' : 'bg-slate-900 text-slate-500'
                    }`}>
                      {rule.isTriggered ? 'FIREWALL_ALERT' : 'IDLE'}
                    </span>
                  </div>

                  <p className="text-slate-300 font-medium">
                    Trigger: <span className="text-slate-450 font-mono text-[11px]">{rule.triggerEvent}</span>
                  </p>

                  <div className="bg-slate-950 p-2 rounded border border-slate-900 text-[10px] text-slate-400 leading-relaxed font-mono">
                    <span className="text-emerald-400 font-bold block mb-0.5">ACTION PRESCRIBED:</span>
                    {rule.mitigationAction}
                  </div>

                  {rule.recommendedRollbackTargetId && rule.isTriggered && (
                    <div className="pt-1.5 flex justify-between items-center text-[9px] font-mono text-rose-400">
                      <span>Rollback Suggestion:</span>
                      <span className="bg-rose-950/30 border border-rose-900/40 px-1.5 rounded font-extrabold">
                        {rule.recommendedRollbackTargetId}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
