import React, { useState, useEffect } from "react";
import {
  Code2,
  Key,
  Webhook,
  BarChart3,
  Terminal,
  ShieldCheck,
  Activity,
  Layers,
  Plus,
  RefreshCw,
  Copy,
  CheckCircle,
  AlertTriangle,
  Zap,
  Globe,
  Download,
  BookOpen,
  Cpu,
  Server,
  Sliders,
  Play
} from "lucide-react";

export default function DeveloperPortalDashboard() {
  const [activeTab, setActiveTab] = useState<
    | "overview"
    | "apps"
    | "keys"
    | "webhooks"
    | "analytics"
    | "quota"
    | "sdk"
    | "docs"
    | "health"
  >("overview");

  const [portalData, setPortalData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Form states
  const [newAppName, setNewAppName] = useState("");
  const [newAppDesc, setNewAppDesc] = useState("");
  const [newAppType, setNewAppType] = useState<"web" | "mobile" | "backend" | "agent">("backend");

  const [newWebhookUrl, setNewWebhookUrl] = useState("");
  const [selectedEvents, setSelectedEvents] = useState<string[]>(["publishing.completed"]);

  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyRpm, setNewKeyRpm] = useState(1000);

  const [sdkLanguage, setSdkLanguage] = useState<string>("typescript");
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const fetchPortalData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/platform");
      const json = await res.json();
      if (json.success) {
        setPortalData(json.data);
      }
    } catch (err) {
      console.error("Failed to load Developer Portal data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortalData();
  }, []);

  const handleCreateApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppName) return;
    try {
      const res = await fetch("/api/platform/apps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          developerId: "dev-001",
          organizationId: "org-enterprise-01",
          name: newAppName,
          description: newAppDesc || "Enterprise client application",
          appType: newAppType
        })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage(`Application '${newAppName}' created successfully with primary API key.`);
        setNewAppName("");
        setNewAppDesc("");
        fetchPortalData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWebhookUrl) return;
    try {
      const res = await fetch("/api/platform/webhooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appId: portalData?.apps[0]?.id || "app-001",
          organizationId: "org-enterprise-01",
          targetUrl: newWebhookUrl,
          events: selectedEvents
        })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage(`Webhook endpoint registered for ${newWebhookUrl}`);
        setNewWebhookUrl("");
        fetchPortalData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName) return;
    try {
      const res = await fetch("/api/platform/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appId: portalData?.apps[0]?.id || "app-001",
          organizationId: "org-enterprise-01",
          name: newKeyName,
          rateLimitRpm: newKeyRpm,
          scopes: ["*"]
        })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage(`API Key '${newKeyName}' generated: ${json.data.secretKey}`);
        setNewKeyName("");
        fetchPortalData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTestWebhook = async (id: string) => {
    try {
      const res = await fetch(`/api/platform/webhooks/${id}/test`, { method: "POST" });
      const json = await res.json();
      if (json.success) {
        setActionMessage(`Test ping sent to webhook ${id}. Status 200 OK.`);
        fetchPortalData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRotateKey = async (id: string) => {
    try {
      const res = await fetch(`/api/platform/keys/${id}/rotate`, { method: "POST" });
      const json = await res.json();
      if (json.success) {
        setActionMessage(`API Key rotated. New key: ${json.data.newSecretKey}`);
        fetchPortalData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(text);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px] text-slate-400">
        <RefreshCw className="w-8 h-8 animate-spin mr-3 text-cyan-500" />
        <span>Loading Enterprise Developer Platform...</span>
      </div>
    );
  }

  const { apps, keys, webhooks, analytics, health, sdks, apiRegistry, recentDeliveries } = portalData || {};

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 rounded-xl text-cyan-400">
                <Code2 className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                  Enterprise Public API & SDK Platform
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono">
                    Sprint C9.5
                  </span>
                </h1>
                <p className="text-sm text-slate-400">
                  Programmable API Gateway, Multi-Language SDKs, Rate Limiting & Developer Portal
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/50 text-xs text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Gateway: {health?.gatewayStatus || "HEALTHY"}</span>
            </div>

            <button
              onClick={fetchPortalData}
              className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg transition-colors"
              title="Refresh Platform State"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Global Action Banner Notification */}
        {actionMessage && (
          <div className="mt-4 p-3 bg-cyan-950/60 border border-cyan-500/40 rounded-xl text-cyan-200 text-sm flex items-center justify-between">
            <div className="flex items-center space-x-2 font-mono text-xs">
              <CheckCircle className="w-4 h-4 text-cyan-400" />
              <span>{actionMessage}</span>
            </div>
            <button onClick={() => setActionMessage(null)} className="text-slate-400 hover:text-white">×</button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center overflow-x-auto space-x-1 mt-6 border-t border-slate-800/80 pt-4 text-sm font-medium">
          {[
            { id: "overview", label: "Overview", icon: Layers },
            { id: "apps", label: "Applications", icon: Terminal },
            { id: "keys", label: "API Keys", icon: Key },
            { id: "webhooks", label: "Webhooks", icon: Webhook },
            { id: "analytics", label: "API Analytics", icon: BarChart3 },
            { id: "quota", label: "Rate Limits & Quota", icon: Sliders },
            { id: "sdk", label: "SDK Architectures", icon: Cpu },
            { id: "docs", label: "API Documentation", icon: BookOpen },
            { id: "health", label: "System Health", icon: Activity }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold shadow-sm"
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

      {/* OVERVIEW TAB */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Top Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl">
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Registered Apps</span>
                <Terminal className="w-5 h-5 text-cyan-400" />
              </div>
              <div className="mt-2 text-2xl font-bold text-white">{apps?.length || 0}</div>
              <p className="mt-1 text-xs text-slate-400">Enterprise Integrations</p>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl">
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active API Keys</span>
                <Key className="w-5 h-5 text-blue-400" />
              </div>
              <div className="mt-2 text-2xl font-bold text-white">{keys?.length || 0}</div>
              <p className="mt-1 text-xs text-emerald-400">Scoped Authentication Tokens</p>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl">
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Webhooks Registered</span>
                <Webhook className="w-5 h-5 text-purple-400" />
              </div>
              <div className="mt-2 text-2xl font-bold text-white">{webhooks?.length || 0}</div>
              <p className="mt-1 text-xs text-purple-300">Active Event Listeners</p>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl">
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total API Traffic</span>
                <BarChart3 className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="mt-2 text-2xl font-bold text-white">{analytics?.totalRequests || 0}</div>
              <p className="mt-1 text-xs text-slate-400">Avg Latency: {analytics?.avgLatencyMs != null ? `${analytics.avgLatencyMs}ms` : "—"}</p>
            </div>
          </div>

          {/* Quick API Gateway Quick Start */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              Enterprise API Gateway Quick Start
            </h3>
            <p className="text-sm text-slate-300 mb-4">
              Send authenticated REST requests using standard Bearer authorization headers.
            </p>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 space-y-2 overflow-x-auto">
              <div className="text-slate-500"># Example 1: Execute AI Strategic Agent via Public API</div>
              <div>
                curl -X POST https://api.autonomousceo.ai/api/v1/agents/execute \<br />
                &nbsp;&nbsp;-H <span className="text-emerald-400">"Authorization: Bearer pk_live_e8f9..."</span> \<br />
                &nbsp;&nbsp;-H <span className="text-cyan-400">"X-API-Version: v1"</span> \<br />
                &nbsp;&nbsp;-H "Content-Type: application/json" \<br />
                &nbsp;&nbsp;-d &#123; "agentId": "ag-strategic-planner", "prompt": "Synthesize market expansion" &#125;
              </div>
            </div>
          </div>

          {/* Apps & Webhooks Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
              <h4 className="text-sm font-bold text-white mb-3 flex items-center justify-between">
                <span>Active Applications</span>
                <span className="text-xs text-cyan-400">{apps?.length} Apps</span>
              </h4>
              <div className="space-y-3">
                {apps?.map((app: any) => (
                  <div key={app.id} className="p-3 bg-slate-950/80 border border-slate-800 rounded-lg flex items-center justify-between">
                    <div>
                      <div className="font-medium text-white text-sm">{app.name}</div>
                      <div className="text-xs text-slate-400">{app.description}</div>
                    </div>
                    <span className="text-xs px-2 py-1 rounded bg-slate-800 text-slate-300 font-mono">
                      {app.appType}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
              <h4 className="text-sm font-bold text-white mb-3 flex items-center justify-between">
                <span>Webhook Subscriptions</span>
                <span className="text-xs text-purple-400">{webhooks?.length} Active</span>
              </h4>
              <div className="space-y-3">
                {webhooks?.map((wh: any) => (
                  <div key={wh.id} className="p-3 bg-slate-950/80 border border-slate-800 rounded-lg space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-cyan-400 truncate max-w-[280px]">{wh.targetUrl}</span>
                      <button
                        onClick={() => handleTestWebhook(wh.id)}
                        className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 hover:bg-purple-500/30"
                      >
                        Test Ping
                      </button>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Events: {wh.events.join(", ")}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* APPLICATIONS TAB */}
      {activeTab === "apps" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-cyan-400" />
              Register New Developer Application
            </h3>

            <form onSubmit={handleCreateApp} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Application Name</label>
                <input
                  type="text"
                  value={newAppName}
                  onChange={(e) => setNewAppName(e.target.value)}
                  placeholder="e.g. Enterprise Salesforce Connector"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Description</label>
                <input
                  type="text"
                  value={newAppDesc}
                  onChange={(e) => setNewAppDesc(e.target.value)}
                  placeholder="e.g. Syncs decisions directly into ERP"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Type</label>
                <select
                  value={newAppType}
                  onChange={(e) => setNewAppType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="web">Web Application</option>
                  <option value="mobile">Mobile Client</option>
                  <option value="backend">Backend Service</option>
                  <option value="agent">Autonomous AI Agent</option>
                </select>
              </div>

              <div className="md:col-span-3 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors"
                >
                  Create Application
                </button>
              </div>
            </form>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Registered Developer Applications</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="text-xs uppercase bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3">App Name</th>
                    <th className="p-3">App ID</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Created At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {apps?.map((app: any) => (
                    <tr key={app.id} className="hover:bg-slate-800/30">
                      <td className="p-3 font-medium text-white">{app.name}</td>
                      <td className="p-3 font-mono text-xs text-slate-400">{app.id}</td>
                      <td className="p-3 font-mono text-xs text-cyan-400">{app.appType}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {app.status}
                        </span>
                      </td>
                      <td className="p-3 text-xs text-slate-400">{new Date(app.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* API KEYS TAB */}
      {activeTab === "keys" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Key className="w-5 h-5 text-blue-400" />
              Generate Scoped API Key
            </h3>

            <form onSubmit={handleCreateKey} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Key Label</label>
                <input
                  type="text"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="e.g. Read-Only Production Token"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Rate Limit (RPM)</label>
                <input
                  type="number"
                  value={newKeyRpm}
                  onChange={(e) => setNewKeyRpm(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors"
                >
                  Generate Key
                </button>
              </div>
            </form>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Active API Keys</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="text-xs uppercase bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3">Key Name</th>
                    <th className="p-3">Key Prefix</th>
                    <th className="p-3">Scopes</th>
                    <th className="p-3">RPM Limit</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {keys?.map((k: any) => (
                    <tr key={k.id} className="hover:bg-slate-800/30">
                      <td className="p-3 font-medium text-white">{k.name}</td>
                      <td className="p-3 font-mono text-xs text-cyan-400 flex items-center space-x-2">
                        <span>{k.keyPrefix}...</span>
                        <button
                          onClick={() => copyToClipboard(k.keyPrefix)}
                          className="text-slate-500 hover:text-slate-300"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </td>
                      <td className="p-3 text-xs text-slate-400">{k.scopes.join(", ")}</td>
                      <td className="p-3 font-mono text-xs text-amber-400">{k.rateLimitRpm} RPM</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {k.status}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        <button
                          onClick={() => handleRotateKey(k.id)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs border border-slate-700"
                        >
                          Rotate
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

      {/* WEBHOOKS TAB */}
      {activeTab === "webhooks" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Webhook className="w-5 h-5 text-purple-400" />
              Register Enterprise Webhook Endpoint
            </h3>

            <form onSubmit={handleCreateWebhook} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Target Endpoint URL</label>
                <input
                  type="url"
                  value={newWebhookUrl}
                  onChange={(e) => setNewWebhookUrl(e.target.value)}
                  placeholder="https://api.yourcompany.com/webhooks/ceo-events"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-2">Subscribe to Platform Events</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                  {[
                    "publishing.completed",
                    "rendering.completed",
                    "subscription.updated",
                    "invoice.paid",
                    "quota.changed",
                    "workspace.created",
                    "channel.connected",
                    "company_brain.decision"
                  ].map((ev) => (
                    <label key={ev} className="flex items-center space-x-2 bg-slate-950 p-2 rounded border border-slate-800 text-slate-300">
                      <input
                        type="checkbox"
                        checked={selectedEvents.includes(ev)}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedEvents([...selectedEvents, ev]);
                          else setSelectedEvents(selectedEvents.filter((x) => x !== ev));
                        }}
                        className="rounded bg-slate-800 border-slate-700 text-cyan-500 focus:ring-0"
                      />
                      <span>{ev}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm transition-colors"
                >
                  Register Webhook
                </button>
              </div>
            </form>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Webhook Delivery Log</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="text-xs uppercase bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3">Delivery ID</th>
                    <th className="p-3">Event</th>
                    <th className="p-3">Status Code</th>
                    <th className="p-3">Duration</th>
                    <th className="p-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {recentDeliveries?.map((d: any) => (
                    <tr key={d.id} className="hover:bg-slate-800/30">
                      <td className="p-3 font-mono text-xs text-slate-400">{d.id}</td>
                      <td className="p-3 font-mono text-xs text-purple-400">{d.event}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-xs border ${d.success && d.statusCode ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" : "bg-slate-500/20 text-slate-400 border-slate-500/30"}`}>
                          {d.success && d.statusCode ? `${d.statusCode} OK` : "Not sent"}
                        </span>
                      </td>
                      <td className="p-3 text-xs text-slate-400">{d.durationMs}ms</td>
                      <td className="p-3 text-xs text-slate-400">{new Date(d.timestamp).toLocaleTimeString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ANALYTICS TAB */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl">
              <span className="text-xs text-slate-400 uppercase font-semibold">Total Requests</span>
              <div className="mt-2 text-2xl font-bold text-white">{analytics?.totalRequests}</div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl">
              <span className="text-xs text-slate-400 uppercase font-semibold">Failure Rate</span>
              <div className="mt-2 text-2xl font-bold text-emerald-400">{analytics?.failureRatePercent}%</div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl">
              <span className="text-xs text-slate-400 uppercase font-semibold">P95 Latency</span>
              <div className="mt-2 text-2xl font-bold text-cyan-400">{analytics?.p95LatencyMs}ms</div>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Top Executed API Endpoints</h3>
            <div className="space-y-3">
              {analytics?.topEndpoints?.map((ep: any) => (
                <div key={ep.endpoint} className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="font-mono text-sm text-cyan-300">{ep.endpoint}</div>
                    <div className="text-xs text-slate-400">Error Rate: {ep.errorRate}%</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-white">{ep.count} reqs</div>
                    <div className="text-xs text-slate-400">{ep.avgLatency}ms avg</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* QUOTA & RATE LIMITS TAB */}
      {activeTab === "quota" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-2">Platform Rate Limit Specifications</h3>
            <p className="text-sm text-slate-400 mb-6">
              Multi-tier rate limits enforce API Stability across global clusters.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400 font-semibold uppercase">RPM Limit</div>
                <div className="text-2xl font-bold text-cyan-400 mt-2">1,000 / min</div>
                <p className="text-xs text-slate-500 mt-1">Per API Key default</p>
              </div>

              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400 font-semibold uppercase">Hourly Cap</div>
                <div className="text-2xl font-bold text-blue-400 mt-2">50,000 / hr</div>
                <p className="text-xs text-slate-500 mt-1">Automatic sliding window</p>
              </div>

              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400 font-semibold uppercase">Burst Ceiling</div>
                <div className="text-2xl font-bold text-purple-400 mt-2">50 req / sec</div>
                <p className="text-xs text-slate-500 mt-1">Instant throttle threshold</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SDK ARCHITECTURES TAB */}
      {activeTab === "sdk" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyan-400" />
              Multi-Language Enterprise SDK Foundations
            </h3>

            <div className="flex space-x-2 border-b border-slate-800 pb-3 mb-6 overflow-x-auto">
              {sdks?.map((s: any) => (
                <button
                  key={s.language}
                  onClick={() => setSdkLanguage(s.language)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono capitalize transition-all ${
                    sdkLanguage === s.language
                      ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                      : "text-slate-400 hover:bg-slate-800"
                  }`}
                >
                  {s.language}
                </button>
              ))}
            </div>

            {(() => {
              const current = sdks?.find((x: any) => x.language === sdkLanguage) || sdks?.[0];
              if (!current) return null;
              return (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-xs text-cyan-300">
                    <span>{current.installCommand}</span>
                    <button onClick={() => copyToClipboard(current.installCommand)} className="text-slate-400 hover:text-white">
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-200 overflow-x-auto">
                    <pre>{current.clientExample}</pre>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* API DOCUMENTATION TAB */}
      {activeTab === "docs" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-400" />
              Enterprise API Endpoint Matrix
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="text-xs uppercase bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3">Path Pattern</th>
                    <th className="p-3">Target Subsystem</th>
                    <th className="p-3">Required Scope</th>
                    <th className="p-3">Access Policy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {apiRegistry?.map((r: any) => (
                    <tr key={r.pathPattern} className="hover:bg-slate-800/30">
                      <td className="p-3 font-mono text-xs text-cyan-400">{r.pathPattern}</td>
                      <td className="p-3 font-medium text-white">{r.targetModule}</td>
                      <td className="p-3 font-mono text-xs text-slate-400">{r.requiredScope}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-xs ${r.allowPublic ? 'bg-amber-500/20 text-amber-300' : 'bg-blue-500/20 text-blue-300'}`}>
                          {r.allowPublic ? 'Public' : 'Authenticated'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SYSTEM HEALTH TAB */}
      {activeTab === "health" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">API Subsystem Diagnostic Report</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(health?.subsystemChecks || {}).map(([key, val]: [string, any]) => (
                <div key={key} className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                  <span className="font-mono text-xs uppercase text-slate-300">{key}</span>
                  <span className="px-2.5 py-0.5 rounded text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    {val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
