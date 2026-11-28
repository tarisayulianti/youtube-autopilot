import React, { useState, useEffect } from 'react';
import DecisionIntelligenceDashboard from './DecisionIntelligenceDashboard';
import SelfLearningDashboard from './SelfLearningDashboard';
import StrategicIntelligenceDashboard from './StrategicIntelligenceDashboard';
import { ExecutiveCockpitDashboard } from './ExecutiveCockpitDashboard';
import { BusinessIntelligenceDashboard } from './BusinessIntelligenceDashboard';
import { MemoryDashboard } from './MemoryDashboard';
import WorkspaceDashboard from './WorkspaceDashboard';
import { 
  ShieldCheck, 
  Activity, 
  Inbox, 
  Cpu, 
  Target, 
  RefreshCw,
  CheckCircle2,
  XCircle,
  Briefcase,
  Building2,
  GitBranch,
  Sun,
  Moon,
  Clock,
  HeartPulse,
  ThumbsUp,
  ThumbsDown,
  LineChart
} from 'lucide-react';

export function AutonomousCEODashboard() {
  const [state, setState] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchState = async () => {
    try {
      const res = await fetch('/api/autonomous-ceo/dashboard');
      if (res.ok) {
        const data = await res.json();
        setState(data);
      }
    } catch (e) {
      console.error('Failed to load Autonomous CEO state', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchState();
    const interval = setInterval(fetchState, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleDecision = async (id: string, action: 'approve' | 'reject') => {
    try {
      await fetch(`/api/autonomous-ceo/decision/${id}/${action}`, { method: 'POST' });
      fetchState();
    } catch (e) {
      console.error(`Failed to ${action} decision`, e);
    }
  };

  if (loading || !state) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="p-6 bg-slate-50 min-h-screen text-slate-900 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        <header className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 flex items-center gap-3">
            <Cpu className="w-8 h-8 text-indigo-600" />
            Autonomous CEO
          </h1>
          <p className="text-slate-500 mt-2">Executive oversight and decision approval interface.</p>
        </header>

        {/* Top KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center gap-4">
            <div className="p-3 bg-indigo-100 text-indigo-600 rounded-full">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Trust Score</p>
              <h2 className="text-2xl font-bold">{state.trustScore}/100</h2>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center gap-4">
            <div className="p-3 bg-emerald-100 text-emerald-600 rounded-full">
              <HeartPulse className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Company Health</p>
              <h2 className="text-2xl font-bold">{state.overallHealth}</h2>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center gap-4">
            <div className="p-3 bg-amber-100 text-amber-600 rounded-full">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Active Alerts</p>
              <h2 className="text-2xl font-bold">{state.alerts.length}</h2>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Pending Decisions</p>
              <h2 className="text-2xl font-bold">{state.decisions.length}</h2>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center gap-4">
            <div className="p-3 bg-purple-100 text-purple-600 rounded-full">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Enterprise Hierarchy</p>
              <h2 className="text-sm font-bold text-slate-800">Org → Dept → Team → Proj</h2>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center gap-4">
            <div className="p-3 bg-cyan-100 text-cyan-600 rounded-full">
              <GitBranch className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Workflow Automation</p>
              <h2 className="text-sm font-bold text-slate-800">C7.4 Platform Active</h2>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Morning Briefing */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-medium flex items-center gap-2 mb-4">
                <Sun className="w-5 h-5 text-amber-500" />
                Morning Briefing
              </h3>
              <div className="bg-slate-50 border border-slate-100 rounded-lg p-4">
                <p className="font-semibold text-slate-800">{state.morningBriefing.headline}</p>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  {state.morningBriefing.keyMetrics.map((m: any, idx: number) => (
                    <div key={idx} className="bg-white p-3 rounded border border-slate-100">
                      <span className="text-xs text-slate-500 uppercase">{m.name}</span>
                      <div className="font-bold text-lg">{m.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Pending Decisions */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-medium flex items-center gap-2 mb-4">
                <Briefcase className="w-5 h-5 text-indigo-600" />
                Pending Decisions
              </h3>
              {state.decisions.length === 0 ? (
                <div className="text-sm text-slate-500 italic p-4 bg-slate-50 rounded-lg border border-slate-100">
                  No pending decisions at this time.
                </div>
              ) : (
                <div className="space-y-4">
                  {state.decisions.map((d: any) => (
                    <div key={d.id} className="border border-slate-200 rounded-lg p-4 flex flex-col md:flex-row gap-4 justify-between">
                      <div>
                        <h4 className="font-semibold text-slate-900">{d.title}</h4>
                        <p className="text-sm text-slate-600 mt-1">{d.description}</p>
                        <p className="text-xs text-indigo-600 font-medium mt-2">Impact: {d.impact}</p>
                      </div>
                      <div className="flex gap-2 items-start shrink-0">
                        <button 
                          onClick={() => handleDecision(d.id, 'approve')}
                          className="px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-sm font-medium rounded-md transition-colors flex items-center gap-1">
                          <ThumbsUp className="w-4 h-4" /> Approve
                        </button>
                        <button 
                          onClick={() => handleDecision(d.id, 'reject')}
                          className="px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-700 text-sm font-medium rounded-md transition-colors flex items-center gap-1">
                          <ThumbsDown className="w-4 h-4" /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Enterprise Multi-Workspace Cockpit (Sprint C7.1) */}
            <WorkspaceDashboard />

            {/* Autonomous CEO Memory & Knowledge Intelligence Engine Cockpit (Sprint C5.6) */}
            <MemoryDashboard />

            {/* Autonomous Business Intelligence Engine Cockpit (Sprint C5.5) */}
            <BusinessIntelligenceDashboard />

            {/* Autonomous CEO Executive Engine Cockpit (Sprint C5.4) */}
            <ExecutiveCockpitDashboard />

            {/* Strategic Intelligence Engine Cockpit */}
            <StrategicIntelligenceDashboard />

            {/* Decision Intelligence Engine Cockpit */}
            <div className="bg-slate-900 rounded-xl shadow-lg border border-slate-800 p-6 space-y-6">
              <DecisionIntelligenceDashboard />
              <SelfLearningDashboard />
            </div>

            {/* Executive Timeline */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-medium flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-slate-600" />
                Executive Timeline
              </h3>
              <div className="space-y-4">
                {state.timeline.slice(0, 5).map((evt: any) => (
                  <div key={evt.id} className="flex gap-3 text-sm">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5"></div>
                      <div className="w-px h-full bg-slate-200 my-1"></div>
                    </div>
                    <div className="pb-4">
                      <span className="text-xs text-slate-400 font-mono">{new Date(evt.time).toLocaleTimeString()}</span>
                      <p className="font-medium text-slate-800">{evt.title}</p>
                      <p className="text-slate-600 text-xs mt-0.5">{evt.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Sidebar Area */}
          <div className="space-y-6">
            
            {/* Executive Goals */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-medium flex items-center gap-2 mb-4">
                <LineChart className="w-5 h-5 text-emerald-600" />
                Executive Goals
              </h3>
              <div className="space-y-4">
                {state.goals.map((g: any) => (
                  <div key={g.id}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-slate-700">{g.title}</span>
                      <span className="text-slate-500">{g.progress}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${g.progress}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Inbox */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-medium flex items-center gap-2 mb-4">
                <Inbox className="w-5 h-5 text-blue-600" />
                Executive Inbox
              </h3>
              <div className="space-y-3">
                {state.inbox.map((msg: any) => (
                  <div key={msg.id} className="p-3 bg-slate-50 rounded border border-slate-100 text-sm">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-semibold text-slate-800">{msg.from}</span>
                      {!msg.isRead && <span className="w-2 h-2 rounded-full bg-blue-500"></span>}
                    </div>
                    <p className="text-slate-700 font-medium">{msg.subject}</p>
                    <p className="text-slate-500 text-xs mt-1 truncate">{msg.body}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Evening Report Preview */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-medium flex items-center gap-2 mb-4">
                <Moon className="w-5 h-5 text-indigo-400" />
                Evening Report
              </h3>
              <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4">
                <p className="text-sm font-medium text-indigo-900">{state.eveningReport.summary}</p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
