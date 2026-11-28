import React, { useState, useEffect } from "react";
import ConfirmDialog from "./ConfirmDialog";
import { 
  Shield, 
  Users, 
  Scale, 
  AlertOctagon, 
  Activity, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Clock, 
  Compass, 
  TrendingUp, 
  Zap, 
  RefreshCw, 
  ChevronRight, 
  Cpu, 
  Award, 
  FileText, 
  CornerDownRight, 
  TrendingDown, 
  ThumbsUp, 
  ThumbsDown, 
  Lock,
  Plus
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { MeasurableChartContainer } from "./MeasurableChartContainer";

interface Vote {
  delegateId: string;
  delegateName: string;
  recommendation: 'APPROVE' | 'REJECT' | 'HOLD';
  confidence: number | null;
  risk: number | null;
  expectedGain: number | null;
  reasoningSummary: string;
  timestamp: string;
}

interface StrategicConflict {
  id: string;
  conflictType: string;
  delegateA: string;
  delegateB: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  resolved: boolean;
  resolutionAction?: string;
  timestamp: string;
}

interface ExecutiveDecision {
  id: string;
  title: string;
  description: string;
  votes: Vote[];
  consensusScore: number | null;
  conflictScore: number;
  agreementIndex: number;
  minorityOpinionIndex: number;
  riskConcentrationIndex: number;
  finalDecision: 'APPROVED' | 'REJECTED' | 'HELD_FOR_REVIEW';
  executed: boolean;
  executedAt?: string;
  outcomeStatus?: 'SUCCESS' | 'FAILURE' | 'PENDING';
  timestamp: string;
}

interface ExecutiveScore {
  id: string;
  // K4 follow-up — skor nullable dari backend: null = belum ada data.
  overallCeoScore: number | null;
  executiveConfidence: number | null;
  executiveReliability: number | null;
  executiveStability: number | null;
  executiveDrift: number | null;
  conflictResolutionRate: number | null;
  decisionAccuracy: number | null;
  governanceScore: number | null;
  timestamp: string;
}

interface ExecutiveOutcome {
  id: string;
  decisionId: string;
  outcomeMetric: string;
  projectedValue: number;
  actualValue: number;
  variancePct: number;
  capturedAt: string;
}

interface GovernanceAlert {
  id: string;
  title: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  message: string;
  remediationAction: string;
  resolved: boolean;
  detectedAt: string;
}

interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  details: string;
  operator: string;
}

interface DashboardState {
  decisions: ExecutiveDecision[];
  conflicts: StrategicConflict[];
  outcomes: ExecutiveOutcome[];
  scoreHistory: ExecutiveScore[];
  auditLogs: AuditLog[];
  governanceAlerts: GovernanceAlert[];
  currentScores: ExecutiveScore;
  lastWatchdogRun: string | null;
}

