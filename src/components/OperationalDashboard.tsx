import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  RefreshCw,
  Mail,
  Calendar,
  AlertCircle
} from 'lucide-react';

interface OperationalMetrics {
  processedEvents: number;
  activeTasks: number;
  openIncidents: number;
  unreadMessages: number;
  trustScore: number;
  accuracyScore: number;
}

export function OperationalDashboard() {
  const [metrics, setMetrics] = useState<OperationalMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      setLoading(true);
      setTimeout(() => {
        setMetrics({
          processedEvents: 14502,
          activeTasks: 2,
          openIncidents: 0,
          unreadMessages: 1,
          trustScore: 98,
          accuracyScore: 92
        });
        setLoading(false);
      }, 500);
    };
    fetchMetrics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!metrics) return null;

  return (
    <div className="p-6 bg-slate-50 min-h-screen text-slate-900 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        <header className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 flex items-center gap-3">
            <Activity className="w-8 h-8 text-blue-600" />
            Live Enterprise Operation
          </h1>
          <p className="text-slate-500 mt-2">Real-time scheduling, event processing, and incident management.</p>
        </header>

        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4">
          <KpiCard 
            title="Events Processed" 
            value={metrics.processedEvents.toLocaleString()} 
            icon={<Activity className="w-5 h-5 text-indigo-500" />} 
          />
          <KpiCard 
            title="Active Tasks" 
            value={metrics.activeTasks.toString()} 
            icon={<Calendar className="w-5 h-5 text-blue-500" />} 
          />
          <KpiCard 
            title="Open Incidents" 
            value={metrics.openIncidents.toString()} 
            icon={<AlertTriangle className="w-5 h-5 text-amber-500" />} 
          />
          <KpiCard 
            title="Unread Inbox" 
            value={metrics.unreadMessages.toString()} 
            icon={<Mail className="w-5 h-5 text-indigo-500" />} 
          />
          <KpiCard 
            title="Trust Score" 
            value={`${metrics.trustScore}/100`} 
            icon={<ShieldCheck className="w-5 h-5 text-emerald-500" />} 
          />
          <KpiCard 
            title="Accuracy" 
            value={`${metrics.accuracyScore}%`} 
            icon={<CheckCircle2 className="w-5 h-5 text-emerald-500" />} 
          />
        </div>

        {/* Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-medium flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-blue-600" />
              Live Scheduler Engine
            </h3>
            <ul className="space-y-3">
                <li className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="text-sm text-slate-700">Enterprise State Backup (15m)</span>
                  <span className="text-xs font-medium bg-emerald-100 text-emerald-700 px-2 py-1 rounded">ACTIVE</span>
                </li>
                <li className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="text-sm text-slate-700">Executive Morning Briefing</span>
                  <span className="text-xs font-medium bg-emerald-100 text-emerald-700 px-2 py-1 rounded">ACTIVE</span>
                </li>
            </ul>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-medium flex items-center gap-2 mb-4">
              <Mail className="w-5 h-5 text-indigo-600" />
              CEO Inbox
            </h3>
            <ul className="space-y-3">
                <li className="flex flex-col gap-1 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-slate-800">Morning Briefing Ready</span>
                    <span className="text-xs text-slate-400">Just now</span>
                  </div>
                  <span className="text-sm text-slate-600">Your daily system health and revenue projections are calculated.</span>
                </li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}

function KpiCard({ title, value, icon }: { title: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-slate-500">{title}</span>
        {icon}
      </div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
    </div>
  );
}
