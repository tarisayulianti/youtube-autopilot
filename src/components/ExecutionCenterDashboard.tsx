import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  TrendingUp, 
  AlertOctagon, 
  Play, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  RefreshCw, 
  UserCheck, 
  Compass, 
  Flame, 
  Cpu, 
  Database, 
  Layers, 
  LineChart, 
  Check, 
  X,
  PlusCircle,
  TrendingDown,
  Info
} from 'lucide-react';

interface ExecutionAction {
  id: string;
  source: string;
  actionType: string;
  reason: string;
  confidence: number;
  risk: number;
  expectedLift: number;
  status: 'pending' | 'approved' | 'executing' | 'completed' | 'failed' | 'rejected';
  createdAt: string;
  payload: Record<string, any>;
  
  approvedBy?: string;
  approvedAt?: string;
  executedAt?: string;
  completedAt?: string;
  resultNotes?: string;
  errorMessage?: string;
  actualLift?: number;
}

interface ExecutionMetrics {
  // K4 — null = belum ada data untuk menghitung metrik ini.
  successRate: number | null;
  approvalRate: number | null;
  executionAccuracy: number | null;
  avgPredictedLift: number | null;
  avgActualLift: number | null;
  executionReliabilityScore: number | null;
  autopilotConfidenceScore: number | null;
  totalPending: number;
  totalApproved: number;
  totalExecuting: number;
  totalCompleted: number;
  totalRejected: number;
  totalFailed: number;
}

interface ExecutionRun {
  runId: string;
  actionId: string;
  startedAt: string;
  endedAt: string;
  status: 'completed' | 'failed';
  feedbackNotes: string;
}

