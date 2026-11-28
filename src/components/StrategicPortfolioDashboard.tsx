import React, { useState, useEffect } from "react";
import {
  Briefcase,
  TrendingUp,
  Shield,
  Zap,
  Activity,
  AlertTriangle,
  RefreshCw,
  Plus,
  Play,
  Pause,
  Sliders,
  CheckCircle,
  HelpCircle,
  DollarSign,
  ChevronRight,
  User,
  Heart
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";
import { MeasurableChartContainer } from "./MeasurableChartContainer";

export function StrategicPortfolioDashboard() {
  const [report, setReport] = useState<any>(null);
  const [strategies, setStrategies] = useState<any[]>([]);
  const [allocations, setAllocations] = useState<any[]>([]);
  const [risks, setRisks] = useState<any[]>([]);
  const [performances, setPerformances] = useState<any[]>([]);
  const [scores, setScores] = useState<any[]>([]);
  const [watchdogEvents, setWatchdogEvents] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Create strategy form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [formId, setFormId] = useState("");
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState("Discovery");
  const [formOwner, setFormOwner] = useState("Learning Brain");
  const [formConfidence, setFormConfidence] = useState(85);
  const [formExpectedLift, setFormExpectedLift] = useState(20);
  const [formActualLift, setFormActualLift] = useState(15);
  const [formBudgetWeight, setFormBudgetWeight] = useState(20);
  const [formRiskScore, setFormRiskScore] = useState(3);
  const [formStrategicAlignment, setFormStrategicAlignment] = useState(85);

  const [activeTab, setActiveTab] = useState<"overview" | "strategies" | "allocations" | "risks" | "performance">("overview");

  const loadData = async () => {
    setLoading(true);
    try {
      const repRes = await fetch("/api/portfolio/report");
      const stratRes = await fetch("/api/portfolio/strategies");
      const allocRes = await fetch("/api/portfolio/allocations");
      const riskRes = await fetch("/api/portfolio/risks");
      const perfRes = await fetch("/api/portfolio/performance");
      const scoreRes = await fetch("/api/portfolio/scores");
      const wdRes = await fetch("/api/portfolio/watchdog");

      if (repRes.ok) setReport(await repRes.json());
      if (stratRes.ok) setStrategies(await stratRes.json());
      if (allocRes.ok) setAllocations(await allocRes.json());
      if (riskRes.ok) setRisks(await riskRes.json());
      if (perfRes.ok) setPerformances(await perfRes.json());
      if (scoreRes.ok) setScores(await scoreRes.json());
      if (wdRes.ok) setWatchdogEvents(await wdRes.json());
    } catch (err) {
      console.error("Error loading strategic portfolio dataset:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const triggerAuditRun = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/portfolio/run", { method: "POST" });
      if (res.ok) {
        await loadData();
      }
    } catch (err) {
      console.error("Failed to run active portfolio optimizer pipeline:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEnforceAllocations = async () => {
    setLoading(true);
    try {
      // Re-map recommended budget weights directly to active initiatives
      const weightMapping: Record<string, number> = {};
      allocations.forEach(alloc => {
        weightMapping[alloc.strategyId] = alloc.recommendedBudgetWeight;
      });

      const res = await fetch("/api/portfolio/allocations/enforce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weights: weightMapping })
      });

      if (res.ok) {
        await loadData();
      }
    } catch (err) {
      console.error("Error enforcing recommended weights:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (strategyId: string, status: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/portfolio/strategies/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ strategyId, status })
      });
      if (res.ok) {
        await loadData();
      }
    } catch (err) {
      console.error("Error updating strategy capability status:", err);
    } finally {
      setLoading(false);
    }
  };

  const submitStrategy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formId || !formName) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/portfolio/strategies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          strategyId: formId,
          name: formName,
          category: formCategory,
          owner: formOwner,
          confidence: Number(formConfidence),
          expectedLift: Number(formExpectedLift),
          actualLift: Number(formActualLift),
          budgetWeight: Number(formBudgetWeight),
          riskScore: Number(formRiskScore),
          strategicAlignment: Number(formStrategicAlignment),
          status: 'ACTIVE'
        })
      });

      if (res.ok) {
        setShowAddForm(false);
        setFormId("");
        setFormName("");
        await loadData();
      }
    } catch (err) {
      console.error("Error creating strategic initiative:", err);
    } finally {
      setSubmitting(false);
    }
  };

  // Pre-seed some dummy trend scores for visual charts if DB list is currently empty
  const getScoreTrend = () => {
    if (scores && scores.length > 1) {
      return [...scores].reverse().map((s, idx) => ({
        index: `Run ${idx + 1}`,
        governance: s.overallGovernanceScore,
        accuracy: s.allocationAccuracy,
        health: s.portfolioHealth
      }));
    }
    // HONESTY (K4): no fabricated trend runs (was 4 invented Run 1-4 rows).
    // The chart renders empty until real score runs exist.
    return [];
  };

  // Radar chart metrics mapping for visual radar feedback
  const getRadarData = () => {
    if (!report || !report.score) {
      // HONESTY (K4): no fabricated radar values (was 90/92/94/85/80).
      return [];
    }
    const { score } = report;
    return [
      { subject: 'Allocation Accuracy', A: score.allocationAccuracy, fullMark: 100 },
      { subject: 'Portfolio Health', A: score.portfolioHealth, fullMark: 100 },
      { subject: 'Risk Governance', A: score.riskManagement, fullMark: 100 },
      { subject: 'Diversification Index', A: score.diversificationIndex, fullMark: 100 },
      { subject: 'Strategy Success Rate', A: score.strategySuccessRate, fullMark: 100 },
    ];
  };

  // Determine priority quadrants for Strategy Investment Matrix
  const getQuadrantStrategies = (quadrant: 'HH' | 'HL' | 'LH' | 'LL') => {
    return strategies.filter(s => {
      const isHighImpact = s.expectedLift >= 18;
      const isLowRisk = s.riskScore <= 4;
      if (quadrant === 'HH') return isHighImpact && isLowRisk; // High Impact + Low Risk
      if (quadrant === 'HL') return isHighImpact && !isLowRisk; // High Impact + High Risk
      if (quadrant === 'LH') return !isHighImpact && isLowRisk; // Low Impact + Low Risk
      return !isHighImpact && !isLowRisk;                     // Low Impact + High Risk
    });
  };

  const governanceScore = report?.score?.overallGovernanceScore ?? null;
  const healthIndex = report?.score?.portfolioHealth ?? null;
  const isHealthy = governanceScore != null && healthIndex != null && governanceScore >= 90 && healthIndex >= 90;

  return (
    <div className="p-6 bg-slate-950 text-slate-100 min-h-screen">
      {/* Upper Navigation Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-5 mb-6">
        <div>
          <div className="flex items-center gap-3 text-emerald-400 font-mono text-xs uppercase tracking-wider">
            <Briefcase className="w-4 h-4" />
            <span>Autonomous Autopilot Admin Portal</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mt-1 text-slate-50">
            Strategic Portfolio Governance
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Autonomic Capital Allocation Engine. Ranks, funds, balances, and retires strategic initiatives globally across creator ecosystems.
          </p>
        </div>

        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <button
            onClick={triggerAuditRun}
            disabled={loading}
            className="flex items-center gap-2 bg-slate-900 border border-slate-700 hover:border-emerald-500 hover:text-emerald-400 text-slate-300 font-medium text-xs px-4 py-2.5 rounded-lg transition-all duration-200"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Run Portfolio Audit
          </button>
          
          <button
            onClick={handleEnforceAllocations}
            disabled={loading || allocations.length === 0}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-lg shadow-lg shadow-emerald-500/10 transition-all duration-200"
          >
            <Sliders className="w-3.5 h-3.5" />
            Enforce Recommendations
          </button>
        </div>
      </div>

      {/* Main Stats Top Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div id="metric-governance-score" className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-5 relative overflow-hidden">
          <div className="text-xs font-mono uppercase text-slate-400 tracking-wider">Governance Index</div>
          <div className="text-4xl font-black mt-2 text-slate-50 flex items-baseline gap-2">
            {governanceScore ?? "—"}
            <span className="text-xs text-emerald-400 font-semibold font-mono">/100</span>
          </div>
          <div className="mt-3 text-xs flex items-center gap-1.5 text-slate-400">
            <span className={`w-2 h-2 rounded-full ${isHealthy ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`} />
            <span>System state: {isHealthy ? "Fully Certifiable (LEVEL 4)" : "Certification Warning"}</span>
          </div>
        </div>

        <div id="metric-portfolio-health" className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-5">
          <div className="text-xs font-mono uppercase text-slate-400 tracking-wider">Portfolio Health Index</div>
          <div className="text-4xl font-black mt-2 text-slate-50 flex items-baseline gap-2">
            {healthIndex ?? "—"}
            <span className="text-xs text-emerald-400 font-semibold font-mono">/100</span>
          </div>
          <div className="mt-3 text-xs text-slate-400">
            {healthIndex == null ? (
              <span className="text-slate-500 font-medium font-mono">Belum ada data</span>
            ) : healthIndex >= 90 ? (
              <span className="text-emerald-400 font-medium">Excellent capital yield flow</span>
            ) : (
              <span className="text-yellow-400 font-medium font-mono">Health below target threshold</span>
            )}
          </div>
        </div>

        <div id="metric-risk-index" className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-5">
          <div className="text-xs font-mono uppercase text-slate-400 tracking-wider">Portfolio Risk Index</div>
          <div className="text-4xl font-black mt-2 text-red-400 flex items-baseline gap-2">
            {report?.risk?.portfolioRiskIndex ?? "—"}
            <span className="text-xs text-slate-500 font-semibold">/100</span>
          </div>
          <div className="mt-3 text-xs text-slate-400 flex items-center gap-1">
            <Shield className="w-3.5 h-3.5 text-red-400" />
            <span>Diversification: {report?.risk?.diversificationScore != null ? `${report.risk.diversificationScore}%` : "—"}</span>
          </div>
        </div>

        <div id="metric-active-strategies" className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-5">
          <div className="text-xs font-mono uppercase text-slate-400 tracking-wider">Strategic Balance</div>
          <div className="text-4xl font-black mt-2 text-slate-50">
            {report?.activeStrategies ?? 0}
            <span className="text-slate-500 text-lg font-normal"> / {report?.totalStrategies ?? 0}</span>
          </div>
          <div className="mt-3 text-xs text-slate-400 font-mono">
            {report?.pausedStrategies ?? 0} paused | {report?.retiredStrategies ?? 0} retired
          </div>
        </div>
      </div>

      {/* Grid Tabs Selection */}
      <div className="flex border-b border-slate-800 mb-6 gap-2">
        <button
          onClick={() => setActiveTab("overview")}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-all duration-150 ${
            activeTab === "overview"
              ? "border-emerald-500 text-emerald-400"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          Overview Report
        </button>
        <button
          onClick={() => setActiveTab("strategies")}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-all duration-150 ${
            activeTab === "strategies"
              ? "border-emerald-500 text-emerald-400"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          Strategy Registry ({strategies.length})
        </button>
        <button
          onClick={() => setActiveTab("allocations")}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-all duration-150 ${
            activeTab === "allocations"
              ? "border-emerald-500 text-emerald-400"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          Capital Allocations Matrix
        </button>
        <button
          onClick={() => setActiveTab("risks")}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-all duration-150 ${
            activeTab === "risks"
              ? "border-emerald-500 text-emerald-400"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          Risk Management
        </button>
        <button
          onClick={() => setActiveTab("performance")}
          className={`py-3 px-5 text-sm font-semibold border-b-2 transition-all duration-150 ${
            activeTab === "performance"
              ? "border-emerald-500 text-emerald-400"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          Performance Opportunities
        </button>
      </div>

      {/* TAB CONTENTS: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Visual Charts */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-5">
              <h2 className="text-lg font-bold text-slate-50 mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                Historical Governance & Health Trends
              </h2>
              <div>
                <MeasurableChartContainer height={288}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={getScoreTrend()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="index" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155" }} />
                      <Legend />
                      <Line type="monotone" dataKey="governance" name="Overall Governance Score" stroke="#10b981" strokeWidth={3} activeDot={{ r: 8 }} />
                      <Line type="monotone" dataKey="health" name="Ecosystem Health Index" stroke="#06b6d4" strokeWidth={2} />
                      <Line type="monotone" dataKey="accuracy" name="Capital Allocation Accuracy" stroke="#8b5cf6" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </MeasurableChartContainer>
              </div>
            </div>

            {/* Watchdog Alerts Subsystem */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-5">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-50 flex items-center gap-2">
                  <AlertTriangle className="text-yellow-400 w-4 h-4" />
                  Ecosystem Watchdog Audit Events
                </h3>
                <span className="font-mono text-slate-500 text-xs">Category O Check</span>
              </div>

              <div className="space-y-3.5">
                {watchdogEvents.length > 0 ? (
                  watchdogEvents.map((evt, idx) => (
                    <div
                      key={evt.id || idx}
                      className={`border p-4 rounded-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                        evt.severity === 'CRITICAL' || evt.severity === 'HIGH'
                          ? "bg-red-950/20 border-red-900/40"
                          : evt.type === 'COMPLIANT_RUN'
                          ? "bg-emerald-950/10 border-emerald-900/40"
                          : "bg-yellow-950/10 border-yellow-900/40"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono leading-none font-bold ${
                              evt.severity === 'CRITICAL' || evt.severity === 'HIGH'
                                ? "bg-red-800/40 text-red-300"
                                : evt.type === 'COMPLIANT_RUN'
                                ? "bg-emerald-800/40 text-emerald-300"
                                : "bg-yellow-800/40 text-yellow-300"
                            }`}
                          >
                            {evt.severity || "MEDIUM"}
                          </span>
                          <span className="font-bold text-sm text-slate-200">{evt.type}</span>
                        </div>
                        <p className="text-xs text-slate-400 max-w-xl">{evt.description}</p>
                        {evt.remediationAction && (
                          <div className="text-xs text-slate-300/80 font-mono italic mt-1.5 flex items-center gap-1.5">
                            <span className="text-emerald-400">💡 Remediation:</span>
                            {evt.remediationAction}
                          </div>
                        )}
                      </div>

                      {evt.resolved ? (
                        <span className="text-xs text-emerald-450 font-semibold flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> Normal
                        </span>
                      ) : (
                        <button
                          onClick={triggerAuditRun}
                          className="bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs px-3 py-1.5 rounded border border-slate-700 font-semibold self-start md:self-center shrink-0"
                        >
                          Auto Heal
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-slate-500 font-mono text-xs">
                    No active watchdog alerts recorded. Run Portfolio Audit.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Radial Health Grid */}
          <div className="space-y-6">
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-5">
              <h3 className="text-lg font-bold text-slate-50 mb-3 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-400" />
                Growth Opportunity Radar
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Audit metrics scoring for Category O. Subsystems must sustain all scores above 90% threshold for Level 4 release.
              </p>
              
              <div className="flex justify-center items-center">
                <MeasurableChartContainer height={272}>
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={getRadarData()}>
                      <PolarGrid stroke="#334155" />
                      <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={9} />
                      <PolarRadiusAxis stroke="#334155" angle={30} domain={[0, 100]} />
                      <Radar name="CEO Core" dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.25} />
                    </RadarChart>
                  </ResponsiveContainer>
                </MeasurableChartContainer>
              </div>

              {/* Status Verification Checklist */}
              <div className="border-t border-slate-800/80 pt-4 mt-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Portfolio Health Metric</span>
                  <span className={`font-bold ${healthIndex != null && healthIndex >= 90 ? "text-emerald-400" : healthIndex == null ? "text-slate-400" : "text-red-400"}`}>
                    {healthIndex != null ? `${healthIndex}% (${healthIndex >= 90 ? "PASSED" : "FAILED"})` : "Belum ada data"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Allocation Accuracy Metric</span>
                  <span className={`font-bold ${report?.score?.allocationAccuracy != null && report.score.allocationAccuracy >= 90 ? "text-emerald-400" : report?.score?.allocationAccuracy == null ? "text-slate-400" : "text-red-400"}`}>
                    {report?.score?.allocationAccuracy != null ? `${report.score.allocationAccuracy}% (${report.score.allocationAccuracy >= 90 ? "PASSED" : "FAILED"})` : "Belum ada data"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Risk Governance Metric</span>
                  <span className={`font-bold ${report?.score?.riskManagement != null && report.score.riskManagement >= 90 ? "text-emerald-400" : report?.score?.riskManagement == null ? "text-slate-400" : "text-red-400"}`}>
                    {report?.score?.riskManagement != null ? `${report.score.riskManagement}% (${report.score.riskManagement >= 90 ? "PASSED" : "FAILED"})` : "Belum ada data"}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-5 space-y-3">
              <h4 className="text-sm font-bold text-slate-300 uppercase tracking-widest font-mono">Autonomic Directives</h4>
              <p className="text-xs text-slate-400">
                Direct budget weight redistributions sync back automatically to active Planner systems.
              </p>
              
              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={handleEnforceAllocations}
                  className="w-full text-center bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs py-2 px-3 rounded-lg transition-all"
                >
                  Direct Redistribute Capital Weights
                </button>
                <button
                  onClick={async () => {
                    setLoading(true);
                    await fetch("/api/portfolio/reset", { method: "POST" });
                    await loadData();
                  }}
                  className="w-full text-center bg-slate-950 hover:bg-red-950/20 text-slate-450 border border-slate-850 hover:border-red-900/40 font-semibold text-xs py-2 px-3 rounded-lg transition-all"
                >
                  Reset Portfolio Defaults
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENTS: STRATEGY REGISTRY */}
      {activeTab === "strategies" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-800 mb-4 gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-50">Ecosystem Strategy Registry</h3>
                <p className="text-xs text-slate-400">Register and balance high-impact promotional workflows and channels.</p>
              </div>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="flex items-center gap-1.5 self-start bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs px-3.5 py-2 rounded-lg transition-all"
              >
                <Plus className="w-4 h-4" />
                Register New Strategy
              </button>
            </div>

            {/* Manual Registration Form Container */}
            {showAddForm && (
              <form onSubmit={submitStrategy} className="bg-slate-950 border border-slate-800 p-5 rounded-xl mb-6 space-y-4">
                <h4 className="text-sm font-bold border-b border-slate-850 pb-2 text-slate-200">Register Strategic Initiative</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Strategy ID</label>
                    <input
                      type="text"
                      value={formId}
                      onChange={e => setFormId(e.target.value)}
                      placeholder="e.g. strat-seo-optim"
                      className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-slate-100 w-full"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Strategy Name</label>
                    <input
                      type="text"
                      value={formName}
                      onChange={e => setFormName(e.target.value)}
                      placeholder="e.g. Retention Optimization"
                      className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-slate-100 w-full"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Category Group</label>
                    <select
                      value={formCategory}
                      onChange={e => setFormCategory(e.target.value)}
                      className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-slate-100 w-full"
                    >
                      <option value="Discovery">Discovery & Rank</option>
                      <option value="Outreach">Audience Outreach</option>
                      <option value="Structured Content">Structured Content</option>
                      <option value="Retention">Viewer Retention</option>
                      <option value="Brand Loyalty">Brand Loyalty</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Expected Lift (%)</label>
                    <input
                      type="number"
                      value={formExpectedLift}
                      onChange={e => setFormExpectedLift(Number(e.target.value))}
                      className="bg-slate-900 border border-slate-750 p-1.5 rounded text-xs text-slate-100 w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Actual Lift (%)</label>
                    <input
                      type="number"
                      value={formActualLift}
                      onChange={e => setFormActualLift(Number(e.target.value))}
                      className="bg-slate-900 border border-slate-750 p-1.5 rounded text-xs text-slate-100 w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Confidence (%)</label>
                    <input
                      type="number"
                      value={formConfidence}
                      onChange={e => setFormConfidence(Number(e.target.value))}
                      className="bg-slate-900 border border-slate-750 p-1.5 rounded text-xs text-slate-100 w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Strategic Alignment</label>
                    <input
                      type="number"
                      value={formStrategicAlignment}
                      onChange={e => setFormStrategicAlignment(Number(e.target.value))}
                      className="bg-slate-900 border border-slate-750 p-1.5 rounded text-xs text-slate-100 w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Risk Score (1-10)</label>
                    <input
                      type="number"
                      value={formRiskScore}
                      min="1"
                      max="10"
                      onChange={e => setFormRiskScore(Number(e.target.value))}
                      className="bg-slate-900 border border-slate-750 p-1.5 rounded text-xs text-slate-100 w-full"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 border-t border-slate-850 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="bg-slate-900 hover:bg-slate-800 text-slate-350 px-3.5 py-1.5 rounded text-xs border border-slate-750"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold px-4 py-1.5 rounded text-xs transition"
                  >
                    {submitting ? "Saving..." : "Save Registry"}
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-40 tracking-wider uppercase font-mono text-[10px]">
                    <th className="py-3 px-4">Strategy ID</th>
                    <th className="py-3 px-2">Initiative</th>
                    <th className="py-3 px-2">Category</th>
                    <th className="py-3 px-2">Owner</th>
                    <th className="py-3 px-2 text-center">Confidence</th>
                    <th className="py-3 px-2 text-center">Expected Lift</th>
                    <th className="py-3 px-2 text-center">Actual Lift</th>
                    <th className="py-3 px-2 text-center">Weight</th>
                    <th className="py-3 px-2 text-center">Risk Score</th>
                    <th className="py-3 px-2 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900">
                  {strategies.map((strat) => (
                    <tr key={strat.strategyId} className="hover:bg-slate-900/30 transition-all">
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-350">{strat.strategyId}</td>
                      <td className="py-3.5 px-2 font-bold text-slate-100">{strat.name}</td>
                      <td className="py-3.5 px-2">
                        <span className="bg-slate-800 text-slate-300 text-[10px] font-semibold px-2 py-0.5 rounded font-mono">
                          {strat.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-2 text-xs text-slate-300 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-550" />
                        {strat.owner}
                      </td>
                      <td className="py-3.5 px-2 text-center font-mono text-xs">{strat.confidence}%</td>
                      <td className="py-3.5 px-2 text-center font-mono text-xs text-emerald-400">+{strat.expectedLift}%</td>
                      <td className="py-3.5 px-2 text-center font-mono text-xs text-cyan-400">+{strat.actualLift}%</td>
                      <td className="py-3.5 px-2 text-center font-bold text-xs font-mono text-violet-400">{strat.budgetWeight}%</td>
                      <td className="py-3.5 px-2 text-center">
                        <span className={`font-mono font-bold text-xs ${strat.riskScore > 5 ? "text-red-400" : "text-slate-300"}`}>
                          {strat.riskScore}/10
                        </span>
                      </td>
                      <td className="py-3.5 px-2 text-center">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono leading-none font-bold ${
                          strat.status === 'ACTIVE'
                            ? "bg-emerald-950 text-emerald-300 border border-emerald-900"
                            : strat.status === 'SCALED'
                            ? "bg-cyan-950 text-cyan-300 border border-cyan-900 animate-pulse"
                            : strat.status === 'PAUSED'
                            ? "bg-yellow-950 text-yellow-300 border border-yellow-900"
                            : "bg-slate-900 text-slate-450 border border-slate-800"
                        }`}>
                          {strat.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          {strat.status !== 'PAUSED' && strat.status !== 'RETIRED' ? (
                            <button
                              onClick={() => handleStatusChange(strat.strategyId, 'PAUSED')}
                              title="Pause strategy"
                              className="p-1 px-2.5 bg-slate-900 hover:bg-yellow-950/40 text-yellow-500 border border-slate-800 hover:border-yellow-900 text-[10px] font-semibold rounded"
                            >
                              Pause
                            </button>
                          ) : (
                            strat.status === 'PAUSED' && (
                              <button
                                onClick={() => handleStatusChange(strat.strategyId, 'ACTIVE')}
                                title="Resume strategy"
                                className="p-1 px-2.5 bg-slate-900 hover:bg-emerald-950/40 text-emerald-500 border border-slate-800 hover:border-emerald-900 text-[10px] font-semibold rounded"
                              >
                                Resume
                              </button>
                            )
                          )}
                          {strat.status !== 'RETIRED' && (
                            <button
                              onClick={() => handleStatusChange(strat.strategyId, 'RETIRED')}
                              title="Retire strategy"
                              className="p-1 px-2.5 bg-slate-900 hover:bg-red-950/40 text-red-500 border border-slate-800 hover:border-red-900 text-[10px] font-semibold rounded"
                            >
                              Retire
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENTS: CAPITAL MATRIX */}
      {activeTab === "allocations" && (
        <div className="space-y-6">
          {/* Priority Matrix Overview Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-xl">
              <h3 className="text-base font-bold text-slate-100 mb-3 flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-emerald-400" />
                Capital Allocation Recommendations
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Compares the current budget weights enforced in the Planner vs. recommended allocations based on strategic yield indexes.
              </p>

              <div className="space-y-3">
                {allocations.map(alloc => (
                  <div key={alloc.strategyId} className="bg-slate-950 p-4 border border-slate-850 rounded-xl relative">
                    <div className="flex justify-between items-start mb-1.5">
                      <div>
                        <span className="font-bold text-sm text-slate-50">{alloc.strategyName}</span>
                        <div className="text-[10px] font-mono text-slate-450 mt-0.5">Strategy ID: {alloc.strategyId}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono leading-none font-bold ${
                        alloc.direction === 'INCREASE'
                          ? "bg-emerald-950 text-emerald-300"
                          : alloc.direction === 'REDUCE'
                          ? "bg-red-950 text-red-300"
                          : alloc.direction === 'TERMINATE'
                          ? "bg-slate-900 text-slate-400"
                          : "bg-slate-800 text-slate-350"
                      }`}>
                        {alloc.direction}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-3 border-t border-slate-900 pt-2.5 mt-2.5">
                      <div className="text-center bg-slate-900/40 p-1.5 rounded">
                        <div className="text-[9px] font-mono uppercase text-slate-500">Allocation Score</div>
                        <div className="text-sm font-black text-slate-50 mt-0.5">{alloc.allocationScore}</div>
                      </div>
                      <div className="text-center bg-slate-900/40 p-1.5 rounded">
                        <div className="text-[9px] font-mono uppercase text-slate-500">Current Weight</div>
                        <div className="text-sm font-black text-slate-450 mt-0.5">{alloc.currentBudgetWeight}%</div>
                      </div>
                      <div className="text-center bg-slate-900/40 p-1.5 rounded border border-emerald-950">
                        <div className="text-[9px] font-mono uppercase text-slate-400">Recommended</div>
                        <div className="text-sm font-black text-emerald-400 mt-0.5">{alloc.recommendedBudgetWeight}%</div>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-400 italic mt-2.5 leading-relaxed bg-slate-900/20 p-2 rounded border border-slate-900">
                      💡 {alloc.recommendationReason}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quadrant Visual Matrix */}
            <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-xl flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 mb-1 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  Strategy Investment Matrix (Quadrant View)
                </h3>
                <p className="text-xs text-slate-400 mb-4">Focus quadrant maps according to impact levels vs risk limits.</p>
              </div>

              <div className="grid grid-cols-2 gap-3 aspect-square w-full max-w-sm mx-auto my-3">
                {/* Quadrant 1: High Impact + Low Risk */}
                <div className="bg-emerald-950/20 border border-dashed border-emerald-500/40 p-3 rounded-lg flex flex-col justify-between">
                  <span className="text-[9px] font-bold font-mono text-emerald-400 leading-none">HIGH IMPACT + LOW RISK</span>
                  <div className="mt-2 space-y-1">
                    {getQuadrantStrategies('HH').map((s) => (
                      <div key={s.strategyId} className="text-[11px] bg-slate-950 px-2 py-0.5 rounded border border-slate-800 font-medium truncate">
                        🎯 {s.name}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quadrant 2: High Impact + High Risk */}
                <div className="bg-purple-950/10 border border-dashed border-purple-500/30 p-3 rounded-lg flex flex-col justify-between">
                  <span className="text-[9px] font-bold font-mono text-purple-400 leading-none">HIGH IMPACT + HIGH RISK</span>
                  <div className="mt-2 space-y-1">
                    {getQuadrantStrategies('HL').map((s) => (
                      <div key={s.strategyId} className="text-[11px] bg-slate-950 px-2 py-0.5 rounded border border-slate-800 font-medium truncate">
                        ⚡ {s.name}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quadrant 3: Low Impact + Low Risk */}
                <div className="bg-cyan-950/15 border border-dashed border-cyan-500/20 p-3 rounded-lg flex flex-col justify-between">
                  <span className="text-[9px] font-bold font-mono text-cyan-400 leading-none">LOW IMPACT + LOW RISK</span>
                  <div className="mt-2 space-y-1">
                    {getQuadrantStrategies('LH').map((s) => (
                      <div key={s.strategyId} className="text-[11px] bg-slate-950 px-2 py-0.5 rounded border border-slate-800 font-semibold truncate">
                        🐢 {s.name}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quadrant 4: Low Impact + High Risk */}
                <div className="bg-red-950/10 border border-dashed border-red-500/20 p-3 rounded-lg flex flex-col justify-between">
                  <span className="text-[9px] font-bold font-mono text-red-400 leading-none">LOW IMPACT + HIGH RISK</span>
                  <div className="mt-2 space-y-1 text-slate-500 text-xs">
                    {getQuadrantStrategies('LL').map((s) => (
                      <div key={s.strategyId} className="text-[11px] bg-slate-950 px-2 py-0.5 rounded border border-slate-850 font-semibold truncate">
                        ⚠️ {s.name}
                      </div>
                    ))}
                    {getQuadrantStrategies('LL').length === 0 && (
                      <span className="italic block py-2">No overlapping high risk strategies detected</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-450 border-t border-slate-850 pt-2.5 mt-2 font-mono leading-relaxed">
                🚩 **Autonomic Directive**: Auto-retire any low impact + high risk strategy to prevent capital leakage.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENTS: RISK */}
      {activeTab === "risks" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-xl">
              <h3 className="text-base font-bold text-slate-100 mb-2">Ecosystem Concentration (HHI)</h3>
              <p className="text-xs text-slate-400 mb-4">
                Measures how heavily resources are structured inside single areas. Low index limits exposure.
              </p>
              
              <div className="text-center py-6 bg-slate-950 border border-slate-850 rounded-xl">
                <div className="text-[55px] font-black tracking-tight text-yellow-500">
                  {report?.risk?.concentrationScore ?? "—"}
                  <span className="text-xs text-slate-450">/100</span>
                </div>
                <div className="text-xs font-mono font-bold text-slate-300 mt-2">MEDIUM RESOURCE CLUMPING</div>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-xl">
              <h3 className="text-base font-bold text-slate-100 mb-2">Diversification Index</h3>
              <p className="text-xs text-slate-400 mb-4">
                Grades safety margins based on unique visual tracks and categories spread.
              </p>

              <div className="text-center py-6 bg-slate-950 border border-slate-850 rounded-xl">
                <div className="text-[55px] font-black tracking-tight text-emerald-400">
                  {report?.risk?.diversificationScore ?? "—"}
                  <span className="text-xs text-slate-405">/100</span>
                </div>
                <div className="text-xs font-mono font-bold text-slate-350 mt-2">STABLE MULTI-CATEGORY EXPOSURE</div>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800/80 p-5 rounded-xl">
              <h3 className="text-base font-bold text-slate-100 mb-2">Strategic Dependencies</h3>
              <p className="text-xs text-slate-400 mb-4">
                Identifies dependency risk on individual platforms or specific marketing channels.
              </p>

              <div className="text-center py-6 bg-slate-950 border border-slate-850 rounded-xl">
                <div className="text-[55px] font-black tracking-tight text-cyan-400">
                  {report?.risk?.strategicDependencyScore ?? "—"}
                  <span className="text-xs text-slate-450">/100</span>
                </div>
                <div className="text-xs font-mono font-bold text-slate-350 mt-2">DOCK LEVEL COMPLIANT</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENTS: PERFORMANCE */}
      {activeTab === "performance" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-5">
            <h3 className="text-base font-bold text-slate-100 mb-4">Ecosystem Efficiency Ratios</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {performances.map(perf => (
                <div key={perf.id} className="bg-slate-950 border border-slate-850 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm text-slate-100">{perf.strategyName}</span>
                    <span className="bg-slate-800 text-[10px] text-violet-400 px-2 py-0.5 rounded font-mono font-bold">
                      Growth: {perf.growthIndex}%
                    </span>
                  </div>

                  <div className="flex border-t border-slate-900 pt-2.5 justify-between text-xs font-mono text-slate-400">
                    <span>Performance Variance:</span>
                    <span className={`${perf.variancePct >= 0 ? "text-emerald-400 font-bold" : "text-red-400 font-bold"}`}>
                      {perf.variancePct >= 0 ? `+${perf.variancePct}%` : `${perf.variancePct}%`}
                    </span>
                  </div>

                  <div className="flex justify-between text-xs font-mono text-slate-400">
                    <span>Efficiency Ratio Value:</span>
                    <span className="text-cyan-400 font-bold">{perf.efficiencyRatio}x</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