export default function ExecutiveCouncilDashboard() {
  const [data, setData] = useState<DashboardState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Tab control
  const [activeTab, setActiveTab] = useState<'overview' | 'sessions' | 'conflicts' | 'governance'>('overview');
  
  // Selected decision for detailed vote inspection
  const [selectedDecisionId, setSelectedDecisionId] = useState<string | null>(null);
  // S2: id konflik yang menunggu arahan Board Override di modal
  // (pengganti window.prompt).
  const [pendingOverrideId, setPendingOverrideId] = useState<string | null>(null);
  
  // New Decision Dialog Form
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [submittingDecision, setSubmittingDecision] = useState(false);
  
  // Action Loading states
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/executive/dashboard");
      if (!res.ok) throw new Error("Failed to load Executive Council telemetry.");
      const json = await res.json();
      setData(json);
      
      // Auto-select first decision for detailed inspection if none selected
      if (json.decisions && json.decisions.length > 0 && !selectedDecisionId) {
        setSelectedDecisionId(json.decisions[0].id);
      }
      
      setError(null);
    } catch (err: any) {
      setError(err.message || "Unknown retrieval error");
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle || !formDescription) return;
    
    try {
      setSubmittingDecision(true);
      const res = await fetch("/api/executive/decide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: formTitle, description: formDescription })
      });
      if (!res.ok) throw new Error("Failed to formulate council consensus.");
      const newDec = await res.json();
      
      // Clear forms
      setFormTitle("");
      setFormDescription("");
      setSelectedDecisionId(newDec.id);
      
      // Re-fetch database
      await fetchDashboardData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmittingDecision(false);
    }
  };

  const handleTriggerWatchdog = async () => {
    try {
      setActionLoading(prev => ({ ...prev, watchdog: true }));
      const res = await fetch("/api/executive/watchdog", { method: "POST" });
      if (!res.ok) throw new Error("Failed running autonomic audit routine.");
      await fetchDashboardData();
      alert("Autonomic watchdog evaluation complete. Checked stale decisions, drifts, resolved low/medium severity disputes, and recalibrated overall AI CEO Scores.");
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(prev => ({ ...prev, watchdog: false }));
    }
  };

  // S2: tombol resolve hanya membuka modal arahan Board Override;
  // konflik diselesaikan setelah pengguna menekan "Ya, terapkan" di modal
  // (executeResolveConflict). Batal di modal = tidak ada aksi, sama seperti
  // menekan Cancel pada window.prompt lama (`action === null` → return).
  const handleResolveConflict = (id: string) => {
    setPendingOverrideId(id);
  };

  const executeResolveConflict = async (id: string, action: string) => {
    try {
      setActionLoading(prev => ({ ...prev, [id]: true }));
      const res = await fetch("/api/executive/resolve-conflict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, resolutionAction: action })
      });
      if (!res.ok) throw new Error("Recall override command failed.");
      await fetchDashboardData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(prev => ({ ...prev, [id]: false }));
    }
  };

  const handleResolveAlert = async (id: string) => {
    try {
      setActionLoading(prev => ({ ...prev, [id]: true }));
      const res = await fetch("/api/executive/resolve-alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      if (!res.ok) throw new Error("Could not dismiss alert.");
      await fetchDashboardData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(prev => ({ ...prev, [id]: false }));
    }
  };

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center p-12 min-h-[500px]">
        <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin mb-4" />
        <p className="text-slate-400 font-mono text-sm">Evaluating Multi-Agent Executive Space...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-950/20 border border-red-900 rounded-lg max-w-4xl mx-auto my-8">
        <div className="flex items-center gap-3 text-red-400 font-medium mb-2">
          <AlertOctagon className="h-5 w-5" />
          <span>Core Telemetry Interface Blocked</span>
        </div>
        <p className="text-red-300/80 text-sm mb-4">{error}</p>
        <button 
          onClick={fetchDashboardData}
          className="px-4 py-2 bg-red-900 hover:bg-red-800 text-white rounded text-xs font-medium transition"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const { decisions, conflicts, outcomes, scoreHistory, auditLogs, governanceAlerts, currentScores, lastWatchdogRun } = data!;
  
  // Find selected decision details
  const selectedDecision = decisions.find(d => d.id === selectedDecisionId) || decisions[0];

  // Map scores chart history: reversed for chronological order (left-to-right)
  const chartData = [...scoreHistory]
    .reverse()
    .map(sh => ({
      name: new Date(sh.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      "AI CEO Score": sh.overallCeoScore,
      "Governance": sh.governanceScore,
      "Accuracy": sh.decisionAccuracy,
      "Reliability": sh.executiveReliability
    }));

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-4 md:p-6" id="executive-executive-dashboard">
      {/* S2: modal arahan Board Override (pengganti window.prompt). */}
      <ConfirmDialog
        open={pendingOverrideId !== null}
        title="Terapkan Board Override?"
        message="Arahan manual ini akan menyelesaikan sengketa strategis tersebut dan tercatat sebagai intervensi CEO."
        input={{
          label: "Arahan Board Override",
          defaultValue: "Intervened via CEO governance priority override to stabilize metrics.",
          placeholder: "Tulis arahan penyelesaian sengketa",
        }}
        confirmLabel="Ya, terapkan arahan"
        danger={false}
        onConfirm={(action) => {
          const id = pendingOverrideId;
          setPendingOverrideId(null);
          if (id) void executeResolveConflict(id, action ?? "");
        }}
        onCancel={() => setPendingOverrideId(null)}
      />
      
      {/* HEADER SECTION */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono rounded">MODULE 26</span>
            <span className="text-xs text-slate-500 font-mono">AUTONOMY LAYER 4</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Shield className="h-6 w-6 text-indigo-500" />
            Executive Decision Council
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Global orchestration layer managing cross-subsystem consensus, strategic conflict resolution, and autonomic policy locks.
          </p>
        </div>
        
        {/* QUICK CONTROL PANEL */}
        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboardData}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-mono font-medium transition"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Sync Dashboard
          </button>
          
          <button
            onClick={handleTriggerWatchdog}
            disabled={actionLoading.watchdog}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-mono font-medium transition"
          >
            <Cpu className={`h-3.5 w-3.5 ${actionLoading.watchdog ? "animate-spin" : ""}`} />
            Autonomic Watchdog RUN
          </button>
        </div>
      </div>

      {/* SECTION F: AI CEO SCORE & CORE METRIC GAUGES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="executive-scores-grid">
        
        {/* OVERALL CEO SCORE */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 h-24 w-24 bg-indigo-600/5 rounded-full blur-2xl" />
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-mono uppercase tracking-wider">AI CEO Score</p>
              <h3 className="text-3xl font-extrabold text-white mt-1.5 font-mono">
                {currentScores.overallCeoScore != null ? `${currentScores.overallCeoScore}%` : "—"}
              </h3>
            </div>
            <span className="p-2.5 bg-indigo-500/10 rounded-lg border border-indigo-500/20 text-indigo-400">
              <Scale className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-500">Status Score Target: 90%</span>
            <span className={currentScores.overallCeoScore == null ? "text-slate-400" : currentScores.overallCeoScore >= 90 ? "text-emerald-400" : "text-amber-400"}>
              {currentScores.overallCeoScore == null ? "Belum terukur" : currentScores.overallCeoScore >= 90 ? "Passed" : "Degraded"}
            </span>
          </div>
        </div>

        {/* GOVERNANCE INDEX */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 h-24 w-24 bg-sky-600/5 rounded-full blur-2xl" />
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-mono uppercase tracking-wider">Governance Index (Cat L)</p>
              <h3 className="text-3xl font-extrabold text-white mt-1.5 font-mono">
                {currentScores.governanceScore != null ? `${currentScores.governanceScore}%` : "—"}
              </h3>
            </div>
            <span className="p-2.5 bg-sky-500/10 rounded-lg border border-sky-500/20 text-sky-400">
              <Shield className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-500">Stability index:</span>
            <span className="text-slate-300">{currentScores.executiveStability != null ? `${currentScores.executiveStability}%` : "—"}</span>
          </div>
        </div>

        {/* EXEC RELIABILITY */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 h-24 w-24 bg-violet-600/5 rounded-full blur-2xl" />
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-mono uppercase tracking-wider">Executive Reliability</p>
              <h3 className="text-3xl font-extrabold text-white mt-1.5 font-mono">
                {currentScores.executiveReliability != null ? `${currentScores.executiveReliability}%` : "—"}
              </h3>
            </div>
            <span className="p-2.5 bg-violet-500/10 rounded-lg border border-violet-500/20 text-violet-400">
              <Award className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-500">Policy Drift variance:</span>
            <span className="text-amber-400 font-medium">{currentScores.executiveDrift != null ? `+${currentScores.executiveDrift}%` : "—"}</span>
          </div>
        </div>

        {/* CONFLICT RESOLUTION */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 h-24 w-24 bg-amber-600/5 rounded-full blur-2xl" />
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-mono uppercase tracking-wider">Conflict Resolution</p>
              <h3 className="text-3xl font-extrabold text-white mt-1.5 font-mono">
                {currentScores.conflictResolutionRate != null ? `${currentScores.conflictResolutionRate}%` : "—"}
              </h3>
            </div>
            <span className="p-2.5 bg-amber-500/10 rounded-lg border border-amber-500/20 text-amber-500">
              <Zap className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-500">Decision accuracy:</span>
            <span className="text-emerald-400">{currentScores.decisionAccuracy != null ? `${currentScores.decisionAccuracy}%` : "—"}</span>
          </div>
        </div>

      </div>

      {/* EXECUTIVE TABS */}
      <div className="flex gap-2 border-b border-slate-800 pb-px">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 text-xs font-mono font-medium border-b-2 transition -mb-px ${
            activeTab === 'overview' 
              ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Overview Score & Alerts
        </button>
        <button
          onClick={() => setActiveTab('sessions')}
          className={`px-4 py-2 text-xs font-mono font-medium border-b-2 transition -mb-px ${
            activeTab === 'sessions' 
              ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Decision & Vote Board
        </button>
        <button
          onClick={() => setActiveTab('conflicts')}
          className={`px-4 py-2 text-xs font-mono font-medium border-b-2 transition -mb-px relative ${
            activeTab === 'conflicts' 
              ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Conflict Matrix
          {conflicts.filter(c => !c.resolved).length > 0 && (
            <span className="absolute top-1 right-2 inline-flex h-2 w-2 rounded-full bg-red-500" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('governance')}
          className={`px-4 py-2 text-xs font-mono font-medium border-b-2 transition -mb-px ${
            activeTab === 'governance' 
              ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Audit Ledger & Performance
        </button>
      </div>

      {/* DASHBOARD TABS RENDER */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn" id="executive-tab-overview">
          
          {/* LATEST STATUS & ALERTS VIEW */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* HISTORICAL TIMELINE CHART */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-semibold font-mono uppercase text-white mb-4 flex items-center justify-between">
                <span>Executive Stability Timeline</span>
                <span className="text-[10px] font-normal text-slate-500">DYNAMIC MULTI-AGENT STATE DATA</span>
              </h3>
              <div>
                <MeasurableChartContainer height={240}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorCeo" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorGov" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.15}/>
                          <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={10} fontStyle="monospace" />
                      <YAxis stroke="#64748b" fontSize={10} domain={[80, 100]} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', fontSize: '12px', fontFamily: 'monospace' }}
                      />
                      <Area type="monotone" dataKey="AI CEO Score" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorCeo)" />
                      <Area type="monotone" dataKey="Governance" stroke="#0ea5e9" strokeWidth={1} fillOpacity={1} fill="url(#colorGov)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </MeasurableChartContainer>
              </div>
            </div>

            {/* QUICK FORMULATE NEW EXECUTIVE REQUEST */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Cpu className="h-4.5 w-4.5 text-indigo-400" />
                <h3 className="text-sm font-semibold font-mono text-white">Trigger Fresh Board Evaluation Session</h3>
              </div>
              <p className="text-slate-400 text-xs mb-4">
                Input an operational theme below. The multi-agent council will instantly gather, formulate predictions, cast weighted confidence votes, and catalog potential conflicts under Section E specifications.
              </p>
              
              <form onSubmit={handleTriggerDecision} className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">Session Title</label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    required
                    placeholder="e.g., Core Node Shift: Migrate database models towards low latency Cloud SQL replicas"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-mono transition"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1">Session Description</label>
                  <textarea
                    rows={2}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    required
                    placeholder="Provide full description of the strategic proposal. The learning brain, causal logic, and twin profile engines will cross-evaluate against safety goals."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-mono transition"
                  />
                </div>
                
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingDecision || !formTitle || !formDescription}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-mono font-medium transition flex items-center gap-1.5"
                  >
                    {submittingDecision ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                    Initiate Council Vote
                  </button>
                </div>
              </form>
            </div>

          </div>

          {/* ACTIVE GOVERNANCE ALERTS PANEL */}
          <div className="space-y-6">
            
            {/* ACTIVE COUNCIL WARNING ALERTS */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5" id="executive-alerts-card">
              <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
                <span className="text-xs font-semibold font-mono uppercase text-white flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  Governance Alerts
                </span>
                <span className="text-xs font-mono bg-red-950/40 text-red-400 px-2 py-0.5 border border-red-900/30 rounded-full">
                  {governanceAlerts.filter(a => !a.resolved).length} Active
                </span>
              </div>
              
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {governanceAlerts.length === 0 ? (
                  <div className="text-center py-6 text-slate-500 text-xs font-mono">
                    <CheckCircle className="h-8 w-8 text-slate-700 mx-auto mb-2" />
                    All governance structures operating inside safety parameters. No alerts active.
                  </div>
                ) : (
                  governanceAlerts.map(alert => (
                    <div 
                      key={alert.id} 
                      className={`p-3.5 border rounded-lg text-xs transition ${
                        alert.resolved 
                          ? 'bg-slate-950/40 border-slate-900/50 opacity-60' 
                          : alert.severity === 'CRITICAL' 
                            ? 'bg-red-950/20 border-red-900 text-red-200' 
                            : alert.severity === 'HIGH' 
                              ? 'bg-amber-950/20 border-amber-900 text-amber-200'
                              : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-1">
                        <span className="font-semibold font-mono tracking-tight flex items-center gap-1">
                          <AlertOctagon className={`h-3.5 w-3.5 ${alert.resolved ? "text-slate-500" : "text-amber-500"}`} />
                          {alert.title}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded uppercase font-mono bg-slate-800/80 text-slate-400">
                          {alert.severity}
                        </span>
                      </div>
                      <p className="mt-1.5 text-slate-400 font-sans leading-relaxed text-[11px]">{alert.message}</p>
                      
                      {!alert.resolved && (
                        <div className="mt-2.5 pt-2 border-t border-slate-800/40 flex flex-col gap-1.5">
                          <span className="text-[10px] text-slate-500 font-mono">
                            <span className="font-semibold text-slate-400">Remediation:</span> {alert.remediationAction}
                          </span>
                          <button
                            onClick={() => handleResolveAlert(alert.id)}
                            disabled={actionLoading[alert.id]}
                            className="self-end px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-mono rounded border border-slate-700 flex items-center gap-1 transition"
                          >
                            {actionLoading[alert.id] ? <RefreshCw className="h-2.5 w-2.5 animate-spin" /> : null}
                            Acknowledge & Clear
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* DRIFT REPORTS & STATS */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <h3 className="text-xs font-semibold font-mono uppercase text-white mb-3 flex items-center gap-1">
                <Compass className="h-4 w-4 text-indigo-400" />
                Council Drift Auditor
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed font-sans mb-3">
                Tracking vote deviation indexes helps catch policy inconsistencies early. Watchdog self-calibrates score calculations using statistical divergence records.
              </p>
              
              <div className="space-y-2 border-t border-slate-800/60 pt-3 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500">Historical stability rate:</span>
                  <span className="text-slate-300">—</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Policy variation delta:</span>
                  <span className="text-slate-300">{currentScores.executiveDrift != null ? `~${currentScores.executiveDrift}%` : "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Stale decisions sensed:</span>
                  <span className="text-amber-400">
                    {decisions.filter(d => d.finalDecision === 'HELD_FOR_REVIEW' && !d.executed).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Active alerts count:</span>
                  <span className="text-slate-300">
                    {governanceAlerts.filter(a => !a.resolved).length}
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {activeTab === 'sessions' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn" id="executive-tab-sessions">
          
          {/* SESSIONS TIMELINE (LEFT SIDE) */}
          <div className="lg:col-span-1 space-y-4">
            <h3 className="text-xs font-semibold font-mono uppercase text-white tracking-widest px-1">Session Chronology</h3>
            
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
              {decisions.map(dec => (
                <div
                  key={dec.id}
                  onClick={() => setSelectedDecisionId(dec.id)}
                  className={`p-3.5 border rounded-xl cursor-pointer text-left transition ${
                    selectedDecisionId === dec.id 
                      ? 'bg-slate-900 border-indigo-500/80 shadow-md shadow-indigo-950/20' 
                      : 'bg-slate-950 border-slate-800 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex justify-between items-start gap-1">
                    <span className="text-[10px] text-slate-500 font-mono">{dec.id}</span>
                    <span className={`px-2 py-px text-[9px] rounded font-mono font-medium tracking-tight ${
                      dec.finalDecision === 'APPROVED' 
                        ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-900/30' 
                        : dec.finalDecision === 'REJECTED' 
                          ? 'bg-red-950/30 text-red-400 border border-red-900/30' 
                          : 'bg-amber-950/30 text-amber-500 border border-amber-900/30'
                    }`}>
                      {dec.finalDecision}
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-white mt-1.5 font-mono line-clamp-2">{dec.title}</h4>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{dec.description}</p>
                  
                  <div className="mt-3.5 pt-2.5 border-t border-slate-800/40 flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span>Consensus: {dec.consensusScore != null ? `${dec.consensusScore}%` : "—"}</span>
                    <span>Conflict: {dec.conflictScore}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SESSIONS DETAILED INSPECTION (RIGHT SIDE) */}
          <div className="lg:col-span-2 space-y-4">
            {selectedDecision ? (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6">
                
                {/* CORE TITLE INFO */}
                <div className="border-b border-slate-800 pb-4">
                  <div className="flex justify-between items-center text-xs font-mono text-slate-500 mb-1.5">
                    <span>VOTING SESSION ID: {selectedDecision.id}</span>
                    <span>{new Date(selectedDecision.timestamp).toLocaleString()}</span>
                  </div>
                  <h3 className="text-base font-bold text-white font-mono">{selectedDecision.title}</h3>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{selectedDecision.description}</p>
                </div>

                {/* CONSENSUS BOARD METRIC METERS */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-950/40 p-4 border border-slate-800/60 rounded-xl">
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 block uppercase">Consensus Ratios</span>
                    <span className="text-lg font-bold font-mono text-indigo-400">{selectedDecision.consensusScore != null ? `${selectedDecision.consensusScore}%` : "—"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 block uppercase">Disagreement Index</span>
                    <span className="text-lg font-bold font-mono text-amber-500">{selectedDecision.conflictScore}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 block uppercase">Majority Consensus</span>
                    <span className="text-lg font-bold font-mono text-slate-300">{selectedDecision.agreementIndex}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 block uppercase">Risk Density</span>
                    <span className="text-lg font-bold font-mono text-red-400">{selectedDecision.riskConcentrationIndex}%</span>
                  </div>
                </div>

                {/* SECTION B: INDIVIDUAL COUNCIL LOGS */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold font-mono uppercase text-slate-400">Delegate Ballots Cast</h4>
                  
                  <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                    {selectedDecision.votes.map(vote => (
                      <div key={vote.delegateId} className="bg-slate-950 border border-slate-800/80 rounded-xl p-3 text-xs">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-semibold text-white font-mono flex items-center gap-1.5">
                              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                              {vote.delegateName}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono block">Focus Areas: Subsystem Audit Node</span>
                          </div>
                          
                          <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase ${
                            vote.recommendation === 'APPROVE' 
                              ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/30' 
                              : vote.recommendation === 'HOLD' 
                                ? 'bg-amber-950/40 text-amber-400 border border-amber-900/30' 
                                : 'bg-red-950/40 text-red-400 border border-red-900/30'
                          }`}>
                            {vote.recommendation}
                          </span>
                        </div>
                        
                        <p className="mt-2 text-slate-400 font-sans leading-relaxed text-[11px] bg-slate-900/50 p-2 rounded-lg border border-slate-800/20">
                          {vote.reasoningSummary}
                        </p>
                        
                        <div className="mt-2.5 flex justify-start gap-4 text-[10px] font-mono text-slate-500">
                          <span>Confidence: {vote.confidence != null ? `${vote.confidence}%` : "—"}</span>
                          <span>Expected Gain: {vote.expectedGain != null ? `+${vote.expectedGain}%` : "—"}</span>
                          <span>Risk Coefficient: {vote.risk != null ? `${vote.risk}%` : "—"}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* SECTION K: MINORITY OPINION DISENT HIGHLIGHT */}
                {selectedDecision.minorityOpinionIndex > 0 && (
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-xs">
                    <span className="font-semibold font-mono text-amber-400 uppercase flex items-center gap-1">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                      Minority Disent Opinion (Index: {selectedDecision.minorityOpinionIndex}%)
                    </span>
                    <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                      Delegates challenging the primary majority recommendation indicate systemic trade-offs (e.g. speed vs stability). High minority indexes require manual validation parameters lock before executing.
                    </p>
                  </div>
                )}

              </div>
            ) : (
              <div className="text-center py-12 text-slate-500 bg-slate-900 border border-slate-800 rounded-xl font-mono text-xs">
                Select a voting session timeline node to inspect individual delegate recommendations.
              </div>
            )}
          </div>

        </div>
      )}

      {activeTab === 'conflicts' && (
        <div className="space-y-4 animate-fadeIn" id="executive-tab-conflicts">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
            <div>
              <h3 className="text-sm font-semibold font-mono uppercase text-white">Strategic Conflict Matrix (Section E)</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Automatically detects and logs reasoning, predictive, and operational differences between subsystems.
              </p>
            </div>
            <span className="text-xs font-mono bg-slate-900 text-slate-400 px-3 py-1 border border-slate-800 rounded-full">
              Sensed Conflicts: {conflicts.length}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {conflicts.length === 0 ? (
              <div className="md:col-span-2 text-center py-12 text-slate-500 bg-slate-900 border border-slate-800 rounded-xl font-mono text-xs">
                <CheckCircle className="h-8 w-8 text-slate-700 mx-auto mb-2" />
                No strategic conflict nodes active. Subsystem alignment is at 100%.
              </div>
            ) : (
              conflicts.map(conflict => (
                <div 
                  key={conflict.id}
                  className={`border rounded-xl p-5 space-y-4 transition text-left ${
                    conflict.resolved 
                      ? 'bg-slate-950/60 border-slate-800/60 opacity-60' 
                      : conflict.severity === 'CRITICAL' 
                        ? 'bg-red-950/10 border-red-900 text-red-200' 
                        : conflict.severity === 'HIGH' 
                          ? 'bg-amber-950/10 border-amber-900 text-amber-200'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-mono text-slate-500 block">CONFLICT NODE {conflict.id}</span>
                      <h4 className="text-sm font-bold font-mono text-white mt-1 uppercase flex items-center gap-1.5">
                        <AlertTriangle className={`h-4 w-4 ${conflict.resolved ? "text-slate-500" : "text-amber-500"}`} />
                        {conflict.conflictType}
                      </h4>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 text-[9px] rounded font-mono ${
                        conflict.severity === 'CRITICAL' 
                          ? 'bg-red-900/30 text-red-400' 
                          : conflict.severity === 'HIGH' 
                            ? 'bg-amber-900/30 text-amber-400' 
                            : 'bg-slate-800 text-slate-400'
                      }`}>
                        {conflict.severity}
                      </span>
                      
                      <span className={`px-2 py-0.5 text-[9px] rounded font-mono ${
                        conflict.resolved ? 'bg-emerald-900/30 text-emerald-400' : 'bg-red-900/20 text-red-400'
                      }`}>
                        {conflict.resolved ? "Resolved" : "Active Dispute"}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed bg-slate-950/40 p-3 rounded-lg border border-slate-800/30">
                    {conflict.description}
                  </p>

                  <div className="text-[11px] font-mono text-slate-500 flex flex-col gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      <span>Factions Involved:</span>
                      <span className="text-slate-300 text-[10px] bg-slate-800 px-1.5 py-0.5 rounded font-mono hover:text-white uppercase">{conflict.delegateA}</span>
                      <span className="text-[9px] text-slate-500 font-bold font-sans">VS</span>
                      <span className="text-slate-300 text-[10px] bg-slate-800 px-1.5 py-0.5 rounded font-mono hover:text-white uppercase">{conflict.delegateB}</span>
                    </div>
                    
                    {conflict.resolved ? (
                      <div className="bg-emerald-950/15 border border-emerald-900/20 p-2.5 rounded-lg text-emerald-400/90 mt-1">
                        <span className="font-semibold block text-[10px] uppercase">Remediation Action Applied:</span>
                        <p className="text-[11px] mt-0.5 leading-relaxed italic">{conflict.resolutionAction}</p>
                      </div>
                    ) : (
                      <div className="mt-2.5 flex justify-end">
                        <button
                          onClick={() => handleResolveConflict(conflict.id)}
                          disabled={actionLoading[conflict.id]}
                          className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-mono text-xs font-semibold rounded-lg flex items-center gap-1 transition"
                        >
                          {actionLoading[conflict.id] ? <RefreshCw className="h-3 w-3 animate-spin" /> : null}
                          Executive Interlock Override
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'governance' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn" id="executive-tab-governance">
          
          {/* SYSTEM OUTCOMES AUDIT PANEL (LEFT) */}
          <div className="lg:col-span-1 space-y-4">
            <h3 className="text-xs font-semibold font-mono uppercase text-white">Consensus Outcomes Track</h3>
            
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Logs the real-world statistical outcomes representing variance deviation against projected simulation estimates.
              </p>
              
              <div className="space-y-3">
                {outcomes.map(out => (
                  <div key={out.id} className="bg-slate-950 border border-slate-800/80 p-3 rounded-lg text-xs font-mono space-y-2">
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>OUTCOME NODE: {out.id}</span>
                      <span>Target: {out.decisionId}</span>
                    </div>
                    <span className="font-semibold text-white block">{out.outcomeMetric}</span>
                    
                    <div className="grid grid-cols-3 gap-2 text-center py-2 bg-slate-900/50 rounded border border-slate-800/20">
                      <div>
                        <span className="text-[9px] text-slate-500 block">PROJECTED</span>
                        <span className="text-slate-300">{out.projectedValue}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block">ACTUAL</span>
                        <span className="text-slate-300">{out.actualValue}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block">VARIANCE</span>
                        <span className={out.variancePct >= 0 ? "text-emerald-400" : "text-amber-500"}>
                          {out.variancePct >= 0 ? "+" : ""}{out.variancePct}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* SYSTEM AUDIT LOGS (RIGHT) */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold font-mono uppercase text-white">Executive Decision Ledger (Append-Only)</h3>
            
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                {auditLogs.map(log => (
                  <div key={log.id} className="flex gap-3 text-xs border-b border-slate-800/60 pb-3 last:border-0 last:pb-0 font-mono">
                    <span className="text-slate-500 text-[10px] pt-0.5 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                    
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white tracking-tight uppercase">{log.action}</span>
                        <span className="text-[9px] bg-slate-800 font-semibold px-2 py-0.5 rounded text-indigo-400 border border-slate-700/50 uppercase">
                          {log.operator}
                        </span>
                      </div>
                      <p className="text-slate-400 font-sans text-xs leading-relaxed">{log.details}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