export default function ExecutionCenterDashboard() {
  const [actions, setActions] = useState<ExecutionAction[]>([]);
  const [metrics, setMetrics] = useState<ExecutionMetrics | null>(null);
  const [historyRuns, setHistoryRuns] = useState<ExecutionRun[]>([]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedAction, setSelectedAction] = useState<ExecutionAction | null>(null);
  
  // Tab control to filter actions
  const [filterTab, setFilterTab] = useState<'all' | 'pending' | 'approved' | 'completed' | 'failed'>('all');

  // Trigger form to propose a new simulated action (to show high dynamic expandability)
  const [showProposeModal, setShowProposeModal] = useState(false);
  const [newActionType, setNewActionType] = useState('title_update');
  const [newActionSource, setNewActionSource] = useState('Learning Brain');
  const [newActionReason, setNewActionReason] = useState('');
  const [newActionLift, setNewActionLift] = useState('11.5');
  const [newActionRisk, setNewActionRisk] = useState('15');
  const [newActionConf, setNewActionConf] = useState('90');

  const fetchTelemetry = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [actRes, metRes, histRes] = await Promise.all([
        fetch('/api/execution/actions'),
        fetch('/api/execution/metrics'),
        fetch('/api/execution/history')
      ]);

      if (!actRes.ok || !metRes.ok) {
        throw new Error("Failed compiling real-time execution statistics.");
      }

      const actionsData = await actRes.json();
      setActions(actionsData);
      
      const metricsData = await metRes.json();
      setMetrics(metricsData);

      if (histRes.ok) {
        setHistoryRuns(await histRes.json());
      }
      
      // Keep selectedAction reference fresh
      if (selectedAction) {
        const fresh = actionsData.find((a: any) => a.id === selectedAction.id);
        if (fresh) setSelectedAction(fresh);
      } else if (actionsData.length > 0) {
        setSelectedAction(actionsData[0]);
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Execution telemetry gateway timed out.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTelemetry();
  }, []);

  const handleApprove = async (actionId: string) => {
    setActionInProgress(actionId);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/execution/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actionId, approver: "Human Governance Auditor" })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Approval transaction failed.");
      }

      await fetchTelemetry();
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setActionInProgress(null);
    }
  };

  const handleReject = async (actionId: string) => {
    setActionInProgress(actionId);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/execution/reject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actionId, approver: "Human Governance Auditor", notes: "Rejected during dashboard inspection." })
      });

      if (!res.ok) throw new Error("Rejection callback failure.");
      await fetchTelemetry();
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setActionInProgress(null);
    }
  };

  const handleRetry = async (actionId: string) => {
    setActionInProgress(actionId);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/execution/retry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actionId })
      });

      if (!res.ok) throw new Error("Retry queuing loop rejected.");
      await fetchTelemetry();
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setActionInProgress(null);
    }
  };

  const handlePropose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActionReason) {
      alert("Proposals require a rationale description.");
      return;
    }
    
    try {
      const res = await fetch('/api/execution/propose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: newActionSource,
          actionType: newActionType,
          reason: newActionReason,
          confidence: parseInt(newActionConf),
          risk: parseInt(newActionRisk),
          expectedLift: parseFloat(newActionLift),
          payload: {
            isCustomProposed: true,
            notes: "Proposed at live runtime control panel."
          }
        })
      });

      if (res.ok) {
        setShowProposeModal(false);
        setNewActionReason('');
        await fetchTelemetry();
      } else {
        const errJson = await res.json();
        alert(`Failed proposal: ${errJson.error}`);
      }
    } catch (err) {
      alert("Error submitting dynamic action proposal.");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 rounded text-[10px] font-mono uppercase font-bold">Pending Review</span>;
      case 'approved':
        return <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 rounded text-[10px] font-mono uppercase font-bold">Queued</span>;
      case 'executing':
        return <span className="bg-indigo-400 text-slate-950 px-2.5 py-0.5 rounded text-[10px] font-mono uppercase font-bold animate-pulse">Executing</span>;
      case 'completed':
        return <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded text-[10px] font-mono uppercase font-bold">Completed</span>;
      case 'failed':
        return <span className="bg-red-500/10 text-red-400 border border-red-500/20 px-2.5 py-0.5 rounded text-[10px] font-mono uppercase font-bold">Failed</span>;
      case 'rejected':
        return <span className="bg-slate-800 text-slate-400 border border-white/5 px-2.5 py-0.5 rounded text-[10px] font-mono uppercase font-bold">Rejected</span>;
      default:
        return null;
    }
  };

  const filteredActions = actions.filter(act => {
    if (filterTab === 'all') return true;
    if (filterTab === 'pending') return act.status === 'pending';
    if (filterTab === 'approved') return act.status === 'approved' || act.status === 'executing';
    if (filterTab === 'completed') return act.status === 'completed';
    if (filterTab === 'failed') return act.status === 'failed' || act.status === 'rejected';
    return true;
  });

  return (
    <div className="space-y-6" id="execution-center-dashboard-root">
      
      {/* Header Panel */}
      <div className="bg-slate-900 border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-84 h-84 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-1 z-10">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 text-[9px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-md font-bold uppercase tracking-wider">
              Simulation to Enactment Tunnel
            </span>
            <span className="text-[10px] font-mono text-slate-500">• Module 23 Engine</span>
          </div>
          <h2 className="text-xl font-bold font-sans tracking-tight text-white">Autonomous Execution Control Center</h2>
          <p className="text-xs text-slate-400 leading-normal max-w-3xl">
            Translate high-confidence cognitive insights directly into sandboxed enactments. Under regulatory Phase 1, human verification remains required to process items to execution.
          </p>
        </div>

        <div className="flex gap-2 z-10">
          <button
            onClick={() => setShowProposeModal(true)}
            className="bg-slate-950 border border-white/10 text-slate-200 hover:text-white hover:border-white/25 px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4 text-indigo-400" />
            <span>Propose Action</span>
          </button>
          
          <button
            onClick={fetchTelemetry}
            disabled={isLoading}
            className="bg-indigo-500 hover:bg-indigo-400 disabled:bg-indigo-800 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center gap-2 shadow-lg shadow-indigo-500/10"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh State</span>
          </button>
        </div>
      </div>

      {/* Error Output bar */}
      {errorMessage && (
        <div className="bg-red-500/10 border border-red-500/30 p-3 rounded-xl flex items-center gap-3 text-red-400 text-xs font-mono">
          <AlertOctagon className="w-4.5 h-4.5 shrink-0" />
          <span>Error pipeline message: {errorMessage}</span>
        </div>
      )}

      {/* METRIC CARD PANELS GRID */}
      {metrics && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="bg-slate-900/40 border border-white/10 p-4 rounded-xl space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase">Execution Reliability</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-mono font-black text-white">{metrics.executionReliabilityScore ?? "—"}/100</span>
              <span className="text-[10px] font-mono text-emerald-400">Target Met</span>
            </div>
            <div className="w-full bg-slate-850 h-1 rounded-full overflow-hidden mt-1">
              <div className="h-full bg-emerald-500" style={{ width: `${metrics.executionReliabilityScore ?? 0}%` }} />
            </div>
          </div>

          <div className="bg-slate-900/40 border border-white/10 p-4 rounded-xl space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase">Process Success Rate</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-mono font-black text-white">{metrics.successRate ?? "—"}%</span>
              <span className="text-[10px] font-mono text-slate-400">({metrics.totalCompleted} completed)</span>
            </div>
            <div className="w-full bg-slate-850 h-1 rounded-full overflow-hidden mt-1">
              <div className="h-full bg-indigo-500" style={{ width: `${metrics.successRate ?? 0}%` }} />
            </div>
          </div>

          <div className="bg-slate-900/40 border border-white/10 p-4 rounded-xl space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase">Human Approval Acceptance</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-mono font-black text-white">{metrics.approvalRate ?? "—"}%</span>
              <span className="text-[10px] font-mono text-indigo-400">High stability</span>
            </div>
            <div className="w-full bg-slate-850 h-1 rounded-full overflow-hidden mt-1">
              <div className="h-full bg-indigo-400" style={{ width: `${metrics.approvalRate ?? 0}%` }} />
            </div>
          </div>

          <div className="bg-slate-900/40 border border-white/10 p-4 rounded-xl space-y-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase">Av. Growth Impact Delta</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-mono font-black text-white">+{metrics.avgActualLift ?? "—"}%</span>
              <span className="text-[10px] font-mono text-slate-500">vs Predicted: +{metrics.avgPredictedLift ?? "—"}%</span>
            </div>
            <div className="w-full bg-slate-850 h-1 rounded-full overflow-hidden mt-1">
              <div className="h-full bg-purple-500" style={{ width: `${metrics.avgActualLift == null ? 0 : Math.min(100, Math.round((metrics.avgActualLift/25)*100))}%` }} />
            </div>
          </div>

        </div>
      )}

      {/* CORE QUEUE MANAGEMENT AND ACTIONS PANEL EXPLORER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ACTION ITEMS QUEUE INDEX (7/12) */}
        <div className="lg:col-span-7 bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex flex-col space-y-4">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-white/5 pb-3 gap-2">
            <span className="text-xs font-bold font-mono text-white uppercase flex items-center gap-1.5">
              <Layers className="w-4.5 h-4.5 text-indigo-400" />
              Simulated Execution Pipeline queue
            </span>
            
            {/* Filter Pills */}
            <div className="flex bg-slate-950 p-1 border border-white/5 rounded-lg text-[10px] font-mono">
              {(['all', 'pending', 'approved', 'completed', 'failed'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilterTab(tab)}
                  className={`px-2 py-1 rounded capitalize font-bold transition-all ${
                    filterTab === tab ? 'bg-indigo-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3.5 max-h-[480px] overflow-y-auto pr-1">
            {filteredActions.length > 0 ? (
              filteredActions.map((act) => {
                const isSelected = selectedAction?.id === act.id;
                
                return (
                  <div
                    key={act.id}
                    onClick={() => setSelectedAction(act)}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-slate-950 border-indigo-500/40 shadow-lg shadow-indigo-500/5' 
                        : 'bg-slate-950/40 border-white/5 hover:border-white/15'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-mono px-2 py-0.5 bg-slate-800 text-slate-400 rounded-md uppercase font-bold border border-white/5 mr-2">
                          {act.source}
                        </span>
                        <span className="text-xs font-mono font-bold text-slate-100">{act.actionType.replace('_', ' ')}</span>
                      </div>
                      {getStatusBadge(act.status)}
                    </div>

                    <p className="text-[11px] text-slate-300 font-mono line-clamp-2 leading-relaxed">
                      {act.reason}
                    </p>

                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-3 border-t border-white/5 mt-2">
                      <div className="flex gap-4">
                        <span>Risk: <strong className={act.risk > 40 ? 'text-red-400' : 'text-slate-300'}>{act.risk}%</strong></span>
                        <span>Confidence: <strong className="text-indigo-400">{act.confidence}%</strong></span>
                      </div>
                      <span className="text-emerald-400 font-bold">Est. Gain: +{act.expectedLift}% CRT</span>
                    </div>

                    {/* Pending review mini actions for direct action accessibility */}
                    {act.status === 'pending' && isSelected && (
                      <div className="flex gap-2 mt-3 pt-3 border-t border-dashed border-white/5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleApprove(act.id);
                          }}
                          disabled={actionInProgress !== null}
                          className="flex-1 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 text-slate-950 px-2 py-1.5 rounded-lg text-[10px] font-mono font-bold flex items-center justify-center gap-1 transition-all"
                        >
                          <Check className="w-3 h-3" /> Approve & Queue
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReject(act.id);
                          }}
                          disabled={actionInProgress !== null}
                          className="bg-slate-900 border border-white/10 hover:border-white/20 px-3 py-1.5 rounded-lg text-[10px] font-mono text-slate-300 hover:text-white flex items-center justify-center gap-1 transition shadow-sm"
                        >
                          <X className="w-3 h-3" /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center py-24 text-slate-500 font-mono text-xs italic border border-white/5 border-dashed rounded-xl">
                No active guidelines match this filter parameter subset.
              </div>
            )}
          </div>

        </div>

        {/* DETAILED ACTION METADATA PANEL AND SANDBOX AUDIT TRAIL (5/12) */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          
          {selectedAction ? (
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-5 space-y-5 flex-1 flex flex-col justify-between">
              
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <span className="text-xs font-bold font-mono text-white uppercase flex items-center gap-1">
                    <Compass className="w-4.5 h-4.5 text-indigo-400" />
                    Inspection Panel
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">ID: {selectedAction.id}</span>
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="text-[9px] font-mono text-slate-500 block uppercase">Source Directive Component</span>
                    <strong className="text-xs font-mono text-indigo-400">{selectedAction.source}</strong>
                  </div>

                  <div>
                    <span className="text-[9px] font-mono text-slate-500 block uppercase">Impact Projection Ratio</span>
                    <strong className="text-sm font-mono text-emerald-400">+{selectedAction.expectedLift}% estimated expansion lift</strong>
                  </div>

                  <div>
                    <span className="text-[9px] font-mono text-slate-500 block uppercase font-bold">Heuristic Alignment Check</span>
                    <p className="text-xs text-slate-300 font-mono leading-relaxed bg-slate-950 p-3 rounded-lg border border-white/5 mt-1">
                      {selectedAction.reason}
                    </p>
                  </div>

                  <div>
                    <span className="text-[9px] font-mono text-slate-500 block uppercase">Simulated Transaction Payload Data</span>
                    <pre className="text-[10px] bg-slate-950 border border-white/5 p-3 rounded-lg text-slate-400 font-mono overflow-x-auto max-h-[140px] mt-1 text-left leading-normal">
                      {JSON.stringify(selectedAction.payload, null, 2)}
                    </pre>
                  </div>
                </div>

                {/* Audit trail logging details */}
                {(selectedAction.approvedBy || selectedAction.resultNotes || selectedAction.errorMessage) && (
                  <div className="space-y-2 border-t border-white/5 pt-4">
                    <span className="text-[9px] font-mono text-slate-500 block uppercase font-bold">Secure Audit History Logs</span>
                    <div className="bg-slate-950/80 p-3 rounded-lg border border-white/5 space-y-2">
                      {selectedAction.approvedBy && (
                        <div className="flex justify-between text-[10px] font-mono">
                          <span className="text-slate-500">Approver:</span>
                          <span className="text-slate-200">{selectedAction.approvedBy}</span>
                        </div>
                      )}
                      {selectedAction.resultNotes && (
                        <div className="text-[10px] font-mono text-slate-300">
                          <span className="text-indigo-400 block font-bold">Outcome:</span>
                          {selectedAction.resultNotes}
                        </div>
                      )}
                      {selectedAction.actualLift !== undefined && (
                        <div className="flex justify-between text-[10px] font-mono text-emerald-400 border-t border-white/5 pt-1 mt-1">
                          <span>Recorded Actual Lift:</span>
                          <strong>+{selectedAction.actualLift}%</strong>
                        </div>
                      )}
                      {selectedAction.errorMessage && (
                        <div className="text-[10px] font-mono text-red-400">
                          <span className="block font-bold">Fault diagnostic:</span>
                          {selectedAction.errorMessage}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Status Specific Control Trigger Buttons */}
              <div className="pt-4 border-t border-white/5 mt-4">
                {selectedAction.status === 'pending' && (
                  <div className="flex gap-2.5">
                    <button
                      onClick={() => handleApprove(selectedAction.id)}
                      disabled={actionInProgress !== null}
                      className="flex-1 bg-indigo-500 hover:bg-indigo-400 disabled:bg-slate-800 text-slate-950 py-2 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all"
                    >
                      {actionInProgress === selectedAction.id ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Simulating...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Verify & Run</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleReject(selectedAction.id)}
                      disabled={actionInProgress !== null}
                      className="bg-slate-950 border border-white/10 hover:border-white/20 hover:bg-white/5 px-4 py-2 rounded-xl text-xs font-mono text-slate-300 flex items-center justify-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" /> Reject Action
                    </button>
                  </div>
                )}

                {selectedAction.status === 'failed' && (
                  <button
                    onClick={() => handleRetry(selectedAction.id)}
                    disabled={actionInProgress !== null}
                    className="w-full bg-slate-950 border border-red-500/20 text-red-400 hover:text-red-300 hover:border-red-500/40 py-2 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${actionInProgress === selectedAction.id ? 'animate-spin' : ''}`} />
                    <span>Run Queue Re-Entry (Simulated Retry)</span>
                  </button>
                )}

                {(selectedAction.status === 'completed' || selectedAction.status === 'rejected') && (
                  <div className="p-3 bg-slate-950/60 rounded-xl border border-white/5 text-center font-mono text-[10px] text-slate-500 leading-normal">
                    This transaction process is locked. Status: <strong>{selectedAction.status}</strong>.
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-16 text-center text-slate-500 font-mono text-xs italic flex-1 flex items-center justify-center border-dashed">
              Select an actionable directive from the queue list to trigger governance audits.
            </div>
          )}

        </div>

      </div>

      {/* FOOTER AUDITING SUMMARY ROADMAP */}
      <div className="bg-slate-900 border border-white/10 p-5 rounded-2xl">
        <h3 className="text-xs font-bold font-mono text-white uppercase mb-4 flex items-center gap-1 bg-slate-950 px-3 py-1.5 rounded-lg w-max border border-white/5">
          <Database className="w-3.5 h-3.5 text-indigo-400" />
          Secure Transactional Auditable Runs History
        </h3>

        <div className="max-h-[160px] overflow-y-auto space-y-2 pr-1 font-mono text-[10px] text-slate-400">
          {historyRuns.length > 0 ? (
            historyRuns.map((hr, idx) => (
              <div key={idx} className="p-2.5 bg-slate-950 rounded-lg border border-white/5 flex flex-col sm:flex-row justify-between gap-2">
                <div className="flex flex-wrap gap-2 items-center">
                  <span className="text-slate-500">[{new Date(hr.startedAt).toLocaleTimeString()}]</span>
                  <span className="text-indigo-400 font-bold">Run ID: {hr.runId}</span>
                  <span className="text-slate-300">Action: {hr.actionId}</span>
                  <span className="text-slate-500">Outcome:</span>
                  <span className="text-slate-200">{hr.feedbackNotes}</span>
                </div>
                <div className="shrink-0 flex items-center">
                  {hr.status === 'completed' ? (
                    <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 border border-emerald-500/20 rounded font-bold uppercase text-[8px]">COMPLETED</span>
                  ) : (
                    <span className="text-red-400 bg-red-500/10 px-2 py-0.5 border border-red-500/20 rounded font-bold uppercase text-[8px]">FAILED</span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-6 italic text-slate-600 font-mono text-xs">
              No sandboxed transaction runs have completed in this lifecycle yet.
            </div>
          )}
        </div>
      </div>

      {/* PROPOSE ACTION MODAL */}
      {showProposeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg bg-slate-900 border border-white/10 rounded-2xl p-6 space-y-4">
            
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h3 className="text-sm font-bold font-mono text-white flex items-center gap-1.5">
                <Cpu className="w-5 h-5 text-indigo-400" />
                Submit Simulated Action Proposal
              </h3>
              <button
                type="button"
                onClick={() => setShowProposeModal(false)}
                className="text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePropose} className="space-y-4 text-xs font-mono text-slate-300">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase text-slate-400 font-bold block">SOURCE DIRECTIVE</label>
                  <select
                    value={newActionSource}
                    onChange={(e) => setNewActionSource(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white outline-none focus:border-indigo-500/40"
                  >
                    <option value="Learning Brain">Learning Brain</option>
                    <option value="Knowledge Graph">Knowledge Graph</option>
                    <option value="Decision Memory">Decision Memory</option>
                    <option value="Channel Twin">Channel Twin</option>
                    <option value="Counterfactual Engine">Counterfactual Engine</option>
                    <option value="CEO Readiness">CEO Readiness</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase text-slate-400 font-bold block">ACTION TYPE</label>
                  <select
                    value={newActionType}
                    onChange={(e) => setNewActionType(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white outline-none focus:border-indigo-500/40"
                  >
                    <option value="title_update">Title Update</option>
                    <option value="thumbnail_update">Thumbnail Update</option>
                    <option value="seo_update">SEO Update</option>
                    <option value="tag_update">Tag Update</option>
                    <option value="description_update">Description Update</option>
                    <option value="schedule_update">Calendar Schedule Shift</option>
                    <option value="community_post">Community Post Draft</option>
                    <option value="ab_test">A/B Traffic Experiment</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-slate-400 font-bold block">HEURISTIC RATIONALE</label>
                <textarea
                  value={newActionReason}
                  onChange={(e) => setNewActionReason(e.target.value)}
                  placeholder="Describe the optimization justification (e.g., replacement of passive CTR headings with strong intent-based hooks)..."
                  className="w-full h-16 bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white outline-none focus:border-indigo-500/40 resize-none leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase text-slate-500 font-bold block">EXPECTED LIFT</label>
                  <input
                    type="text"
                    value={newActionLift}
                    onChange={(e) => setNewActionLift(e.target.value)}
                    className="w-full text-center bg-slate-950 border border-white/10 p-2 rounded-lg text-emerald-400 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] uppercase text-slate-500 font-bold block">RISK VALUE</label>
                  <input
                    type="text"
                    value={newActionRisk}
                    onChange={(e) => setNewActionRisk(e.target.value)}
                    className="w-full text-center bg-slate-950 border border-white/10 p-2 rounded-lg text-amber-500 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] uppercase text-slate-500 font-bold block">CONFIDENCE %</label>
                  <input
                    type="text"
                    value={newActionConf}
                    onChange={(e) => setNewActionConf(e.target.value)}
                    className="w-full text-center bg-slate-950 border border-white/10 p-2 rounded-lg text-indigo-400 font-bold"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-500 hover:bg-indigo-400 text-slate-950 p-2.5 rounded-xl font-bold font-mono transition-all text-xs"
              >
                Submit Proposal to Queue Gate
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
