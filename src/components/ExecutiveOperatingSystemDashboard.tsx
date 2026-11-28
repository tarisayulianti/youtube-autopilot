import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Layers, 
  Activity, 
  Briefcase, 
  Users, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  ShieldAlert, 
  ShieldCheck, 
  Clock, 
  Calendar, 
  ArrowRight, 
  Workflow, 
  RefreshCw, 
  XOctagon, 
  CheckSquare, 
  Flame, 
  Cpu
} from 'lucide-react';

interface OperationalPriority {
  id: string;
  title: string;
  priorityLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: 'PRICING' | 'SANDBOX' | 'COMPLIANCE' | 'GOVERNANCE' | 'INFRASTRUCTURE';
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'BLOCKED';
  assignedRole: string;
  dueDate: string;
  impactScore: number;
}

interface ExecutiveCommandCard {
  cardId: string;
  title: string;
  type: 'DECISION' | 'APPROVAL' | 'ESCALATION' | 'BLOCKER' | 'REVIEW';
  urgency: 'IMMEDIATE' | 'HIGH' | 'ROUTINE';
  description: string;
  originatingModule: string;
  proposedAction: string;
  consequenceOfDelay: string;
  status: 'PENDING_EXECUTIVE_ACTION' | 'APPROVED' | 'DISMISSED';
}

interface DependencyNode {
  initiativeId: string;
  name: string;
  module: string;
  dependencies: string[];
  status: 'ACTIVE' | 'BLOCKED' | 'PENDING_APPROVAL' | 'RESOLVED';
  missingPrerequisites: string[];
  bottlenecks: string[];
}

interface CadenceRoutine {
  id: string;
  name: string;
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  description: string;
  lastRunTimestamp: string;
  nextScheduledRun: string;
  agendaItems: string[];
  requiredAttendees: string[];
}

interface DepartmentWorkload {
  department: 'ENGINEERING' | 'MARKETING' | 'OPERATIONS' | 'FINANCE' | 'EXECUTIVE';
  allocatedCapacityFTE: number;
  totalCapacityFTE: number;
  loadPercentage: number;
  status: 'OVERLOAD' | 'UNDER_UTILIZATION' | 'BALANCED';
  activeInitiativesCount: number;
  primaryBlocker: string;
}

interface OperatingViolation {
  violationId: string;
  type: 'CONFLICT' | 'MISSED_DEADLINE' | 'STALL' | 'CIRCULAR_DEPENDENCY' | 'GOVERNANCE_VIOLATION';
  severity: 'CRITICAL' | 'WARNING' | 'NOTICE';
  description: string;
  impactedModule: string;
  suggestedResolution: string;
}

interface CategoryAQDetails {
  operationalCoverage: number;
  commandAccuracy: number;
  dependencyIntegrity: number;
  workloadBalance: number;
  governanceCompliance: number;
  compositeScore: number;
  passed: boolean;
}

interface EOSReport {
  timestamp: string;
  agenda: {
    today: OperationalPriority[];
    thisWeek: OperationalPriority[];
    thisMonth: OperationalPriority[];
  };
  allPriorities: OperationalPriority[];
  commands: ExecutiveCommandCard[];
  dependencies: DependencyNode[];
  cadence: CadenceRoutine[];
  workloads: DepartmentWorkload[];
  violations: OperatingViolation[];
  categoryAQ: CategoryAQDetails;
}

