import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Activity, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  RefreshCw,
  Database,
  Cpu,
  BarChart
} from 'lucide-react';

interface ReadinessState {
  score: number;
  status: string;
  blocks: string[];
}

interface CoverageState {
  domain: string;
  isPopulated: boolean;
  dataPoints: number;
}

export function EnterpriseGapAnalysisDashboard() {
  const [readiness, setReadiness] = useState<ReadinessState | null>(null);
  const [coverage, setCoverage] = useState<CoverageState[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReadiness = async () => {
      setLoading(true);
      setTimeout(() => {
        setReadiness({
          score: 50,
          status: "PARTIAL_READINESS",
          blocks: [
            "Missing data in domain: Operational Risks",
            "Missing data in domain: Market Trends",
            "Missing data in domain: Strategic Initiatives"
          ]
        });
        setCoverage([
          { domain: "Revenue Metrics", isPopulated: true, dataPoints: 45 },
          { domain: "Audience Segments", isPopulated: true, dataPoints: 12 },
          { domain: "Content Assets", isPopulated: true, dataPoints: 104 },
          { domain: "Operational Risks", isPopulated: false, dataPoints: 0 },
          { domain: "Market Trends", isPopulated: false, dataPoints: 0 },
          { domain: "Strategic Initiatives", isPopulated: false, dataPoints: 0 }
        ]);
        setLoading(false);
      }, 500);
    };
    fetchReadiness();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!readiness) return null;

  return (
    <div className="p-6 bg-slate-50 min-h-screen text-slate-900 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        <header className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 flex items-center gap-3">
            <Search className="w-8 h-8 text-indigo-600" />
            Enterprise Gap Analysis & AI Readiness
          </h1>
          <p className="text-slate-500 mt-2">Empirical data coverage validation and autonomous operational readiness.</p>
        </header>

        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center gap-4">
            <div className={`p-4 rounded-full ${readiness.score >= 80 ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
              <Cpu className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">AI Readiness Score</p>
              <h2 className="text-3xl font-bold">{readiness.score}/100</h2>
              <p className="text-sm font-semibold mt-1 text-amber-600">{readiness.status}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-center">
            <h3 className="text-sm font-medium text-slate-500 flex items-center gap-2 mb-3">
              <ShieldAlert className="w-4 h-4 text-rose-500" />
              Active Readiness Blockers
            </h3>
            <ul className="space-y-2">
              {readiness.blocks.map((block, idx) => (
                <li key={idx} className="text-sm text-slate-700 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                  {block}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Data Coverage Matrix */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mt-6">
          <h3 className="text-lg font-medium flex items-center gap-2 mb-6">
            <Database className="w-5 h-5 text-indigo-600" />
            Data Coverage & Enterprise State Population
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-sm font-medium text-slate-500">
                  <th className="py-3 px-4">Domain</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Empirical Data Points</th>
                  <th className="py-3 px-4">Confidence Calibration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {coverage.map((c, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-4 font-medium text-slate-900">{c.domain}</td>
                    <td className="py-4 px-4">
                      {c.isPopulated ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Populated
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          <AlertTriangle className="w-3.5 h-3.5" /> Empty (No Evidence)
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600">
                      {c.dataPoints} records
                    </td>
                    <td className="py-4 px-4">
                      {c.isPopulated ? (
                        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                           <div className="h-full bg-emerald-500" style={{ width: '100%' }}></div>
                        </div>
                      ) : (
                        <span className="text-xs text-rose-500 italic">Insufficient validated enterprise data</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Executive Question Coverage Matrix */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mt-6">
          <h3 className="text-lg font-medium flex items-center gap-2 mb-4">
            <BarChart className="w-5 h-5 text-indigo-600" />
            Executive Question Coverage Matrix
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-lg">
              <span className="text-sm font-medium text-slate-800">"What was our total revenue last week?"</span>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-3 py-1 rounded-full">YES (Answerable)</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-lg">
              <span className="text-sm font-medium text-slate-800">"Which content segment drove the most subscriptions?"</span>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-3 py-1 rounded-full">YES (Answerable)</span>
            </div>
            <div className="flex flex-col gap-2 p-4 bg-rose-50 border border-rose-100 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-800">"Are there any active project risks blocking Q3 goals?"</span>
                <span className="text-xs font-bold text-rose-600 bg-rose-100 px-3 py-1 rounded-full">NO (Blocked)</span>
              </div>
              <span className="text-xs text-rose-600">Blocked By: Missing Operational Risks data</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
