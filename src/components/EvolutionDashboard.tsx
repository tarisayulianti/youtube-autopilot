import React, { useState, useEffect } from "react";
import {
  Sparkles,
  GitPullRequest,
  Cpu,
  History,
  TrendingUp,
  AlertTriangle,
  Play,
  RotateCcw,
  Activity,
  CheckCircle,
  Database,
  ArrowRight,
  RefreshCw,
  Clock,
  ShieldAlert,
  Sliders,
  DollarSign,
  Briefcase
} from "lucide-react";

interface EvolutionCandidate {
  id: string;
  target: string;
  mutationType: string;
  title: string;
  description: string;
  originalConfig: Record<string, any>;
  mutatedConfig: Record<string, any>;
  status: "BACKLOG" | "PROPOSED" | "RUNNING" | "COMPLETED" | "DEPLOYED" | "ARCHIVED";
  confidenceScore: number | null;
  createdAt: string;
}

interface EvolutionSimulation {
  id: string;
  candidateId: string;
  expectedKPI: number | null;
  expectedRevenue: number | null;
  expectedCost: number | null;
  expectedRisk: number | null;
  expectedConfidence: number | null;
  simulatedAt: string;
}

interface EvolutionHistoryRecord {
  id: string;
  action: "GENERATE" | "MUTATE" | "SIMULATE" | "DEPLOY" | "ROLLBACK" | "ARCHIVE";
  candidateId?: string;
  description: string;
  timestamp: string;
}

interface EvolutionMetrics {
  totalCycles: number;
  totalCandidates: number;
  activeMutations: number;
  averageKPIImprovement: number;
  deployedCount: number;
  rollbackCount: number;
}

