import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  TrendingUp, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Brain,
  ListTodo,
  TrendingDown,
  RefreshCw,
  Cpu
} from 'lucide-react';

interface PilotMetrics {
  executiveHealthScore: number;
  revenueTrend: number;
  growthTrend: number;
  riskScore: number;
  connectorHealth: number;
  aiConfidence: number;
  topPriorities: string[];
  topRisks: string[];
}

export function ExecutivePilotKpiDashboard() {
  const [metrics, setMetrics] = useState<PilotMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API fetch for the dashboard data
    const fetchMetrics = async () => {
      setLoading(true);
      setTimeout(() => {
        setMetrics({
          executiveHealthScore: 92,
          revenueTrend: 12.5,
          growthTrend: 8.4,
          riskScore: 18,
          connectorHealth: 100,
          aiConfidence: 87,
          topPriorities: [
            "Scale GCP Kubernetes Cluster based on CPU trends",
            "Optimize AdSense CPM on tutorial content",
            "Reallocate $5,000 to Techgear Affiliate channel"
          ],
          topRisks: [
            "Stripe API latency spikes during peak hours",
            "Potential sponsor churn due to delayed deliverables",
            "Cloudflare WAF rules blocking valid webhooks"
          ]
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
            <Cpu className="w-8 h-8 text-indigo-600" />
            Executive KPI Dashboard
          </h1>
          <p className="text-slate-500 mt-2">Production Pilot & AI Accuracy Monitoring</p>
        </header>

        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4">
          <KpiCard 
            title="Health Score" 
            value={`${metrics.executiveHealthScore}/100`} 
            icon={<Activity className="w-5 h-5 text-emerald-500" />} 
          />
          <KpiCard 
            title="Revenue Trend" 
            value={`+${metrics.revenueTrend}%`} 
            icon={<TrendingUp className="w-5 h-5 text-emerald-500" />} 
          />
          <KpiCard 
            title="Growth Trend" 
            value={`+${metrics.growthTrend}%`} 
            icon={<TrendingUp className="w-5 h-5 text-blue-500" />} 
          />
          <KpiCard 
            title="Risk Score" 
            value={`${metrics.riskScore}/100`} 
            icon={<AlertTriangle className="w-5 h-5 text-amber-500" />} 
          />
          <KpiCard 
            title="Connector Health" 
            value={`${metrics.connectorHealth}%`} 
            icon={<ShieldCheck className="w-5 h-5 text-emerald-500" />} 
          />
          <KpiCard 
            title="AI Confidence" 
            value={`${metrics.aiConfidence}%`} 
            icon={<Brain className="w-5 h-5 text-indigo-500" />} 
          />
        </div>

        {/* Priorities and Risks */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-medium flex items-center gap-2 mb-4">
              <ListTodo className="w-5 h-5 text-blue-600" />
              Top 3 Priorities
            </h3>
            <ul className="space-y-3">
              {metrics.topPriorities.map((priority, idx) => (
                <li key={idx} className="flex items-start gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div className="mt-0.5 bg-blue-100 text-blue-700 w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium shrink-0">
                    {idx + 1}
                  </div>
                  <span className="text-sm text-slate-700">{priority}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-medium flex items-center gap-2 mb-4">
              <TrendingDown className="w-5 h-5 text-red-500" />
              Top 3 Risks
            </h3>
            <ul className="space-y-3">
              {metrics.topRisks.map((risk, idx) => (
                <li key={idx} className="flex items-start gap-3 bg-rose-50 p-3 rounded-lg border border-rose-100">
                  <div className="mt-0.5 bg-rose-200 text-rose-800 w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium shrink-0">
                    {idx + 1}
                  </div>
                  <span className="text-sm text-slate-700">{risk}</span>
                </li>
              ))}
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
