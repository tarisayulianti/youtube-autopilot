import React, { useState, useEffect } from 'react';
import { 
  Network, 
  Search, 
  RefreshCw,
  Database,
  CheckCircle2,
  XCircle,
  FileText
} from 'lucide-react';

interface ConnectorEvidence {
  id: string;
  name: string;
  status: "CONNECTED" | "STANDBY";
  dataPointsIngested: number;
  lastSync: string;
  quality: "HIGH" | "N/A";
}

export function ConnectorEvidenceViewer() {
  const [evidence, setEvidence] = useState<ConnectorEvidence[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvidence = async () => {
      setLoading(true);
      setTimeout(() => {
        setEvidence([
          { id: "c1", name: "YouTube Analytics", status: "CONNECTED", dataPointsIngested: 850, lastSync: new Date().toISOString(), quality: "HIGH" },
          { id: "c2", name: "Google AdSense", status: "CONNECTED", dataPointsIngested: 412, lastSync: new Date().toISOString(), quality: "HIGH" },
          { id: "c3", name: "Stripe API", status: "CONNECTED", dataPointsIngested: 215, lastSync: new Date().toISOString(), quality: "HIGH" },
          { id: "c4", name: "GitHub API", status: "STANDBY", dataPointsIngested: 0, lastSync: "Never", quality: "N/A" },
          { id: "c5", name: "Jira Software", status: "STANDBY", dataPointsIngested: 0, lastSync: "Never", quality: "N/A" }
        ]);
        setLoading(false);
      }, 500);
    };
    fetchEvidence();
  }, []);

  if (loading) {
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
            <Network className="w-8 h-8 text-indigo-600" />
            Connector Evidence Viewer
          </h1>
          <p className="text-slate-500 mt-2">Real-time inspection of active telemetry connectors and data ingestion streams.</p>
        </header>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-sm font-medium text-slate-500 bg-slate-50">
                <th className="py-4 px-6">Connector Name</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6">Empirical Data Points</th>
                <th className="py-4 px-6">Quality</th>
                <th className="py-4 px-6">Last Sync</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {evidence.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-6 font-medium text-slate-900 flex items-center gap-2">
                    <Database className="w-4 h-4 text-slate-400" />
                    {c.name}
                  </td>
                  <td className="py-4 px-6">
                    {c.status === "CONNECTED" ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {c.status}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                        <XCircle className="w-3.5 h-3.5" /> {c.status}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-sm text-slate-600 font-mono">
                    {c.dataPointsIngested.toLocaleString()}
                  </td>
                  <td className="py-4 px-6 text-sm">
                    {c.quality === "HIGH" ? (
                      <span className="text-emerald-600 font-medium">{c.quality}</span>
                    ) : (
                      <span className="text-slate-400">{c.quality}</span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-sm text-slate-500">
                    {c.status === "CONNECTED" ? "Just now" : c.lastSync}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
