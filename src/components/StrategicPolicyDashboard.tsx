import React, { useState, useEffect } from "react";
import {
  Shield,
  Zap,
  Activity,
  AlertTriangle,
  RefreshCw,
  Cpu,
  CheckCircle,
  FileText,
  Lock,
  Plus,
  Play,
  RotateCcw,
  Sliders,
  History,
  XCircle,
  AlertCircle
} from "lucide-react";

export function StrategicPolicyDashboard() {
  const [policies, setPolicies] = useState<any[]>([]);
  const [conflicts, setConflicts] = useState<any[]>([]);
  const [violations, setViolations] = useState<any[]>([]);
  const [enforcements, setEnforcements] = useState<any[]>([]);
  // K4 follow-up — state awal null = belum ada data (dulu: 94/96/100/95
  // karangan yang tampil sebelum fetch selesai).
  const [scores, setScores] = useState<any>({
    overallPolicyAlignment: null,
    policyDriftSafety: null,
    resolvedPolicyConflictsRate: null,
    overallPolicyHealth: null
  });
  const [loading, setLoading] = useState(false);
  const [compileOutput, setCompileOutput] = useState<string[]>([]);
  const [isCompiling, setIsCompiling] = useState(false);

  // Form State for creating custom policy manually
  const [newPolicyName, setNewPolicyName] = useState("");
  const [newPolicyDesc, setNewPolicyDesc] = useState("");
  const [newTargetProp, setNewTargetProp] = useState("sensationalismIndex");
  const [newConstraint, setNewConstraint] = useState("less_than");
  const [newLimit, setNewLimit] = useState("40");
  const [newSeverity, setNewSeverity] = useState("HIGH");

  const [activeTab, setActiveTab] = useState<"policies" | "conflicts" | "firewall" | "compilation">("policies");

  const fetchData = async () => {
    setLoading(true);
    try {
      const polRes = await fetch("/api/policy/policies");
      const confRes = await fetch("/api/policy/conflicts");
      const violRes = await fetch("/api/policy/violations");
      const enfRes = await fetch("/api/policy/enforcements");
      const scoreRes = await fetch("/api/policy/scores");

      if (polRes.ok) setPolicies(await polRes.json());
      if (confRes.ok) setConflicts(await confRes.json());
      if (violRes.ok) setViolations(await violRes.json());
      if (enfRes.ok) setEnforcements(await enfRes.json());
      if (scoreRes.ok) setScores(await scoreRes.json());
    } catch (err) {
      console.error("Failed to load strategic policies dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCompile = async () => {
    setIsCompiling(true);
    setActiveTab("compilation");
    setCompileOutput([
      `[info] ${new Date().toISOString()} - Initiating Doctrine Compilation Framework v1.0.0...`,
      `[info] ${new Date().toISOString()} - Loading Active Strategic Doctrines...`
    ]);

    try {
      const res = await fetch("/api/policy/compile", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setCompileOutput(prev => [
          ...prev,
          `[success] Compiled strategic doctrines into policies. New policies generated count: ${data.compiledCount}`,
          `[info] Dynamic constraints successfully registered in Policy Firewall Engine.`,
          `[info] Reloading database entries...`
        ]);
        fetchData();
      } else {
        throw new Error("Compilation endpoint returned error code");
      }
    } catch (err: any) {
      setCompileOutput(prev => [
        ...prev,
        `[error] Doctrine-to-Policy Compilation aborted: ${err.message}`
      ]);
    } finally {
      setIsCompiling(false);
    }
  };

  const handleTriggerWatchdog = async () => {
    setLoading(true);
    try {
      await fetch("/api/policy/run-watchdog", { method: "POST" });
      fetchData();
    } catch (err) {
      console.error("Failed executing policy watchdog run", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPolicyName || !newPolicyDesc) return;

    setLoading(true);
    try {
      const res = await fetch("/api/policy/policies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newPolicyName,
          description: newPolicyDesc,
          targetProperty: newTargetProp,
          ruleConstraint: newConstraint,
          ruleValue: parseFloat(newLimit) || newLimit,
          severity: newSeverity,
          enabled: true
        })
      });

      if (res.ok) {
        setNewPolicyName("");
        setNewPolicyDesc("");
        setNewTargetProp("sensationalismIndex");
        setNewConstraint("less_than");
        setNewLimit("40");
        setNewSeverity("HIGH");
        fetchData();
      }
    } catch (err) {
      console.error("Failed creating manual policy constraint", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6" id="strategic-policy-dashboard-container">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 text-slate-500 text-xs font-mono uppercase tracking-widest">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
            Systemic Policy Enforcement Layer (Module 26 Patch C)
          </div>
          <h1 className="text-2xl font-bold font-sans text-slate-800 tracking-tight mt-1">
            Strategic Policy Engine &amp; Firewall
          </h1>
          <p className="text-sm text-slate-500 max-w-2xl mt-0.5">
            Compiles executive doctrines into strictly enforceable operational constraints. Restricts both proposed ideas and active channel execution tasks.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={handleTriggerWatchdog}
            disabled={loading}
            className="flex items-center gap-1.5 py-1.5 px-3 border border-slate-200 hover:bg-slate-50 rounded text-slate-700 text-xs font-medium transition cursor-pointer"
            id="btn-policy-watchdog-audit"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Run Lifecycle Audit
          </button>
          
          <button
            onClick={handleCompile}
            disabled={loading || isCompiling}
            className="flex items-center gap-1.5 py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-medium shadow-sm transition cursor-pointer"
            id="btn-policy-doctrine-compile"
          >
            <Sliders className="h-3.5 w-3.5" />
            Compile Doctrines
          </button>
        </div>
      </div>

      {/* METRIC CARD WIDGETS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Policy Health Score */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center gap-4" id="metric-policy-health">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-mono text-slate-400 uppercase tracking-widest">Policy Health</div>
            <div className="text-2xl font-bold text-slate-800 mt-0.5">{scores.overallPolicyHealth != null ? `${scores.overallPolicyHealth}%` : "—"}</div>
            <div className="text-[10px] text-emerald-600 font-medium flex items-center gap-0.5 mt-0.5">
              <CheckCircle className="h-3 w-3" /> {scores.overallPolicyHealth != null ? "Fully Compliant" : "Belum ada data"}
            </div>
          </div>
        </div>

        {/* Alignment Indices */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center gap-4" id="metric-policy-overlap">
          <div className="p-3 bg-violet-50 text-violet-600 rounded-lg">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-mono text-slate-400 uppercase tracking-widest font-sans">Alignment Score</div>
            <div className="text-2xl font-bold text-slate-800 mt-0.5">{scores.overallPolicyAlignment != null ? `${scores.overallPolicyAlignment}%` : "—"}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">{scores.overallPolicyAlignment != null ? "Weighted average alignment" : "Belum ada data"}</div>
          </div>
        </div>

        {/* Drift Status */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center gap-4" id="metric-policy-drift">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-mono text-slate-400 uppercase tracking-widest">Drift Safety</div>
            <div className="text-2xl font-bold text-slate-800 mt-0.5">{scores.policyDriftSafety != null ? `${scores.policyDriftSafety}%` : "—"}</div>
            <div className="text-[10px] text-emerald-600 font-medium flex items-center gap-0.5 mt-0.5">
              {scores.policyDriftSafety != null ? "Stable Drift Margin" : "Belum ada data"}
            </div>
          </div>
        </div>

        {/* Enforcers Intercepted */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center gap-4" id="metric-policy-enforced">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-lg">
            <Lock className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-mono text-slate-400 uppercase tracking-widest">Intercepts Logs</div>
            <div className="text-2xl font-bold text-rose-600 mt-0.5">{enforcements.filter(e => !e.allowed).length} Action blocks</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Enforcement firewall rules active</div>
          </div>
        </div>
      </div>

      {/* TABS SELECTOR */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab("policies")}
          className={`pb-3 relative transition cursor-pointer ${activeTab === "policies" ? "text-indigo-600 border-b-2 border-indigo-600 font-semibold" : "text-slate-500 hover:text-slate-800"}`}
        >
          Enforced Policy Rules ({policies.length})
        </button>
        <button
          onClick={() => setActiveTab("conflicts")}
          className={`pb-3 relative transition cursor-pointer ${activeTab === "conflicts" ? "text-indigo-600 border-b-2 border-indigo-600 font-semibold" : "text-slate-500 hover:text-slate-800"}`}
        >
          Rule Conflict Solver ({conflicts.length})
        </button>
        <button
          onClick={() => setActiveTab("firewall")}
          className={`pb-3 relative transition cursor-pointer ${activeTab === "firewall" ? "text-indigo-600 border-b-2 border-indigo-600 font-semibold" : "text-slate-500 hover:text-slate-800"}`}
        >
          Firewall Intercept Logs ({enforcements.length + violations.length})
        </button>
        <button
          onClick={() => setActiveTab("compilation")}
          className={`pb-3 relative transition cursor-pointer ${activeTab === "compilation" ? "text-indigo-600 border-b-2 border-indigo-600 font-semibold" : "text-slate-500 hover:text-slate-800"}`}
        >
          Compiler Diagnostics Console
        </button>
      </div>

      {/* CORE CONTENT LAYOUTS */}
      {activeTab === "policies" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* POLICIES GRID (LEFT/CENTER) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                <div className="text-xs font-mono font-bold text-slate-700 uppercase tracking-wider">Active Policy Rules</div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono">Continuous Protection Active</span>
              </div>
              <div className="divide-y divide-slate-100">
                {policies.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-sm">No policies generated. Access compilation or create manually.</div>
                ) : (
                  policies.map(pol => (
                    <div key={pol.id} className="p-5 flex justify-between items-start gap-4 hover:bg-slate-50 transition" id={`policy-row-${pol.id}`}>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-slate-850 font-sans">{pol.name}</h3>
                          <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
                            pol.severity === "CRITICAL" ? "bg-rose-50 text-rose-700 border border-rose-200" :
                            pol.severity === "HIGH" ? "bg-amber-50 text-amber-700 border border-amber-200" : "bg-blue-50 text-blue-700 border border-blue-200"
                          }`}>
                            {pol.severity}
                          </span>
                          {!pol.enabled && (
                            <span className="text-[9px] bg-slate-100 text-slate-500 px-1 py-0.2 rounded font-semibold uppercase">Muted</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">{pol.description}</p>
                        <div className="flex items-center gap-4 text-[10px] text-slate-400 font-mono pt-1">
                          <div>Target Parameter: <strong className="text-slate-600">{pol.targetProperty}</strong></div>
                          <div>Rule Constraint: <strong className="text-slate-600">{pol.ruleConstraint} {pol.ruleValue}</strong></div>
                          <div>Origin: <span className="bg-slate-105 px-1 py-0.2 rounded text-indigo-600 font-bold">{pol.originType}</span></div>
                        </div>
                      </div>

                      <div className="text-xs font-mono font-medium text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md flex items-center gap-1">
                        <Shield className="h-3 w-3" />
                        ENFORCED
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* POLICY ENGINE CREATOR (RIGHT) */}
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Sliders className="h-5.5 w-5.5 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-800 font-sans">Policy Constraint Injector</h3>
              </div>
              
              <form onSubmit={handleCreatePolicy} className="space-y-3.5 text-xs">
                <div className="space-y-1">
                  <label className="text-slate-500 font-medium">Policy Name</label>
                  <input
                    type="text"
                    value={newPolicyName}
                    onChange={e => setNewPolicyName(e.target.value)}
                    placeholder="e.g. strict_anti_bounce_regulation"
                    className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 outline-none focus:border-indigo-500 text-slate-700"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-500 font-medium">Policy Description</label>
                  <textarea
                    value={newPolicyDesc}
                    onChange={e => setNewPolicyDesc(e.target.value)}
                    placeholder="Describe the operational mandate to enforce."
                    className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 outline-none focus:border-indigo-500 text-slate-700 min-h-[60px]"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-slate-500 font-medium">Target Metric Property</label>
                    <select
                      value={newTargetProp}
                      onChange={e => setNewTargetProp(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 text-slate-700 outline-none focus:border-indigo-500"
                    >
                      <option value="sensationalismIndex">sensationalismIndex</option>
                      <option value="longTailRatio">longTailRatio</option>
                      <option value="sandboxScope">sandboxScope</option>
                      <option value="dailyDeploys">dailyDeploys</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-500 font-medium">Rule Operator</label>
                    <select
                      value={newConstraint}
                      onChange={e => setNewConstraint(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 text-slate-700 outline-none focus:border-indigo-500"
                    >
                      <option value="less_than">less_than (&lt;)</option>
                      <option value="greater_than">greater_than (&gt;)</option>
                      <option value="equals">equals (=)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-slate-500 font-medium">Limit Threshold</label>
                    <input
                      type="text"
                      value={newLimit}
                      onChange={e => setNewLimit(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 text-slate-700 outline-none focus:border-indigo-500"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-500 font-medium">Severity Level</label>
                    <select
                      value={newSeverity}
                      onChange={e => setNewSeverity(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 text-slate-700 outline-none focus:border-indigo-500"
                    >
                      <option value="LOW">LOW</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="HIGH">HIGH</option>
                      <option value="CRITICAL">CRITICAL</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium p-2.5 rounded-lg flex items-center justify-center gap-1.5 transition shadow-sm mt-2 cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Inject New Policy Constraint
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* CONFLICT SOLVER TAB */}
      {activeTab === "conflicts" && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <div className="text-xs font-mono font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-indigo-500" />
                Deductive Rule Overlap &amp; Conflict Solver
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-mono">Verification Active</span>
            </div>
            
            <div className="divide-y divide-slate-100">
              {conflicts.length === 0 ? (
                <div className="p-10 text-center text-slate-400 text-sm flex flex-col items-center justify-center gap-2">
                  <CheckCircle className="h-8 w-8 text-emerald-500" />
                  <div>No overlapping or conflicting policies found. Core rule sets are deductively consistent!</div>
                </div>
              ) : (
                conflicts.map(conf => (
                  <div key={conf.id} className="p-5 space-y-3 hover:bg-slate-50 transition" id={`conflict-${conf.id}`}>
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-slate-800">Policy Conflict Rule: {conf.overlapProperty}</h3>
                          <span className={`text-[9.5px] font-mono px-2 py-0.2 rounded font-bold ${
                            conf.severity === "CRITICAL" ? "bg-rose-50 text-rose-700 border border-rose-200" : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}>
                            {conf.severity}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium">Overlapping conflict between policy <strong className="text-slate-700 font-mono">[{conf.policyAId}]</strong> and policy <strong className="text-slate-700 font-mono">[{conf.policyBId}]</strong>.</p>
                      </div>

                      <div className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                        conf.resolved ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-rose-50 text-rose-700 border border-rose-100"
                      }`}>
                        {conf.resolved ? "RESOLVED" : "CONFLICT SEEN"}
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-150 text-xs text-slate-600 space-y-2">
                      <p className="font-mono text-[11px] leading-relaxed">{conf.description}</p>
                      {conf.resolutionAction && (
                        <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 font-mono font-medium border-t border-slate-200 pt-2 mt-1">
                          <CheckCircle className="h-3.5 w-3.5" />
                          <span>Resolution Protocol: {conf.resolutionAction}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* FIREWALL INTERCEPTS */}
      {activeTab === "firewall" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* FIREWALL LOGS */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <div className="text-xs font-mono font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-violet-500" />
                Policy Enforcement Intrusion Logs
              </div>
              <span className="text-[10px] bg-rose-50 text-rose-700 px-2 py-0.5 rounded font-mono">Interceptors Engaged</span>
            </div>

            <div className="divide-y divide-slate-100 flex-1 overflow-y-auto max-h-[500px]">
              {enforcements.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm">No recent firewall interception events. Pure clean transport.</div>
              ) : (
                enforcements.map(enf => (
                  <div key={enf.id} className="p-4 space-y-1.5 hover:bg-slate-50 transition" id={`enforcement-log-${enf.id}`}>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] px-1 py-0.2 rounded font-mono font-bold ${
                          enf.allowed ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700 border border-rose-100"
                        }`}>
                          {enf.allowed ? "ALLOWED" : "BLOCKED"}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">{enf.actionId}</span>
                      </div>
                      <span className="text-[9px] text-slate-400 font-mono">{new Date(enf.timestamp).toLocaleTimeString()}</span>
                    </div>

                    <div className="text-xs font-semibold text-slate-800">{enf.targetDescription}</div>
                    
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                      <span>Pipeline: <strong className="text-slate-600">{enf.actionSource}</strong></span>
                      <span>Category: <strong className="text-slate-600">{enf.actionCategory}</strong></span>
                    </div>

                    <p className="text-[11px] text-slate-500 font-mono bg-slate-50 p-2 rounded border border-slate-200/50 mt-1 leading-relaxed">
                      {enf.justification}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* ACTIVE VIOLATIONS */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <div className="text-xs font-mono font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 text-amber-500" />
                Intrusion Registry &amp; Violations
              </div>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-mono">Meters Active</span>
            </div>

            <div className="divide-y divide-slate-100 flex-1 overflow-y-auto max-h-[500px]">
              {violations.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm flex flex-col items-center justify-center gap-1">
                  <CheckCircle className="h-6 w-6 text-emerald-500 mb-1" />
                  <div>No security intrusions registered.</div>
                </div>
              ) : (
                violations.map(viol => (
                  <div key={viol.id} className="p-4 space-y-1 hover:bg-slate-50 transition" id={`violation-log-${viol.id}`}>
                    <div className="flex justify-between items-center">
                      <span className="text-[9.5px] font-mono text-indigo-600 bg-indigo-50 px-1 py-0.2 rounded font-bold">{viol.policyId}</span>
                      <span className="text-[9px] text-slate-400 font-mono">{new Date(viol.timestamp).toLocaleTimeString()}</span>
                    </div>

                    <div className="text-xs font-semibold text-slate-800">{viol.title}</div>
                    
                    <div className="flex items-center gap-3 text-[10px] text-slate-400 font-mono">
                      <span>Breached property: <strong className="text-rose-600">{viol.propertyBreached}</strong></span>
                      <span>Assessed: <strong className="text-slate-600">{viol.propertyValue}</strong></span>
                    </div>

                    <p className="text-[11px] text-slate-500 leading-normal font-sans pt-1">
                      {viol.description}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* COMPILER DIAGNOSTICS */}
      {activeTab === "compilation" && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-xl overflow-hidden font-mono text-xs">
            {/* Header */}
            <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-850 flex justify-between items-center">
              <div className="flex items-center gap-2 text-slate-450 font-bold">
                <Sliders className="h-4 w-4 text-indigo-400 animate-pulse" />
                CONSTR_COMPILER_DAEMON // v1.0.0
              </div>
              <div className="flex items-center gap-1.5 text-slate-500">
                <span className="h-2 w-2 rounded-full bg-indigo-500"></span>
                <span>Active</span>
              </div>
            </div>

            {/* Terminal Screen */}
            <div className="p-5 space-y-1.5 h-[360px] overflow-y-auto leading-relaxed text-slate-350">
              {compileOutput.length === 0 ? (
                <div className="text-slate-500 italic">No diagnostic output compiled yet. Click &quot;Compile Doctrines&quot; above to begin compiling operational constraints.</div>
              ) : (
                compileOutput.map((line, idx) => (
                  <div key={idx} className={`font-mono text-xs ${
                    line.startsWith("[error]") ? "text-rose-400 font-bold" :
                    line.startsWith("[success]") ? "text-emerald-400 font-bold font-mono" :
                    line.startsWith("[warning]") ? "text-amber-300" : "text-indigo-200"
                  }`}>
                    {line}
                  </div>
                ))
              )}
              {isCompiling && (
                <div className="text-indigo-400 font-bold animate-pulse font-mono">Running compiler logic... [■■■■■■□□□□]</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
