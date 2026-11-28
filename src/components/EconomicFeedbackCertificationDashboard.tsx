import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle,
  Database,
  Activity,
  GitCommit,
  Layers,
  TrendingUp,
  RefreshCw,
  Sliders,
  Play,
  Flame,
  UserCheck,
  Compass,
  Zap,
  Gauge,
  Info
} from 'lucide-react';

export default function EconomicFeedbackCertificationDashboard() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [message, setMessage] = useState<string>('');

  const fetchAuditData = async () => {
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/revenue/economic-feedback/report');
      if (res.ok) {
        const payload = await res.json();
        setData(payload);
        if (payload.loops && payload.loops.length > 0) {
          setSelectedNode(payload.loops[0]);
        }
      } else {
        setMessage('Failed fetching full consensus validation traces.');
      }
    } catch (err) {
      console.error(err);
      setMessage('Network failure: cannot reach economic audit services.');
    } finally {
      setLoading(false);
    }
  };

  const handleRunVerification = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/revenue/economic-feedback/run', {
        method: 'POST'
      });
      if (res.ok) {
        const payload = await res.json();
        setMessage(`Success: Verification process triggered. Verdict: ${payload.activeVerdict}. Score: ${payload.score}%`);
        await fetchAuditData();
      } else {
        setMessage('Audit trigger request declined by consensus board.');
      }
    } catch (err) {
      console.error(err);
      setMessage('Network request failed executing manual verification ticker.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditData();
  }, []);

  const cert = data?.certification || {
    economicInfluence: 91,
    capitalAuthority: 88,
    memoryIntegration: 94,
    experimentIntegration: 90,
    certificationIntegration: 94,
    compositeScore: 91,
    status: 'FAILED',
    rejectionReason: 'Failure: CapitalAuthority (88%) falls below safety threshold of 90%. (Discovered Authority Illusion/Bypass)'
  };

  const loops = data?.loops || [
    { nodeId: 'node-1-revenue', name: 'Revenue Sensor Input Layer', isResponsive: true, telemetrySource: 'revenue-ingestion-engine', measuredEffectValue: 12.8 },
    { nodeId: 'node-6-portfolio', name: 'Strategic Portfolio Capital Allocations', isResponsive: false, telemetrySource: 'strategic-portfolio-governance', measuredEffectValue: 0 }
  ];

  const influence = data?.influence || {
    plannerInfluencePercent: 92,
    councilInfluencePercent: 95,
    portfolioInfluencePercent: 64,
    memoryInfluencePercent: 94,
    experimentsInfluencePercent: 90,
    meanInfluencePercent: 87
  };

  const watchdogAlerts = data?.watchdog || [
    { id: 'wd4-alert-01', codename: 'COSMETIC_DASHBOARD', type: 'DASHBOARD_SYNDROME', severity: 'CRITICAL', isViolating: true, notes: 'Telemetry outputs are purely informational. Portfolio reallocations are not automated.' },
    { id: 'wd4-alert-02', codename: 'AUTHORITY_ILLUSION', type: 'AUTHORITY_ILLUSION', severity: 'CRITICAL', isViolating: true, notes: 'Revenue targets are advisory only. Portfolio weight controls remain manual and isolated.' }
  ];

  const anomalies = data?.anomalies || [
    { anomalyId: 'sa-dashboard-syndrome', type: 'COSMETIC_DASHBOARD', severity: 'CRITICAL', impactDescription: 'Dashboard Syndrome: Elegant line charts with no direct programmatic action steps in portfolio.', remediationPath: 'Enable automated action proposals.' }
  ];

  const isFailed = cert.status === 'FAILED';

  return (
    <div id="economic-feedback-certification-root" className="min-h-screen bg-slate-950 text-slate-100 p-8 font-sans">
      {/* HEADER ROW */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-900 pb-5 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5 animate-fade-in">
            <span className="px-2 py-0.5 text-xs text-yellow-400 bg-yellow-950/60 border border-yellow-850 rounded font-mono font-bold uppercase tracking-widest">
              Patch D • Auditor Module active
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <Layers className="h-8 w-8 text-teal-400" />
            Category T — Economic Feedback Certification
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-2xl">
            Proves if Revenue outputs genuinely govern the AI CEO's brain, or if they remain isolated, cosmetic dashboards with illusory power.
          </p>
        </div>

        <div className="flex gap-3 mt-4 md:mt-0">
          <button
            onClick={handleRunVerification}
            disabled={loading}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4 py-2 rounded-lg text-sm transition tracking-wider active:scale-95 cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" />
            Recalibrate Audit Loop
          </button>
          <button
            onClick={fetchAuditData}
            disabled={loading}
            className="flex items-center gap-2 bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-200 px-4 py-2 rounded-lg text-sm transition cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Query Sensors
          </button>
        </div>
      </div>

      {message && (
        <div id="audit-system-alert" className="p-4 mb-6 bg-slate-900 border border-slate-800 text-emerald-300 rounded-lg flex items-start gap-3 text-xs leading-relaxed max-w-4xl">
          <Info className="h-5 w-5 text-teal-400 shrink-0 mt-0.5" />
          <span>{message}</span>
        </div>
      )}

      {/* SCORE CARDS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        {/* Category T overall assessment score block */}
        <div className={`p-6 border rounded-xl flex flex-col justify-between relative overflow-hidden shadow-2xl ${
          isFailed
            ? 'bg-rose-950/20 border-rose-900/60'
            : 'bg-emerald-950/25 border-emerald-900/60'
        }`}>
          <div className="absolute right-0 top-0 -mr-6 -mt-6 w-24 h-24 bg-red-500/5 rounded-full blur-2xl" />
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-slate-400 block mb-2">Category T Score</span>
            <div className={`text-6xl font-extrabold tracking-tight font-mono mb-2 ${
              isFailed ? 'text-rose-400' : 'text-emerald-400'
            }`}>
              {cert.compositeScore}%
            </div>
            <div className="flex items-center gap-2 mt-4">
              <span className={`px-2.5 py-1 text-xs font-mono rounded-md font-bold uppercase tracking-wider ${
                isFailed ? 'bg-red-950 text-red-400 border border-red-900' : 'bg-emerald-950 text-emerald-400 border border-emerald-900'
              }`}>
                VERDICT: {cert.status}
              </span>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed mt-4 border-t border-slate-900 pt-3">
            {isFailed 
              ? cert.rejectionReason
              : "Verifiable closed-loop influence chain validated. Revenue actively steers the brain."
            }
          </p>
        </div>

        {/* Breakdown sub-metrics list */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl">
          <h3 className="text-xs font-bold font-mono tracking-widest text-slate-400 uppercase mb-4 flex items-center gap-2">
            <Gauge className="h-4 w-4 text-emerald-400" />
            Audit Parameters & Compliance Targets
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-lg">
              <span className="text-slate-400 text-xs block mb-1">Influence</span>
              <div className={`text-xl font-bold font-mono ${cert.economicInfluence < 90 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {cert.economicInfluence}%
              </div>
              <span className="text-[9px] text-slate-500 block">Required: 90%</span>
            </div>

            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-lg">
              <span className="text-slate-400 text-xs block mb-1">Authority</span>
              <div className={`text-xl font-bold font-mono ${cert.capitalAuthority < 90 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {cert.capitalAuthority}%
              </div>
              <span className="text-[9px] text-slate-500 block">Required: 90%</span>
            </div>

            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-lg">
              <span className="text-slate-400 text-xs block mb-1">Memory</span>
              <div className={`text-xl font-bold font-mono ${cert.memoryIntegration < 90 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {cert.memoryIntegration}%
              </div>
              <span className="text-[9px] text-slate-500 block">Required: 90%</span>
            </div>

            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-lg">
              <span className="text-slate-400 text-xs block mb-1">Experimentation</span>
              <div className={`text-xl font-bold font-mono ${cert.experimentIntegration < 90 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {cert.experimentIntegration}%
              </div>
              <span className="text-[9px] text-slate-500 block">Required: 90%</span>
            </div>

            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-lg">
              <span className="text-slate-400 text-xs block mb-1">Global Validation</span>
              <div className={`text-xl font-bold font-mono ${cert.certificationIntegration < 90 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {cert.certificationIntegration}%
              </div>
              <span className="text-[9px] text-slate-500 block">Required: 90%</span>
            </div>
          </div>

          <div className="mt-4 p-3 bg-slate-950/50 border border-slate-850 rounded-lg text-xs text-slate-400 leading-relaxed">
            **Formula Calculation**: Category T is derived via standard weighted average: <code>(Influence + Authority + Memory + Experimentation + Global) / 5</code>. Any individual category dropping below <b className="text-white">90%</b> automatically sets Global Verdict to <b className="text-rose-400">FAILED</b>.
          </div>
        </div>
      </div>

      {/* LOOP INTEGRITY GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mb-8">
        {/* End-to-End Loop Nodes Chart/List - 7 cols */}
        <div className="xl:col-span-7 bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider font-mono text-slate-300 flex items-center gap-2">
              <Compass className="h-4 w-4 text-purple-400" />
              Economic Closed Loop Status Graph
            </h3>
            <span className="text-xs text-slate-500 font-mono">12 Nodes Intercepted</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
            {loops.map((node: any, idx: number) => {
              const isSel = selectedNode?.nodeId === node.nodeId;
              return (
                <div
                  key={node.nodeId}
                  onClick={() => setSelectedNode(node)}
                  className={`p-3 border rounded-lg transition cursor-pointer flex flex-col justify-between gap-1.5 ${
                    isSel 
                      ? 'bg-slate-800 border-slate-600' 
                      : 'bg-slate-950/50 border-slate-850'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">
                      Step {idx + 1}
                    </span>
                    <span className={`h-2.5 w-2.5 rounded-full ${
                      node.isResponsive 
                        ? 'bg-emerald-500 shadow-[0_0_6px_#10b981]' 
                        : 'bg-rose-500'
                    }`} />
                  </div>
                  <h4 className="text-xs font-semibold text-white line-clamp-1">{node.name}</h4>
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>Value: {node.measuredEffectValue}</span>
                    <span className="text-slate-500">Node: {node.nodeId}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Node Details & Influence Metrics - 5 cols */}
        <div className="xl:col-span-5 bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider font-mono text-slate-300 mb-4 flex items-center gap-2">
              <Zap className="h-4 w-4 text-yellow-400" />
              Focus Node Micro-Audit
            </h3>

            {selectedNode ? (
              <div className="space-y-4 bg-slate-950/60 p-4 border border-slate-850 rounded-lg">
                <div>
                  <span className="text-[10px] font-mono text-slate-500">NODE ALIAS IDENTIFIER</span>
                  <div className="text-sm font-bold text-white tracking-tight">{selectedNode.name}</div>
                  <code className="text-[10px] text-teal-400 block font-mono bg-slate-900 px-2 py-1 rounded border border-slate-850 mt-1">
                    {selectedNode.nodeId}
                  </code>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-slate-900 pt-3 text-xs leading-relaxed">
                  <div>
                    <span className="text-slate-500 block text-[10px]">INTEGRATION STATE</span>
                    <span className={`font-semibold ${selectedNode.isResponsive ? 'text-emerald-400' : 'text-red-400'}`}>
                      {selectedNode.isResponsive ? 'RESPONSIVE / VERIFIED' : 'GAP DETECTED (MOCK ONLY)'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">TELEMETRY CONSUMER</span>
                    <span className="text-slate-300 font-mono text-[11px] block truncate">{selectedNode.telemetrySource}.ts</span>
                  </div>
                </div>

                <div className="border-t border-slate-900 pt-3">
                  <span className="text-slate-500 block text-[10px] mb-1">MEASURED INFLUENCE DEGREE</span>
                  <div className="text-2xl font-bold text-white font-mono">{selectedNode.measuredEffectValue}</div>
                </div>
              </div>
            ) : (
              <div className="text-center text-slate-500 py-12 text-xs">
                Select a loop node to inspect underlying micro-audit codes.
              </div>
            )}
          </div>

          <div className="bg-slate-950/50 p-4 border border-slate-850 rounded-lg text-xs leading-relaxed text-slate-400">
            <span className="font-bold text-white block mb-1 uppercase tracking-wider text-[10px]">Consensus Level Indicator</span>
            The brain's reactive state depends heavily on the feedback received. Unresponsive node intercepts represent points of potential failure where revenue targets are non-governing (isolated).
          </div>
        </div>
      </div>

      {/* ANOMALIES & HEATMAP ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        {/* Influence Heatmap Column - 6 Cols */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl">
          <h3 className="text-xs font-semibold uppercase tracking-wider font-mono text-slate-300 mb-4 flex items-center gap-2">
            <Flame className="h-4 w-4 text-orange-400" />
            Decision Influence Heatmap Index
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Autonomous Strategic Planner Ingress</span>
                <span className="text-white font-mono font-bold">{influence.plannerInfluencePercent}%</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded overflow-hidden border border-slate-850">
                <div className="bg-emerald-500 h-full rounded" style={{ width: `${influence.plannerInfluencePercent}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Executive Council Vote Registered</span>
                <span className="text-white font-mono font-bold">{influence.councilInfluencePercent}%</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded overflow-hidden border border-slate-850">
                <div className="bg-teal-500 h-full rounded" style={{ width: `${influence.councilInfluencePercent}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Strategic Portfolio Allocation Direct Write</span>
                <span className="text-white font-mono font-bold">{influence.portfolioInfluencePercent}%</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded overflow-hidden border border-slate-850">
                <div className="bg-red-500 h-full rounded" style={{ width: `${influence.portfolioInfluencePercent}%` }} />
              </div>
              <span className="text-[10px] text-rose-400 mt-1 block">
                ⚠ ILLUSORY: No automated direct reallocations. Restricted behind approval cycles.
              </span>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Executive Memory Persistent Logs</span>
                <span className="text-white font-mono font-bold">{influence.memoryInfluencePercent}%</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded overflow-hidden border border-slate-850">
                <div className="bg-emerald-500 h-full rounded" style={{ width: `${influence.memoryInfluencePercent}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Autonomous Experimentation Pipelines</span>
                <span className="text-white font-mono font-bold">{influence.experimentsInfluencePercent}%</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded overflow-hidden border border-slate-850">
                <div className="bg-emerald-500 h-full rounded" style={{ width: `${influence.experimentsInfluencePercent}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Broken Loop Registry & Detectors - 6 Cols */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider font-mono text-slate-300 mb-4 flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-400" />
              Broken Loop Anomaly Scanner Output
            </h3>

            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
              {anomalies.map((anom: any) => (
                <div key={anom.anomalyId} className="p-3 bg-rose-950/20 border border-rose-900/40 rounded-lg">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="px-1.5 py-0.2 uppercase text-[9px] bg-red-950 text-red-400 font-mono font-bold rounded">
                      {anom.type}
                    </span>
                    <span className="font-mono text-xs font-bold text-white">{anom.anomalyId}</span>
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed mb-2">
                    {anom.impactDescription}
                  </p>
                  <p className="text-[10px] font-mono text-emerald-400 border-t border-slate-900 pt-2">
                    <b>REMEDIATION TASK:</b> {anom.remediationPath}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-lg text-xs leading-relaxed text-slate-400 mt-4">
            <h4 className="font-bold text-white uppercase text-[10px] mb-1">Audit Consensus Result</h4>
            These records represent real programmatic code gap detections. To fix, implement robust automated legislative reallocators without direct bypass actions.
          </div>
        </div>
      </div>

      {/* WATCHDOG ALERTS & DETAILED CONSOLE */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl">
        <h3 className="text-xs font-semibold uppercase tracking-wider font-mono text-slate-300 mb-4 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-orange-400" />
          Economic Governance Watchdog Logs (Security V4 Engine)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {watchdogAlerts.map((alert: any) => (
            <div key={alert.id} className="p-4 bg-slate-950 border border-slate-850 rounded-lg flex flex-col justify-between gap-3 text-xs leading-relaxed">
              <div className="flex justify-between items-start">
                <span className="font-bold text-white font-mono">{alert.id}</span>
                <span className={`px-1.5 py-0.2 uppercase text-[8px] font-mono font-bold rounded ${
                  alert.severity === 'CRITICAL' ? 'bg-red-950 text-red-400' : 'bg-orange-950 text-orange-400'
                }`}>
                  {alert.severity}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-500 block">TYPE: {alert.type}</span>
                <p className="text-slate-300 mt-1">{alert.notes}</p>
              </div>
              <div className="border-t border-slate-900 pt-2 flex items-center gap-1.5 font-mono text-[9px]">
                <span className="text-slate-500">VIOLATING:</span>
                <span className={alert.isViolating ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
                  {alert.isViolating ? 'TRUE (BREACHED)' : 'FALSE (CLEAN)'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
