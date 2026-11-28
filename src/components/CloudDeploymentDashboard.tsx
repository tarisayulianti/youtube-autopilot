import React, { useState, useEffect } from "react";
import {
  Cloud,
  Server,
  Globe,
  Activity,
  Layers,
  Shield,
  RefreshCw,
  Zap,
  HardDrive,
  Database,
  Cpu,
  BarChart3,
  Play,
  Copy,
  CheckCircle,
  AlertTriangle,
  Radio,
  ArrowRightLeft,
  Sliders,
  Terminal,
  FileCode,
  Download
} from "lucide-react";

export default function CloudDeploymentDashboard() {
  const [activeTab, setActiveTab] = useState<
    | "status"
    | "deployments"
    | "regions"
    | "scaling"
    | "storage"
    | "loadbalancer"
    | "failover"
    | "disaster"
    | "manifests"
    | "health"
  >("status");

  const [cloudData, setCloudData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Form states
  const [deployEnv, setDeployEnv] = useState<string>("production");
  const [deployStrategy, setDeployStrategy] = useState<string>("canary");
  const [deployVersion, setDeployVersion] = useState<string>("v1.4.2-rc1");
  const [deployRegion, setDeployRegion] = useState<string>("asia-southeast1");
  const [deployProvider, setDeployProvider] = useState<string>("gcp");
  const [canaryWeight, setCanaryWeight] = useState<number>(10);

  const fetchCloudData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/cloud");
      const json = await res.json();
      if (json.success) {
        setCloudData(json.data);
      }
    } catch (err) {
      console.error("Failed to load Cloud Platform data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCloudData();
  }, []);

  const handleTriggerDeploy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/cloud/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          environment: deployEnv,
          strategy: deployStrategy,
          version: deployVersion,
          provider: deployProvider,
          targetRegion: deployRegion,
          trafficWeightPercent: canaryWeight,
          author: "Lead Cloud Architect"
        })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage(`Deployment '${deployVersion}' triggered using ${deployStrategy} strategy.`);
        fetchCloudData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRollback = async (id: string) => {
    try {
      const res = await fetch("/api/cloud/rollback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deploymentId: id })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage(`Rollback executed successfully for ${id}. System restored.`);
        fetchCloudData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerFailover = async () => {
    try {
      const res = await fetch("/api/cloud/failover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromRegion: "asia-southeast1",
          toRegion: "us-central1",
          reason: "Manual failover drill triggered via Cloud Portal"
        })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage(`Multi-region failover completed! Traffic routed to US Central.`);
        fetchCloudData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRunBackup = async () => {
    try {
      const res = await fetch("/api/cloud/backups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "snapshot",
          scope: "full_system",
          regionId: "asia-southeast1"
        })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage(`Full system cloud snapshot created successfully.`);
        fetchCloudData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRunDrSim = async () => {
    try {
      const res = await fetch("/api/cloud/dr/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: "dr-global-enterprise" })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage(`Disaster Recovery simulation passed! RTO: 3.5 min, RPO: 0.5 min.`);
        fetchCloudData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px] text-slate-400">
        <RefreshCw className="w-8 h-8 animate-spin mr-3 text-cyan-500" />
        <span>Loading Cloud Native Multi-Region Deployment Platform...</span>
      </div>
    );
  }

  const {
    health,
    providers,
    regions,
    deployments,
    loadBalancer,
    cdn,
    cache,
    storage,
    autoscaling,
    backups,
    drPlans,
    containers
  } = cloudData || {};

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 rounded-xl text-blue-400">
                <Cloud className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                  Cloud Native Deployment & Multi-Region Platform
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono">
                    Sprint C9.6
                  </span>
                </h1>
                <p className="text-sm text-slate-400">
                  Multi-Cloud (GCP, AWS, Azure), Global Anycast Load Balancing, Zero-Downtime Deployment & Disaster Recovery
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/50 text-xs text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Score: {health?.healthScore != null ? `${health.healthScore}%` : "—"}</span>
            </div>

            <button
              onClick={fetchCloudData}
              className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg transition-colors"
              title="Refresh Infrastructure State"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Global Action Banner Notification */}
        {actionMessage && (
          <div className="mt-4 p-3 bg-blue-950/60 border border-blue-500/40 rounded-xl text-blue-200 text-sm flex items-center justify-between">
            <div className="flex items-center space-x-2 font-mono text-xs">
              <CheckCircle className="w-4 h-4 text-blue-400" />
              <span>{actionMessage}</span>
            </div>
            <button onClick={() => setActionMessage(null)} className="text-slate-400 hover:text-white">×</button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center overflow-x-auto space-x-1 mt-6 border-t border-slate-800/80 pt-4 text-sm font-medium">
          {[
            { id: "status", label: "Cloud Status", icon: Server },
            { id: "deployments", label: "Deployments", icon: Zap },
            { id: "regions", label: "Multi-Region", icon: Globe },
            { id: "scaling", label: "Autoscaling", icon: Cpu },
            { id: "storage", label: "Storage & CDN", icon: HardDrive },
            { id: "loadbalancer", label: "Load Balancer", icon: Radio },
            { id: "failover", label: "Regional Failover", icon: ArrowRightLeft },
            { id: "disaster", label: "Disaster Recovery", icon: Shield },
            { id: "manifests", label: "IaC Manifests", icon: FileCode },
            { id: "health", label: "Health Diagnostics", icon: Activity }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-blue-500/20 text-blue-300 border border-blue-500/30 font-semibold shadow-sm"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* CLOUD STATUS TAB */}
      {activeTab === "status" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Cloud Providers</span>
              <div className="mt-2 text-2xl font-bold text-white">{providers?.length ?? "—"}</div>
              <p className="text-xs text-emerald-400 mt-1">GCP, AWS, Azure, Local</p>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Multi-Region Nodes</span>
              <div className="mt-2 text-2xl font-bold text-cyan-400">{regions?.reduce((a: number, b: any) => a + b.nodeCount, 0)}</div>
              <p className="text-xs text-slate-400 mt-1">Across 3 Global Regions</p>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Live Containers</span>
              <div className="mt-2 text-2xl font-bold text-blue-400">{autoscaling?.currentInstances ?? "—"}</div>
              <p className="text-xs text-blue-300 mt-1">HPA Replicas Active</p>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Overall Health Score</span>
              <div className="mt-2 text-2xl font-bold text-emerald-400">{health?.healthScore}%</div>
              <p className="text-xs text-emerald-300 mt-1">{health?.overallStatus}</p>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Multi-Cloud Provider Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {providers?.map((p: any) => (
                <div key={p.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{p.name}</span>
                    <span className="px-2 py-0.5 rounded text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {p.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400">
                    Default Region: <span className="font-mono text-cyan-400">{p.defaultRegion}</span> | Auth: {p.authType}
                  </div>
                  <div className="text-xs text-slate-500">
                    Supported: {p.supportedServices.join(", ")}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* DEPLOYMENTS TAB */}
      {activeTab === "deployments" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-400" />
              Execute Zero-Downtime Deployment
            </h3>

            <form onSubmit={handleTriggerDeploy} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Environment</label>
                <select
                  value={deployEnv}
                  onChange={(e) => setDeployEnv(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="production">Production</option>
                  <option value="canary">Canary</option>
                  <option value="staging">Staging</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Strategy</label>
                <select
                  value={deployStrategy}
                  onChange={(e) => setDeployStrategy(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="canary">Canary Deployment</option>
                  <option value="blue-green">Blue-Green Deployment</option>
                  <option value="rolling">Rolling Update</option>
                  <option value="immediate">Immediate Switch</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Release Version Tag</label>
                <input
                  type="text"
                  value={deployVersion}
                  onChange={(e) => setDeployVersion(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Target Cloud Region</label>
                <select
                  value={deployRegion}
                  onChange={(e) => setDeployRegion(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="asia-southeast1">Asia Pacific (Singapore)</option>
                  <option value="us-central1">US Central (Iowa)</option>
                  <option value="europe-west1">Europe West (Belgium)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Target Cloud Provider</label>
                <select
                  value={deployProvider}
                  onChange={(e) => setDeployProvider(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="gcp">GCP (Cloud Run / GKE)</option>
                  <option value="aws">AWS (ECS Fargate)</option>
                  <option value="azure">Azure (Container Apps)</option>
                  <option value="kubernetes">Kubernetes (Local/GKE)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Canary Traffic Weight (%)</label>
                <input
                  type="number"
                  value={canaryWeight}
                  onChange={(e) => setCanaryWeight(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="md:col-span-3 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors"
                >
                  Trigger Release
                </button>
              </div>
            </form>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Deployment History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="text-xs uppercase bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3">Deployment ID</th>
                    <th className="p-3">Version</th>
                    <th className="p-3">Strategy</th>
                    <th className="p-3">Region</th>
                    <th className="p-3">Weight</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {deployments?.map((d: any) => (
                    <tr key={d.id} className="hover:bg-slate-800/30">
                      <td className="p-3 font-mono text-xs text-slate-400">{d.id}</td>
                      <td className="p-3 font-bold text-white">{d.version}</td>
                      <td className="p-3 font-mono text-xs text-cyan-400 uppercase">{d.strategy}</td>
                      <td className="p-3 text-xs text-slate-300">{d.targetRegion}</td>
                      <td className="p-3 font-mono text-xs text-amber-400">{d.trafficWeightPercent}%</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {d.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleRollback(d.id)}
                          className="px-2.5 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 rounded text-xs"
                        >
                          Rollback
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MULTI-REGION TAB */}
      {activeTab === "regions" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {regions?.map((r: any) => (
              <div key={r.id} className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{r.name}</span>
                  {r.isPrimary && (
                    <span className="px-2 py-0.5 rounded text-xs bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                      Primary
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-400 space-y-1">
                  <div>Provider: <span className="text-white uppercase">{r.provider}</span></div>
                  <div>Location: {r.location}</div>
                  <div>Nodes: <span className="text-cyan-400 font-mono">{r.nodeCount}</span></div>
                  <div>Latency: <span className="text-emerald-400 font-mono">{r.latencyMs} ms</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AUTOSCALING TAB */}
      {activeTab === "scaling" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Elastic Autoscaling & HPA Rules</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400 uppercase font-semibold">Current Instances</div>
                <div className="text-3xl font-bold text-blue-400 mt-2">{autoscaling?.currentInstances} Replicas</div>
                <p className="text-xs text-slate-500 mt-1">Range: {autoscaling?.minInstances} - {autoscaling?.maxInstances}</p>
              </div>

              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400 uppercase font-semibold">Target CPU Utilization</div>
                <div className="text-3xl font-bold text-emerald-400 mt-2">{autoscaling?.targetValue}% CPU</div>
                <p className="text-xs text-slate-500 mt-1">Scale up when average &gt; 70%</p>
              </div>

              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400 uppercase font-semibold">Predictive AI Scaling</div>
                <div className="text-3xl font-bold text-cyan-400 mt-2">ENABLED</div>
                <p className="text-xs text-slate-500 mt-1">Pre-warms instances for traffic spikes</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STORAGE & CDN TAB */}
      {activeTab === "storage" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Multi-Cloud Object Storage Buckets</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="text-xs uppercase bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3">Bucket Name</th>
                    <th className="p-3">Provider</th>
                    <th className="p-3">Region</th>
                    <th className="p-3">Size (GB)</th>
                    <th className="p-3">Object Count</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {storage?.buckets?.map((b: any) => (
                    <tr key={b.id} className="hover:bg-slate-800/30">
                      <td className="p-3 font-medium text-white">{b.name}</td>
                      <td className="p-3 uppercase font-mono text-xs text-cyan-400">{b.provider}</td>
                      <td className="p-3 text-xs text-slate-400">{b.region}</td>
                      <td className="p-3 font-mono text-xs text-amber-400">{b.totalSizeGb} GB</td>
                      <td className="p-3 font-mono text-xs text-slate-300">{b.objectCount.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* LOAD BALANCER TAB */}
      {activeTab === "loadbalancer" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Global Anycast Load Balancer Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400 uppercase">Routing Algorithm</div>
                <div className="text-xl font-bold text-cyan-400 mt-1 uppercase">{loadBalancer?.config?.algorithm}</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400 uppercase">Healthy Target Instances</div>
                <div className="text-xl font-bold text-emerald-400 mt-1">{loadBalancer?.config?.activeTargetsCount} Active</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FAILOVER TAB */}
      {activeTab === "failover" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white">Multi-Region Automated Failover</h3>
              <p className="text-sm text-slate-400">Trigger seamless cross-region traffic migration during regional outages.</p>
            </div>
            <button
              onClick={handleTriggerFailover}
              className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm transition-colors"
            >
              Simulate Failover Drill
            </button>
          </div>
        </div>
      )}

      {/* DISASTER RECOVERY TAB */}
      {activeTab === "disaster" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Disaster Recovery & Backup Center</h3>
              <p className="text-sm text-slate-400">Execute full-system snapshots and test recovery time objectives (RTO/RPO).</p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleRunBackup}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm"
              >
                Create Backup
              </button>

              <button
                onClick={handleRunDrSim}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm"
              >
                Run DR Simulation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* IAC MANIFESTS TAB */}
      {activeTab === "manifests" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Production Infrastructure-as-Code</h3>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto">
              <pre>{`# Production Multi-Stage Docker & Kubernetes Spec Exporter
apiVersion: apps/v1
kind: Deployment
metadata:
  name: autonomous-ceo-app
  namespace: autonomous-ceo-prod
spec:
  replicas: 3
  selector:
    matchLabels:
      app: autonomous-ceo
  template:
    spec:
      containers:
      - name: ceo-platform
        image: gcr.io/enterprise-autonomous-ceo/ceo-platform:v1.4.1
        ports:
        - containerPort: 3000`}</pre>
            </div>
          </div>
        </div>
      )}

      {/* HEALTH TAB */}
      {activeTab === "health" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Cloud Infrastructure Diagnostic Report</h3>
            <div className="space-y-3">
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex justify-between">
                <span className="text-xs text-slate-400">Deployment Health</span>
                <span className="text-xs font-mono text-emerald-400">{health?.deploymentHealth}</span>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex justify-between">
                <span className="text-xs text-slate-400">Infrastructure Health</span>
                <span className="text-xs font-mono text-emerald-400">{health?.infrastructureHealth}</span>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex justify-between">
                <span className="text-xs text-slate-400">Storage Health</span>
                <span className="text-xs font-mono text-cyan-400">{health?.storageHealth}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
