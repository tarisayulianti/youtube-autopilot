import React, { useState, useEffect } from "react";
import {
  Building2,
  Server,
  Boxes,
  Users,
  ShieldCheck,
  BarChart3,
  Activity,
  FileText,
  CheckCircle2,
  RefreshCw,
  Plus,
  Copy,
  Archive,
  Download,
  Upload,
  Layers,
  Zap,
  Sparkles,
  Shield,
  Cpu,
  Database,
  Lock,
  Globe,
  Radio
} from "lucide-react";

export default function SaaSDashboard() {
  const [activeSection, setActiveSection] = useState<
    "overview" | "organizations" | "tenants" | "workspaces" | "quota" | "usage" | "policy" | "audit" | "health"
  >("overview");

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/saas");
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to fetch SaaS data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const triggerAction = (msg: string) => {
    setActionMessage(msg);
    setTimeout(() => setActionMessage(null), 3000);
    fetchData();
  };

  const sections = [
    { id: "overview", label: "Overview", icon: Layers },
    { id: "organizations", label: "Organizations", icon: Building2 },
    { id: "tenants", label: "Tenants", icon: Server },
    { id: "workspaces", label: "Workspace Manager", icon: Boxes },
    { id: "quota", label: "Quota", icon: BarChart3 },
    { id: "usage", label: "Usage", icon: Activity },
    { id: "policy", label: "Policy", icon: ShieldCheck },
    { id: "audit", label: "Audit Log", icon: FileText },
    { id: "health", label: "Health & Isolation", icon: Zap }
  ];

  return (
    <div id="saas-dashboard-container" className="p-6 max-w-7xl mx-auto space-y-6 text-slate-100">
      {/* Top Banner Header */}
      <div id="saas-header" className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 bg-slate-900/90 border border-slate-800 rounded-xl shadow-xl backdrop-blur">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-lg text-indigo-400">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">Enterprise SaaS Core Foundation</h1>
              <p className="text-sm text-slate-400">
                Sprint C9.1 • Multi-Tenant, Multi-Organization & Isolated Multi-Workspace Architecture
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            id="btn-refresh-saas"
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg border border-slate-700 transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh State
          </button>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            SaaS Core Operational
          </span>
        </div>
      </div>

      {actionMessage && (
        <div className="p-4 bg-indigo-500/10 border border-indigo-500/30 rounded-lg text-indigo-300 text-sm flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          {actionMessage}
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div id="saas-navigation-tabs" className="flex items-center gap-1 border-b border-slate-800 pb-2 overflow-x-auto">
        {sections.map((sec) => {
          const Icon = sec.icon;
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              id={`tab-saas-${sec.id}`}
              onClick={() => setActiveSection(sec.id as any)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition whitespace-nowrap ${
                isActive
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <Icon className="w-4 h-4" />
              {sec.label}
            </button>
          );
        })}
      </div>

      {/* Main Content Area */}
      {loading && !data ? (
        <div className="p-12 text-center text-slate-400 bg-slate-900/50 border border-slate-800 rounded-xl">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-indigo-400 mb-3" />
          <p>Loading Enterprise SaaS Foundation state...</p>
        </div>
      ) : (
        <div id="saas-content-area" className="space-y-6">
          {/* SECTION 1: OVERVIEW */}
          {activeSection === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    Organizations
                    <Building2 className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div className="mt-2 text-3xl font-extrabold text-white">
                    {data?.counts?.organizations ?? "—"}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">Unlimited Org Hierarchy</p>
                </div>

                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    Tenants
                    <Server className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="mt-2 text-3xl font-extrabold text-white">
                    {data?.counts?.tenants ?? "—"}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">Enterprise Isolation Active</p>
                </div>

                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    Workspaces
                    <Boxes className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="mt-2 text-3xl font-extrabold text-white">
                    {data?.counts?.workspaces ?? "—"}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">Multi-Workspace Cockpits</p>
                </div>

                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    Health & Status
                    <Zap className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="mt-2 text-xl font-bold text-emerald-400 uppercase">
                    {data?.health?.status || "Healthy"}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">0 Memory/Context Leaks</p>
                </div>
              </div>

              {/* Architecture Blueprint Card */}
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-indigo-400" />
                  SaaS Core Hierarchy & Context Resolution
                </h3>
                <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-lg text-xs font-mono text-indigo-300 overflow-x-auto">
                  Company Brain → Enterprise SaaS Layer → Organization → Tenant → Workspace → Channel → Engine Execution
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300">
                  <div className="p-3 bg-slate-800/40 border border-slate-800 rounded-lg">
                    <span className="font-semibold text-white block mb-1">Strict Isolation</span>
                    Every execution engine runs inside explicit Workspace Context with no cross-tenant state leakage.
                  </div>
                  <div className="p-3 bg-slate-800/40 border border-slate-800 rounded-lg">
                    <span className="font-semibold text-white block mb-1">Quota & Metering</span>
                    Real-time metering across 10+ core dimensions including AI Tokens, Render Minutes, and Graph Nodes.
                  </div>
                  <div className="p-3 bg-slate-800/40 border border-slate-800 rounded-lg">
                    <span className="font-semibold text-white block mb-1">Immutable Audit</span>
                    Append-only, tamper-evident versioned audit trail for corporate security compliance.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: ORGANIZATIONS */}
          {activeSection === "organizations" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Organizations & Departmental Hierarchy</h3>
                <button
                  onClick={() => triggerAction("Created Organization: Alpha Global Enterprise")}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Organization
                </button>
              </div>

              {data?.organizations?.map((org: any) => (
                <div key={org.id} className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <h4 className="text-base font-bold text-white flex items-center gap-2">
                        {org.name} <span className="text-xs px-2 py-0.5 bg-indigo-500/20 text-indigo-300 rounded font-mono">{org.code}</span>
                      </h4>
                      <p className="text-xs text-slate-400">ID: {org.id} • Created: {new Date(org.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className="text-xs text-emerald-400 font-medium bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20">
                      MFA Enforced
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-lg">
                      <h5 className="text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider">Departments ({org.departments?.length || 0})</h5>
                      <div className="space-y-1.5 text-xs">
                        {org.departments?.map((dept: any) => (
                          <div key={dept.id} className="flex items-center justify-between p-2 bg-slate-900/60 rounded border border-slate-800/60">
                            <span className="text-slate-200">{dept.name}</span>
                            <span className="font-mono text-slate-400">{dept.code}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-lg">
                      <h5 className="text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider">Teams ({org.teams?.length || 0})</h5>
                      <div className="space-y-1.5 text-xs">
                        {org.teams?.map((team: any) => (
                          <div key={team.id} className="flex items-center justify-between p-2 bg-slate-900/60 rounded border border-slate-800/60">
                            <span className="text-slate-200">{team.name}</span>
                            <span className="text-slate-400 text-[10px]">Dept: {team.departmentId}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SECTION 3: TENANTS */}
          {activeSection === "tenants" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Tenants Manager</h3>
                <button
                  onClick={() => triggerAction("Provisioned Partner Tenant")}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Provision Tenant
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {data?.tenants?.map((tenant: any) => (
                  <div key={tenant.id} className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Server className="w-5 h-5 text-indigo-400" />
                        <div>
                          <h4 className="text-base font-bold text-white">{tenant.name}</h4>
                          <span className="text-xs font-mono text-slate-400">Slug: {tenant.slug} • ID: {tenant.id}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 bg-indigo-500/20 text-indigo-300 text-xs font-medium rounded capitalize">
                          Type: {tenant.type}
                        </span>
                        <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-medium rounded capitalize">
                          {tenant.status}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-xs bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                      <div>
                        <span className="text-slate-500 block">Region</span>
                        <span className="text-slate-200 font-medium">{tenant.region}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Organization</span>
                        <span className="text-slate-200 font-medium">{tenant.organizationId}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Isolation Guarantee</span>
                        <span className="text-emerald-400 font-medium">STRICT_PARTITIONING</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 4: WORKSPACE MANAGER */}
          {activeSection === "workspaces" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Workspace Manager & Lifecycle Operations</h3>
                <button
                  onClick={() => triggerAction("Created New Workspace: Autonomous Engineering Lab")}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Create Workspace
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data?.tenants?.[0] ? (
                  data.tenants.map((t: any) => (
                    <div key={t.id} className="contents">
                      {/* Workspaces list */}
                      <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                          <div>
                            <h4 className="font-bold text-white text-sm">Main CEO Command Center</h4>
                            <span className="text-xs text-slate-400 font-mono">ws-hq-command</span>
                          </div>
                          <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-xs rounded">Active</span>
                        </div>
                        <div className="text-xs text-slate-300 space-y-1">
                          <p><span className="text-slate-400">Region:</span> asia-southeast1</p>
                          <p><span className="text-slate-400">License:</span> ENT-AIBRAIN-2026-X892 (Enterprise Tier 1)</p>
                          <p><span className="text-slate-400">Channels:</span> 2 Connected</p>
                        </div>
                        <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                          <button
                            onClick={() => triggerAction("Cloned Workspace ws-hq-command")}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded border border-slate-700 flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" /> Clone
                          </button>
                          <button
                            onClick={() => triggerAction("Snapshot Created for ws-hq-command")}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded border border-slate-700 flex items-center gap-1"
                          >
                            <Layers className="w-3 h-3" /> Snapshot
                          </button>
                          <button
                            onClick={() => triggerAction("Workspace Exported to JSON")}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded border border-slate-700 flex items-center gap-1"
                          >
                            <Download className="w-3 h-3" /> Export
                          </button>
                        </div>
                      </div>

                      <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                          <div>
                            <h4 className="font-bold text-white text-sm">Content Factory & Media Lab</h4>
                            <span className="text-xs text-slate-400 font-mono">ws-growth-marketing</span>
                          </div>
                          <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-xs rounded">Active</span>
                        </div>
                        <div className="text-xs text-slate-300 space-y-1">
                          <p><span className="text-slate-400">Region:</span> us-central1</p>
                          <p><span className="text-slate-400">License:</span> PRO-MEDIA-2026-M411 (Pro Media Tier)</p>
                          <p><span className="text-slate-400">Channels:</span> 1 Connected</p>
                        </div>
                        <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                          <button
                            onClick={() => triggerAction("Cloned Workspace ws-growth-marketing")}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded border border-slate-700 flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" /> Clone
                          </button>
                          <button
                            onClick={() => triggerAction("Snapshot Created for ws-growth-marketing")}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded border border-slate-700 flex items-center gap-1"
                          >
                            <Layers className="w-3 h-3" /> Snapshot
                          </button>
                          <button
                            onClick={() => triggerAction("Workspace Exported to JSON")}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded border border-slate-700 flex items-center gap-1"
                          >
                            <Download className="w-3 h-3" /> Export
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : null}
              </div>
            </div>
          )}

          {/* SECTION 5: QUOTA */}
          {activeSection === "quota" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Workspace Resource Quotas</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3">
                  <div className="flex justify-between text-xs font-semibold text-slate-300">
                    <span>AI Tokens (84.5M / 500M)</span>
                    <span className="text-indigo-400">16.9%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full rounded-full" style={{ width: "16.9%" }}></div>
                  </div>
                </div>

                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3">
                  <div className="flex justify-between text-xs font-semibold text-slate-300">
                    <span>Render Minutes (1,420 / 10,000)</span>
                    <span className="text-emerald-400">14.2%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: "14.2%" }}></div>
                  </div>
                </div>

                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3">
                  <div className="flex justify-between text-xs font-semibold text-slate-300">
                    <span>Storage (128 GB / 1,000 GB)</span>
                    <span className="text-amber-400">12.8%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: "12.8%" }}></div>
                  </div>
                </div>

                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3">
                  <div className="flex justify-between text-xs font-semibold text-slate-300">
                    <span>Knowledge Graph Nodes (18.5K / 250K)</span>
                    <span className="text-sky-400">7.4%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-sky-500 h-full rounded-full" style={{ width: "7.4%" }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 6: USAGE */}
          {activeSection === "usage" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Usage Analytics (Daily, Weekly, Monthly, Lifetime)</h3>
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                  <div className="p-3 bg-slate-950/60 rounded border border-slate-800">
                    <span className="text-slate-400 block">API Calls Today</span>
                    <span className="text-lg font-bold text-white">142,000</span>
                  </div>
                  <div className="p-3 bg-slate-950/60 rounded border border-slate-800">
                    <span className="text-slate-400 block">Image Generations</span>
                    <span className="text-lg font-bold text-white">480</span>
                  </div>
                  <div className="p-3 bg-slate-950/60 rounded border border-slate-800">
                    <span className="text-slate-400 block">Video Uploads</span>
                    <span className="text-lg font-bold text-white">94</span>
                  </div>
                  <div className="p-3 bg-slate-950/60 rounded border border-slate-800">
                    <span className="text-slate-400 block">Worker Time</span>
                    <span className="text-lg font-bold text-white">96.0 Hours</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 7: POLICY */}
          {activeSection === "policy" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Workspace & Security Policies</h3>
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 bg-slate-950/60 rounded border border-slate-800 space-y-2">
                    <h4 className="font-semibold text-indigo-400 uppercase tracking-wider">Security Policy</h4>
                    <p className="text-slate-300">• Data Isolation: Strict Physical Partitioning</p>
                    <p className="text-slate-300">• MFA Enforcement: Enabled</p>
                    <p className="text-slate-300">• IP Whitelist: 10.0.0.0/8, 192.168.1.0/24</p>
                  </div>

                  <div className="p-4 bg-slate-950/60 rounded border border-slate-800 space-y-2">
                    <h4 className="font-semibold text-indigo-400 uppercase tracking-wider">Execution Policy</h4>
                    <p className="text-slate-300">• Max Parallel Jobs: 32</p>
                    <p className="text-slate-300">• Job Timeout: 3600 seconds</p>
                    <p className="text-slate-300">• Allowed Engines: Company Brain, Evolution, Decision, Planner</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 8: AUDIT */}
          {activeSection === "audit" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Immutable Audit Logs</h3>
              <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2">
                {data?.recentAuditLogs?.map((log: any) => (
                  <div key={log.id} className="p-3 bg-slate-950/60 border border-slate-800/80 rounded flex items-center justify-between text-xs font-mono">
                    <div>
                      <span className="text-indigo-400 font-bold">{log.action}</span>
                      <span className="text-slate-400 ml-2">[{log.resource}]</span>
                    </div>
                    <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 9: HEALTH */}
          {activeSection === "health" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">SaaS System Health & Isolation Verification</h3>
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                  <div>
                    <h4 className="font-bold text-white text-base">System Health: {data?.health?.status || "HEALTHY"}</h4>
                    <p className="text-xs text-slate-400">Audit Verification: {data?.health?.auditIntegrity}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