export default function ExecutiveOperatingSystemDashboard() {
  const [report, setReport] = useState<EOSReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Interactive filters
  const [agendaTab, setAgendaTab] = useState<'today' | 'thisWeek' | 'thisMonth'>('today');
  const [commandList, setCommandList] = useState<ExecutiveCommandCard[]>([]);
  const [activeDependency, setActiveDependency] = useState<string | null>(null);
  const [isCertified, setIsCertified] = useState<boolean>(false);
  const [certifying, setCertifying] = useState<boolean>(false);

  const fetchReport = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch('/api/self-optimization/executive-operating/report');
      if (!res.ok) {
        throw new Error('Failed to load Executive Operating System dataset');
      }
      const data: EOSReport = await res.json();
      setReport(data);
      setCommandList(data.commands);
    } catch (err) {
      setError(String(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const handleCommandAction = (cardId: string, action: 'APPROVED' | 'DISMISSED') => {
    setCommandList(prev => 
      prev.map(c => c.cardId === cardId ? { ...c, status: action } : c)
    );
  };

  const triggerCertification = () => {
    setCertifying(true);
    setTimeout(() => {
      setCertifying(false);
      setIsCertified(true);
    }, 1200);
  };

  if (isLoading && !report) {
    return (
      <div className="p-8 text-center bg-slate-950 text-slate-300 min-h-screen flex items-center justify-center">
        <div className="space-y-4">
          <div className="animate-spin h-10 w-10 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-sm font-mono tracking-wider text-emerald-400">CONNECTING EXECUTIVE OPERATING SYSTEM...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-slate-950 text-red-400 min-h-screen flex items-center justify-center">
        <div className="max-w-md p-6 bg-slate-900 border border-red-900/40 rounded-xl space-y-3">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <h4 className="text-lg font-bold text-slate-200">System Connect Error</h4>
          <p className="text-sm font-mono text-slate-400">{error}</p>
          <button 
            onClick={fetchReport} 
            className="px-4 py-2 bg-red-900/30 hover:bg-red-900/50 text-red-300 rounded text-xs transition font-mono"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const { agenda, cadence, workloads, violations, categoryAQ } = report!;

  return (
    <div id="executive-operating-system-container" className="p-6 bg-slate-950 text-slate-100 min-h-screen space-y-6 font-sans">
      
      {/* EOS HEADER BANNER */}
      <div className="relative overflow-hidden bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 border border-emerald-500/20 rounded-2xl p-6 shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Cpu className="h-32 w-32 text-emerald-400" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono bg-emerald-950 text-emerald-400 border border-emerald-500/30 tracking-widest uppercase">
              Phase M.31 — COMPILING
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-100 flex items-center gap-2">
              <Cpu className="h-7 w-7 text-emerald-400 animate-pulse" /> Executive Operating System (EOS)
            </h1>
            <p className="text-slate-400 text-sm max-w-3xl">
              Unified operational control workspace sitting above Modules M.1 to M.30. Consolidates executive agenda routines, department workloads, critical blockers, and regulatory compliance.
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-1 font-mono text-xs text-slate-400">
            <span>PLATFORM: EOS v1.0a</span>
            <span className="text-emerald-400">MODE: READ-ONLY ADVISORY</span>
            <span>SYSTEM UTC: 2026-06-28</span>
          </div>
        </div>
      </div>

      {/* CORE OPERATIONAL STATUS & CATEGORY AQ PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* OPERATIONAL SUMMARY */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-300 font-mono tracking-wider uppercase">
              Operational Status Check
            </h3>
            <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-900/40 px-2 py-0.5 rounded font-mono">
              REAL-TIME FEEDBACK
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-850">
              <div className="text-[10px] font-mono text-slate-500">TODAY PRIORITIES</div>
              <div className="text-2xl font-extrabold text-slate-200 mt-1">{agenda.today.length}</div>
              <div className="text-[10px] text-emerald-400 font-mono flex items-center gap-0.5 mt-1">
                <Clock className="h-3 w-3" /> Active Today
              </div>
            </div>
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-850">
              <div className="text-[10px] font-mono text-slate-500">ACTIVE COMMANDS</div>
              <div className="text-2xl font-extrabold text-slate-200 mt-1">
                {commandList.filter(c => c.status === 'PENDING_EXECUTIVE_ACTION').length}
              </div>
              <div className="text-[10px] text-yellow-500 font-mono flex items-center gap-0.5 mt-1">
                <AlertCircle className="h-3 w-3" /> Action Needed
              </div>
            </div>
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-850">
              <div className="text-[10px] font-mono text-slate-500">ACTIVE VOLATIONS</div>
              <div className="text-2xl font-extrabold text-red-400 mt-1">{violations.length}</div>
              <div className="text-[10px] text-red-500 font-mono flex items-center gap-0.5 mt-1">
                <XOctagon className="h-3 w-3" /> Alerts Logged
              </div>
            </div>
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-850">
              <div className="text-[10px] font-mono text-slate-500">OPERATIONAL ROUTINES</div>
              <div className="text-2xl font-extrabold text-blue-400 mt-1">{cadence.length}</div>
              <div className="text-[10px] text-blue-400 font-mono flex items-center gap-0.5 mt-1">
                <Calendar className="h-3 w-3" /> Cadences Registered
              </div>
            </div>
          </div>
          <div className="text-xs text-slate-400 border-t border-slate-800/60 pt-3">
            <span className="text-emerald-400 font-bold">Advisory Notice:</span> Actions proposed by EOS are fully simulation-driven. Execution requires explicit physical signature under human-in-the-loop policies.
          </div>
        </div>

        {/* CATEGORY AQ CERTIFICATION MATRIX */}
        <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono font-bold text-slate-400 tracking-wider">
              CATEGORY AQ CERTIFICATION
            </h3>
            <span className="text-xs font-mono font-bold bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-900/40">
              SCORE: {categoryAQ.compositeScore}%
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Operational Coverage</span>
              <span className="font-mono text-slate-200">{categoryAQ.operationalCoverage}%</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Command Accuracy</span>
              <span className="font-mono text-slate-200">{categoryAQ.commandAccuracy}%</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Dependency Integrity</span>
              <span className="font-mono text-slate-200">{categoryAQ.dependencyIntegrity}%</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Workload Balance</span>
              <span className="font-mono text-slate-200">{categoryAQ.workloadBalance}%</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Governance Compliance</span>
              <span className="font-mono text-slate-200">{categoryAQ.governanceCompliance}%</span>
            </div>
          </div>

          <div className="h-1.5 w-full bg-slate-850 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
              style={{ width: `${categoryAQ.compositeScore}%` }}
            ></div>
          </div>

          <button
            onClick={triggerCertification}
            disabled={certifying || isCertified}
            className={`w-full py-2 px-4 rounded text-xs font-bold font-mono tracking-wider transition uppercase cursor-pointer ${
              isCertified 
                ? 'bg-slate-850 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-emerald-600 hover:bg-emerald-500 text-slate-950 shadow-md active:bg-emerald-700'
            }`}
          >
            {certifying ? 'Authenticating EOS...' : isCertified ? '✓ Operational Model Certified' : 'Certify Operating Model'}
          </button>
        </div>

      </div>

      {/* WORKSPACE SECTIONS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* COLUMN 1: AGENDA, PRIORITIES, CADENCE */}
        <div className="space-y-6">
          
          {/* DAILY AGENDA WORKSPACE */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-emerald-400" /> Executive Operating Agenda
              </h3>
              <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono">
                CADENCE SYNC
              </span>
            </div>

            {/* TAB SELECTOR */}
            <div className="bg-slate-950 p-1 rounded-lg border border-slate-850 flex gap-1">
              {(['today', 'thisWeek', 'thisMonth'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setAgendaTab(tab)}
                  className={`flex-1 py-1.5 text-center text-[10px] font-bold uppercase tracking-wider rounded font-mono transition duration-150 cursor-pointer ${
                    agendaTab === tab 
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/40' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab === 'today' ? 'Today' : tab === 'thisWeek' ? 'This Week' : 'This Month'}
                </button>
              ))}
            </div>

            {/* LIST OF PRIORITIES */}
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {agenda[agendaTab].map((priority) => (
                <div key={priority.id} className="p-3 bg-slate-950/60 rounded-lg border border-slate-850 space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-xs font-bold text-slate-200 leading-tight">
                      {priority.title}
                    </span>
                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-semibold uppercase shrink-0 ${
                      priority.priorityLevel === 'CRITICAL'
                        ? 'bg-red-950 text-red-400 border border-red-900/40'
                        : priority.priorityLevel === 'HIGH'
                        ? 'bg-orange-950 text-orange-400 border border-orange-900/40'
                        : 'bg-slate-800 text-slate-300'
                    }`}>
                      {priority.priorityLevel}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-850/60">
                    <span>{priority.id} • {priority.category}</span>
                    <span className="text-emerald-400">{priority.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* OPERATIONAL CADENCE ROUTINES */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-emerald-400" /> Operational Cadence Routines
            </h3>
            
            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
              {cadence.map((routine) => (
                <div key={routine.id} className="p-3 bg-slate-950 rounded-lg border border-slate-850 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-200">{routine.name}</span>
                    <span className="text-[9px] font-mono font-bold bg-blue-950 text-blue-400 px-1.5 py-0.2 rounded uppercase">
                      {routine.frequency}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{routine.description}</p>
                  <div className="text-[10px] font-mono text-slate-500">
                    Next Run: {new Date(routine.nextScheduledRun).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* COLUMN 2: COMMAND CENTER, DECISION QUEUE, BLOCKER CONSOLE */}
        <div className="space-y-6 lg:col-span-2">
          
          {/* COMMAND CENTER / CRITICAL DECISION QUEUE */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                <Briefcase className="h-4 w-4 text-emerald-400" /> Executive Command Center
              </h3>
              <span className="text-[10px] font-mono bg-yellow-950 text-yellow-400 border border-yellow-900/40 px-1.5 py-0.5 rounded animate-pulse">
                ACTION QUEUE
              </span>
            </div>

            <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
              {commandList.map((cmd) => (
                <div key={cmd.cardId} className="p-4 bg-slate-950/80 rounded-lg border border-slate-850 space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-slate-400 bg-slate-850 px-1 py-0.2 rounded">
                          {cmd.cardId}
                        </span>
                        <span className={`text-[10px] font-mono font-bold uppercase px-1 py-0.2 rounded ${
                          cmd.urgency === 'IMMEDIATE' 
                            ? 'bg-red-950 text-red-400' 
                            : 'bg-yellow-950 text-yellow-500'
                        }`}>
                          {cmd.urgency}
                        </span>
                      </div>
                      <h4 className="text-sm font-extrabold text-slate-200">{cmd.title}</h4>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase bg-slate-800 px-2 py-0.5 rounded">
                      {cmd.type}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {cmd.description}
                  </p>

                  <div className="p-2.5 bg-emerald-950/20 border border-emerald-950/40 rounded text-xs">
                    <span className="font-bold text-emerald-400 font-mono text-[10px] block uppercase tracking-wider mb-0.5">Proposed Strategy:</span>
                    <span className="text-slate-300">{cmd.proposedAction}</span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span>Source: {cmd.originatingModule}</span>
                    <span className="text-red-400 font-semibold">Delay risk: {cmd.consequenceOfDelay}</span>
                  </div>

                  {cmd.status === 'PENDING_EXECUTIVE_ACTION' ? (
                    <div className="flex gap-2 pt-2 border-t border-slate-850/60">
                      <button
                        onClick={() => handleCommandAction(cmd.cardId, 'APPROVED')}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-slate-950 py-1.5 px-3 rounded text-[11px] font-bold tracking-wider uppercase transition cursor-pointer"
                      >
                        Approve Directive
                      </button>
                      <button
                        onClick={() => handleCommandAction(cmd.cardId, 'DISMISSED')}
                        className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-300 py-1.5 px-3 rounded text-[11px] font-bold tracking-wider uppercase transition cursor-pointer"
                      >
                        Dismiss Review
                      </button>
                    </div>
                  ) : (
                    <div className="text-xs font-mono font-bold text-center py-2 bg-slate-900 border border-slate-850 text-emerald-400 rounded">
                      STATUS: {cmd.status}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* TWO COLUMN EXPANSION FOR WORKLOADS & INTERACTIVE DEPENDENCIES */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* DEPARTMENT WORKLOAD MATRIX */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                <Users className="h-4.5 w-4.5 text-emerald-400" /> Department Workload Matrix
              </h3>
              
              <div className="space-y-4">
                {workloads.map((work) => (
                  <div key={work.department} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono font-bold text-slate-300">{work.department}</span>
                      <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono uppercase ${
                        work.status === 'OVERLOAD' 
                          ? 'bg-red-950 text-red-400 border border-red-900/30' 
                          : work.status === 'UNDER_UTILIZATION'
                          ? 'bg-yellow-950 text-yellow-500'
                          : 'bg-emerald-950 text-emerald-400 border border-emerald-900/30'
                      }`}>
                        {work.status}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono text-slate-400">
                        <span>Allocated {work.allocatedCapacityFTE} / {work.totalCapacityFTE} FTE</span>
                        <span>{work.loadPercentage}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-850 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            work.status === 'OVERLOAD' 
                              ? 'bg-red-500' 
                              : work.status === 'UNDER_UTILIZATION'
                              ? 'bg-yellow-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(work.loadPercentage, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                    {work.primaryBlocker !== 'None.' && (
                      <p className="text-[10px] text-slate-400 bg-slate-950/40 p-1.5 rounded leading-normal">
                        <span className="text-slate-500 font-mono">PRIMARY BLOCKER:</span> {work.primaryBlocker}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* INTERACTIVE DEPENDENCY RESOLUTION MAP */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                <Workflow className="h-4.5 w-4.5 text-emerald-400" /> Dependency Resolution Map
              </h3>
              
              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {report.dependencies.map((node) => (
                  <div 
                    key={node.initiativeId}
                    onClick={() => setActiveDependency(activeDependency === node.initiativeId ? null : node.initiativeId)}
                    className={`p-3 rounded-lg border transition cursor-pointer ${
                      activeDependency === node.initiativeId 
                        ? 'bg-slate-950 border-emerald-500' 
                        : 'bg-slate-950/60 border-slate-850 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-200">{node.name}</span>
                      <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono uppercase ${
                        node.status === 'BLOCKED' 
                          ? 'bg-red-950 text-red-400 border border-red-900/30' 
                          : node.status === 'PENDING_APPROVAL'
                          ? 'bg-yellow-950 text-yellow-400 border border-yellow-900/30'
                          : 'bg-emerald-950 text-emerald-400 border border-emerald-900/30'
                      }`}>
                        {node.status}
                      </span>
                    </div>
                    
                    <div className="text-[10px] font-mono text-slate-400 mt-1">
                      Module: {node.module}
                    </div>

                    {activeDependency === node.initiativeId && (
                      <div className="mt-2 pt-2 border-t border-slate-850/60 space-y-2 text-[10px] font-mono">
                        {node.dependencies.length > 0 && (
                          <div>
                            <span className="text-slate-500">PREREQUISITES:</span>
                            <div className="text-slate-300 mt-0.5">{node.dependencies.join(', ')}</div>
                          </div>
                        )}
                        {node.missingPrerequisites.length > 0 && (
                          <div>
                            <span className="text-red-400 font-bold">MISSING:</span>
                            <div className="text-red-300 mt-0.5">{node.missingPrerequisites.join(', ')}</div>
                          </div>
                        )}
                        {node.bottlenecks.length > 0 && (
                          <div>
                            <span className="text-yellow-400 font-bold">BOTTLENECK:</span>
                            <div className="text-yellow-300 mt-0.5">{node.bottlenecks.join(', ')}</div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* WATCHDOG OPERATING VIOLATIONS */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
              <ShieldAlert className="h-4.5 w-4.5 text-yellow-400" /> Watchdog Operating Violations
            </h3>

            <div className="space-y-3">
              {violations.map((violation) => (
                <div key={violation.violationId} className="p-3 bg-slate-950/60 rounded-lg border border-slate-850 flex items-start gap-3">
                  {violation.severity === 'CRITICAL' ? (
                    <XOctagon className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                  ) : violation.severity === 'WARNING' ? (
                    <AlertCircle className="h-5 w-5 text-yellow-500 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1.5 flex-1">
                    <div className="flex justify-between items-center gap-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-slate-400 bg-slate-850 px-1 py-0.2 rounded">
                          {violation.violationId}
                        </span>
                        <span className="font-bold text-slate-200 text-xs">{violation.type}</span>
                      </div>
                      <span className={`px-1 rounded text-[8px] font-mono ${
                        violation.severity === 'CRITICAL' 
                          ? 'bg-red-950 text-red-400' 
                          : 'bg-yellow-950 text-yellow-400'
                      }`}>
                        {violation.severity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-normal">{violation.description}</p>
                    <div className="text-[10px] font-mono text-slate-500">
                      Impacted Module: {violation.impactedModule}
                    </div>
                    <div className="p-2 bg-slate-900 rounded border border-slate-800 text-[11px] leading-relaxed">
                      <span className="font-bold text-slate-400 font-mono text-[9px] uppercase tracking-wide block">Resolution Protocol:</span>
                      <span className="text-slate-300">{violation.suggestedResolution}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