export default function EvolutionDashboard() {
  const [metrics, setMetrics] = useState<EvolutionMetrics>({
    totalCycles: 0,
    totalCandidates: 0,
    activeMutations: 0,
    averageKPIImprovement: 0,
    deployedCount: 0,
    rollbackCount: 0,
  });

  const [candidates, setCandidates] = useState<EvolutionCandidate[]>([]);
  const [simulations, setSimulations] = useState<EvolutionSimulation[]>([]);
  const [history, setHistory] = useState<EvolutionHistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<EvolutionCandidate | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/evolution");
      if (!res.ok) throw new Error("Failed to load evolution telemetry");
      const data = await res.json();
      setMetrics(data.metrics);
      setCandidates(data.candidates || []);
      setSimulations(data.simulations || []);
      setHistory(data.history || []);
      if (data.candidates && data.candidates.length > 0 && !selectedCandidate) {
        setSelectedCandidate(data.candidates[0]);
      }
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const triggerAnalysis = async () => {
    try {
      setActionLoading("analyze");
      setErrorMessage(null);
      setSuccessMessage(null);
      const res = await fetch("/api/evolution/analyze", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to trigger analysis cycle");
      setSuccessMessage("Autonomous evolution analysis complete. Proposed mutants registered.");
      await fetchData();
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const simulateCandidate = async (candidateId: string) => {
    try {
      setActionLoading(`sim-${candidateId}`);
      setErrorMessage(null);
      setSuccessMessage(null);
      const res = await fetch("/api/evolution/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Simulation failed");
      setSuccessMessage(`Simulation successful for Mutant ${candidateId}`);
      await fetchData();
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const deployMutation = async (candidateId: string) => {
    try {
      setActionLoading(`deploy-${candidateId}`);
      setErrorMessage(null);
      setSuccessMessage(null);
      const res = await fetch("/api/evolution/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId }),
      });
      const data = await res.json();
      if (!res.ok) {
        const errStr = data.errors ? data.errors.join(", ") : "Deployment failed";
        throw new Error(errStr);
      }
      setSuccessMessage(`Mutation ${candidateId} successfully deployed into live configuration parameters!`);
      await fetchData();
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const rollbackMutation = async (candidateId: string) => {
    try {
      setActionLoading(`rollback-${candidateId}`);
      setErrorMessage(null);
      setSuccessMessage(null);
      const res = await fetch("/api/evolution/rollback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId }),
      });
      const data = await res.json();
      if (!res.ok) {
        const errStr = data.errors ? data.errors.join(", ") : "Rollback failed";
        throw new Error(errStr);
      }
      setSuccessMessage(`Rollback complete. Restored baseline settings.`);
      await fetchData();
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const getSimForCandidate = (candId: string) => {
    return simulations.find((s) => s.candidateId === candId);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 min-h-[400px]">
        <RefreshCw className="h-10 w-10 text-emerald-500 animate-spin mb-4" />
        <span className="text-sm text-slate-500 font-medium">Powering up Evolution Core...</span>
      </div>
    );
  }

  return (
    <div className="p-6 bg-slate-50 min-h-screen text-slate-800 font-sans" id="evolution-dashboard-root">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-1 text-xs font-semibold bg-emerald-100 text-emerald-800 rounded-full">
              LEVEL 5 COGNITIVE
            </span>
            <span className="text-xs text-slate-400 font-mono">Module 29</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Sparkles className="h-8 w-8 text-emerald-500" />
            Autonomous Evolution Engine
          </h1>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl">
            Continuously analyzes performance history, research inputs, and experiments to mutate, simulate, and auto-deploy system-wide rules and models.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
            title="Refresh Diagnostics"
          >
            <RefreshCw className="h-5 w-5" />
          </button>
          <button
            onClick={triggerAnalysis}
            disabled={actionLoading !== null}
            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50"
          >
            <Cpu className="h-5 w-5" />
            {actionLoading === "analyze" ? "Analyzing..." : "Trigger Evolution Cycle"}
          </button>
        </div>
      </div>

      {/* Alert Notifications */}
      {errorMessage && (
        <div className="mb-6 p-4 bg-rose-50 border-l-4 border-rose-500 text-rose-800 rounded-r-lg flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold text-sm">Operation Aborted</p>
            <p className="text-xs mt-1 text-rose-700">{errorMessage}</p>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-800 rounded-r-lg flex items-start gap-3 animate-fade-in">
          <CheckCircle className="h-5 w-5 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold text-sm">System Promoted</p>
            <p className="text-xs mt-1 text-emerald-700">{successMessage}</p>
          </div>
        </div>
      )}

      {/* Metrics Banner */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">Evolution Cycles</span>
          <span className="text-2xl font-bold text-slate-800 mt-2">{metrics.totalCycles}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">Total Mutants</span>
          <span className="text-2xl font-bold text-slate-800 mt-2">{metrics.totalCandidates}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">Running Trials</span>
          <span className="text-2xl font-bold text-indigo-600 mt-2">{metrics.activeMutations}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">Avg KPI Lift</span>
          <span className="text-2xl font-bold text-emerald-600 mt-2">+{metrics.averageKPIImprovement}%</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">Active Deployments</span>
          <span className="text-2xl font-bold text-slate-800 mt-2">{metrics.deployedCount}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">Rollbacks Logged</span>
          <span className="text-2xl font-bold text-amber-600 mt-2">{metrics.rollbackCount}</span>
        </div>
      </div>

      {/* Main Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Mutant List / Candidate Ranking */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h2 className="font-bold text-slate-800 flex items-center gap-2">
                <GitPullRequest className="h-5 w-5 text-emerald-500" />
                Evolution Mutation Candidates & Backlog
              </h2>
              <span className="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-semibold">
                {candidates.length} Registered
              </span>
            </div>

            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
              {candidates.length === 0 ? (
                <div className="p-8 text-center text-slate-400">
                  No mutants registered yet. Click "Trigger Evolution Cycle" above.
                </div>
              ) : (
                candidates.map((cand) => {
                  const isSelected = selectedCandidate?.id === cand.id;
                  const sim = getSimForCandidate(cand.id);

                  return (
                    <div
                      key={cand.id}
                      onClick={() => setSelectedCandidate(cand)}
                      className={`p-4 hover:bg-slate-50 transition-colors cursor-pointer flex justify-between items-center ${
                        isSelected ? "bg-emerald-50/50 border-l-4 border-emerald-500" : ""
                      }`}
                    >
                      <div className="space-y-1.5 flex-1 min-w-0 pr-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-slate-900 text-sm truncate">{cand.title}</span>
                          <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase bg-slate-100 text-slate-600 rounded">
                            {cand.mutationType}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-1">{cand.description}</p>
                        <div className="flex items-center gap-4 text-[11px] text-slate-400">
                          <span className="flex items-center gap-1">
                            <Sliders className="h-3 w-3 text-slate-400" />
                            Target: <strong className="text-slate-600">{cand.target}</strong>
                          </span>
                          <span>Confidence: <strong className="text-emerald-600">{cand.confidenceScore != null ? `${cand.confidenceScore}%` : "—"}</strong></span>
                          {sim && <span className="text-emerald-600 font-bold">Simulated ({sim.expectedKPI != null ? `+${sim.expectedKPI}%` : "—"})</span>}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {cand.status === "DEPLOYED" ? (
                          <span className="px-2.5 py-1 text-xs font-semibold bg-emerald-100 text-emerald-800 rounded-full flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" /> Deployed
                          </span>
                        ) : cand.status === "ARCHIVED" ? (
                          <span className="px-2.5 py-1 text-xs font-semibold bg-slate-100 text-slate-500 rounded-full">
                            Archived / Reverted
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full">
                            Proposed
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Mutation Details, Simulation Projection, Config Diff */}
          {selectedCandidate && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <div className="flex justify-between items-start gap-4 flex-wrap">
                  <div>
                    <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">{selectedCandidate.id}</span>
                    <h3 className="text-xl font-bold text-slate-900 mt-1">{selectedCandidate.title}</h3>
                    <p className="text-slate-500 text-sm mt-1">{selectedCandidate.description}</p>
                  </div>
                  <div className="flex gap-2">
                    {!getSimForCandidate(selectedCandidate.id) && (
                      <button
                        onClick={() => simulateCandidate(selectedCandidate.id)}
                        disabled={actionLoading !== null}
                        className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors"
                      >
                        <Activity className="h-3.5 w-3.5 animate-pulse" />
                        Run KPI Simulator
                      </button>
                    )}
                    {selectedCandidate.status !== "DEPLOYED" && (
                      <button
                        onClick={() => deployMutation(selectedCandidate.id)}
                        disabled={actionLoading !== null || selectedCandidate.confidenceScore === null || selectedCandidate.confidenceScore < 70}
                        className={`px-3.5 py-1.5 text-white text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors ${
                          selectedCandidate.confidenceScore !== null && selectedCandidate.confidenceScore >= 70
                            ? "bg-emerald-600 hover:bg-emerald-700"
                            : "bg-slate-300 cursor-not-allowed"
                        }`}
                        title={selectedCandidate.confidenceScore === null ? "Belum ada data confidence" : selectedCandidate.confidenceScore < 70 ? "Confidence below 70% threshold" : ""}
                      >
                        <Play className="h-3.5 w-3.5" />
                        Deploy Mutant
                      </button>
                    )}
                    {selectedCandidate.status === "DEPLOYED" && (
                      <button
                        onClick={() => rollbackMutation(selectedCandidate.id)}
                        disabled={actionLoading !== null}
                        className="px-3.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Safety Rollback
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Simulation Result Block */}
              {getSimForCandidate(selectedCandidate.id) && (
                <div className="bg-emerald-50/40 border border-emerald-100 rounded-xl p-5">
                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mb-4">
                    <TrendingUp className="h-4 w-4 text-emerald-600" />
                    KPI Performance Projections
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white p-3 rounded-lg border border-slate-100 shadow-2xs">
                      <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">KPI Growth Lift</span>
                      <p className="text-xl font-bold text-emerald-600 mt-1">
                        {(() => { const v = getSimForCandidate(selectedCandidate.id)?.expectedKPI; return v != null ? `+${v}%` : "—"; })()}
                      </p>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-slate-100 shadow-2xs">
                      <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Revenue Uplift</span>
                      <p className="text-xl font-bold text-slate-800 mt-1 flex items-center">
                        <DollarSign className="h-4 w-4 text-slate-500 shrink-0" />
                        {getSimForCandidate(selectedCandidate.id)?.expectedRevenue ?? "—"}
                      </p>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-slate-100 shadow-2xs">
                      <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Extra Running Cost</span>
                      <p className="text-xl font-bold text-slate-800 mt-1 flex items-center">
                        <DollarSign className="h-4 w-4 text-slate-500 shrink-0" />
                        {getSimForCandidate(selectedCandidate.id)?.expectedCost ?? "—"}
                      </p>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-slate-100 shadow-2xs">
                      <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Risk Forecast</span>
                      <p className={`text-xl font-bold mt-1 ${
                        (getSimForCandidate(selectedCandidate.id)?.expectedRisk ?? 0) > 15 ? "text-rose-600" : "text-amber-600"
                      }`}>
                        {getSimForCandidate(selectedCandidate.id)?.expectedRisk != null ? `${getSimForCandidate(selectedCandidate.id)?.expectedRisk}%` : "—"}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Config Diff Panel */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                    <Database className="h-3 w-3 text-slate-400" />
                    Baseline Parameters
                  </h5>
                  <pre className="text-xs font-mono bg-slate-900 text-slate-300 p-3 rounded overflow-x-auto max-h-[150px]">
                    {JSON.stringify(selectedCandidate.originalConfig, null, 2)}
                  </pre>
                </div>

                <div className="bg-emerald-50/30 border border-emerald-100 rounded-lg p-4">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2 flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-emerald-500" />
                    Mutated Evolution Target
                  </h5>
                  <pre className="text-xs font-mono bg-emerald-950 text-emerald-200 p-3 rounded overflow-x-auto max-h-[150px]">
                    {JSON.stringify(selectedCandidate.mutatedConfig, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Timeline / History Audit logs */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h2 className="font-bold text-slate-800 flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
              <History className="h-5 w-5 text-emerald-500" />
              Evolution Timeline & History
            </h2>

            <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
              {history.length === 0 ? (
                <p className="text-slate-400 text-xs text-center p-4">Timeline is currently idle.</p>
              ) : (
                history.map((record) => {
                  let badgeColor = "bg-slate-100 text-slate-700";
                  if (record.action === "DEPLOY") badgeColor = "bg-emerald-100 text-emerald-800";
                  if (record.action === "GENERATE") badgeColor = "bg-indigo-100 text-indigo-800";
                  if (record.action === "SIMULATE") badgeColor = "bg-blue-100 text-blue-800";
                  if (record.action === "ROLLBACK") badgeColor = "bg-rose-100 text-rose-800";

                  return (
                    <div key={record.id} className="relative pl-5 border-l-2 border-slate-100 space-y-1">
                      <div className="absolute -left-[6px] top-1.5 h-2.5 w-2.5 rounded-full bg-slate-300 border-2 border-white" />
                      <div className="flex justify-between items-center text-[11px]">
                        <span className={`px-2 py-0.5 rounded font-bold text-[9px] uppercase tracking-wider ${badgeColor}`}>
                          {record.action}
                        </span>
                        <span className="text-slate-400 flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(record.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium leading-relaxed">{record.description}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-emerald-500" />
              Evolution Guardrails
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Confidence levels below <strong className="text-slate-800">70%</strong> are automatically blocked from instant deployment to avoid destabilizing core operations.
            </p>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex justify-between items-center text-xs">
              <span className="text-slate-600 font-medium">Automatic Rollbacks</span>
              <span className="text-emerald-700 font-bold bg-emerald-100/50 px-2.5 py-0.5 rounded">Enabled</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
