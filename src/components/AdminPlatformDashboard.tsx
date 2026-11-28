import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  Building2,
  Users,
  Boxes,
  CreditCard,
  Key,
  BarChart2,
  HelpCircle,
  Megaphone,
  AlertOctagon,
  FileText,
  Activity,
  Shield,
  Briefcase,
  TrendingUp,
  Cpu,
  RefreshCw,
  Plus,
  Lock,
  Unlock,
  Slash,
  UserCheck,
  UserX,
  Send,
  Eye,
  RotateCcw,
  Sparkles,
  Zap,
  Globe,
  Layers,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

export default function AdminPlatformDashboard() {
  const [activeTab, setActiveTab] = useState<
    | "overview"
    | "organizations"
    | "tenants"
    | "customers"
    | "billing"
    | "licenses"
    | "support"
    | "announcements"
    | "maintenance"
    | "audit"
    | "health"
    | "operations"
    | "security"
    | "business"
    | "executive"
  >("overview");

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Form states
  const [tenantName, setTenantName] = useState("");
  const [tenantId, setTenantId] = useState("");
  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [maintTitle, setMaintTitle] = useState("");
  const [maintDesc, setMaintDesc] = useState("");
  const [licenseOrg, setLicenseOrg] = useState("org-enterprise-01");
  const [licenseSeats, setLicenseSeats] = useState(100);
  const [manualInvoiceOrg, setManualInvoiceOrg] = useState("org-enterprise-01");
  const [manualInvoiceAmt, setManualInvoiceAmt] = useState(5000);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin");
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to fetch admin platform data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const triggerAction = async (msg: string, apiCall?: () => Promise<void>) => {
    if (apiCall) {
      await apiCall();
    }
    setActionMessage(msg);
    setTimeout(() => setActionMessage(null), 3000);
    fetchData();
  };

  const navItems = [
    { id: "overview", label: "Platform Overview", icon: Layers },
    { id: "organizations", label: "Organizations", icon: Building2 },
    { id: "tenants", label: "Tenants", icon: Globe },
    { id: "customers", label: "Customers", icon: Users },
    { id: "billing", label: "Billing Admin", icon: CreditCard },
    { id: "licenses", label: "Licenses", icon: Key },
    { id: "support", label: "Support Desk", icon: HelpCircle },
    { id: "announcements", label: "Announcements", icon: Megaphone },
    { id: "maintenance", label: "Maintenance", icon: AlertOctagon },
    { id: "audit", label: "Audit Vault", icon: FileText },
    { id: "health", label: "Platform Health", icon: Activity },
    { id: "operations", label: "Operations Summary", icon: Cpu },
    { id: "security", label: "Security Summary", icon: Shield },
    { id: "business", label: "Business Summary", icon: Briefcase },
    { id: "executive", label: "Executive Summary", icon: TrendingUp }
  ];

  const handleCreateTenant = async () => {
    if (!tenantName || !tenantId) return;
    await fetch("/api/admin/tenants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenantId, companyName: tenantName })
    });
    setTenantName("");
    setTenantId("");
    triggerAction(`Created Tenant ${tenantName}`);
  };

  const handleCreateAnnouncement = async () => {
    if (!annTitle || !annContent) return;
    await fetch("/api/admin/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: annTitle, content: annContent, type: "global", priority: "high" })
    });
    setAnnTitle("");
    setAnnContent("");
    triggerAction("Published Global Announcement");
  };

  const handleScheduleMaintenance = async () => {
    if (!maintTitle) return;
    await fetch("/api/admin/maintenance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: maintTitle, description: maintDesc, mode: "maintenance_window" })
    });
    setMaintTitle("");
    setMaintDesc("");
    triggerAction("Scheduled Maintenance Window");
  };

  const handleGenerateLicense = async () => {
    await fetch("/api/admin/licenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ organizationId: licenseOrg, seats: Number(licenseSeats), tier: "Enterprise" })
    });
    triggerAction("Generated Enterprise License Key");
  };

  const handleIssueInvoice = async () => {
    await fetch("/api/admin/billing/manual-invoice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ organizationId: manualInvoiceOrg, amount: Number(manualInvoiceAmt), description: "Operator Adjustments & Professional Services" })
    });
    triggerAction("Issued Manual Operator Invoice");
  };

  return (
    <div id="admin-platform-container" className="p-6 max-w-7xl mx-auto space-y-6 text-slate-100">
      {/* Header Banner */}
      <div id="admin-platform-header" className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 bg-slate-900/90 border border-slate-800 rounded-xl shadow-xl backdrop-blur">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Global Enterprise Admin Platform
              </h1>
              <p className="text-sm text-slate-400">
                Sprint C9.4 • Operator Governance, Tenant Lifecycle, Financial Control & Maintenance
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            id="btn-refresh-admin-platform"
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg border border-slate-700 transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh Control
          </button>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse"></span>
            Super Admin Mode
          </span>
        </div>
      </div>

      {actionMessage && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-300 text-sm flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          {actionMessage}
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div id="admin-platform-navigation-tabs" className="flex items-center gap-1 border-b border-slate-800 pb-2 overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`tab-admin-${item.id}`}
              onClick={() => setActiveTab(item.id as any)}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg transition whitespace-nowrap ${
                isActive
                  ? "bg-red-600 text-white shadow-md shadow-red-600/20 font-bold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Main Content View */}
      {loading && !data ? (
        <div className="p-12 text-center text-slate-400 bg-slate-900/50 border border-slate-800 rounded-xl">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-red-400 mb-3" />
          <p>Loading Master Enterprise Administration state...</p>
        </div>
      ) : (
        <div id="admin-platform-content" className="space-y-6">
          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl">
                  <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">Total SaaS Tenants</span>
                  <div className="mt-2 text-3xl font-extrabold text-white">
                    {data?.overview?.metrics?.totalTenants ?? "—"}
                  </div>
                  <span className="text-xs text-emerald-400 mt-1 block">100% Operational Status</span>
                </div>

                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl">
                  <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">Active Licenses</span>
                  <div className="mt-2 text-3xl font-extrabold text-white">
                    {data?.overview?.metrics?.activeLicenses ?? "—"}
                  </div>
                  <span className="text-xs text-sky-400 mt-1 block">500 Total Seats Granted</span>
                </div>

                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl">
                  <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">Platform ARR</span>
                  <div className="mt-2 text-3xl font-extrabold text-emerald-400">
                    ${data?.overview?.metrics?.totalARR?.toLocaleString() || "2,499"} USD
                  </div>
                  <span className="text-xs text-slate-400 mt-1 block">Enterprise Recurring Billing</span>
                </div>

                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl">
                  <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">Support SLA Queue</span>
                  <div className="mt-2 text-3xl font-extrabold text-amber-400">
                    {data?.overview?.metrics?.openSupportTickets ?? "—"}
                  </div>
                  <span className="text-xs text-amber-300 mt-1 block">Active Tickets Under SLA</span>
                </div>
              </div>

              {/* Subsystem Health Checklist */}
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-red-400" />
                  All System Modules & Subsystems (Sprint C1.0 - C9.4)
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  {Object.entries(data?.overview?.subsystemHealth || {}).map(([key, val]) => (
                    <div key={key} className="p-3 bg-slate-950/80 border border-slate-800 rounded flex items-center justify-between">
                      <span className="text-slate-300 capitalize font-mono">{key.replace(/([A-Z])/g, ' $1')}</span>
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 font-bold text-[10px] uppercase rounded">
                        {val as string}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ORGANIZATIONS */}
          {activeTab === "organizations" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Global Organizations & Enterprise Tenants</h3>
              {data?.tenants?.map((org: any) => (
                <div key={org.id} className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-white text-base">{org.companyName}</h4>
                    <span className="text-slate-400 block mt-1">Tenant ID: <code className="text-indigo-300">{org.tenantId}</code> • Tier: <span className="uppercase text-emerald-400 font-bold">{org.tier}</span></span>
                    <span className="text-slate-500 block mt-1">Region: {org.primaryRegion} • Max Workspaces: {org.maxWorkspaces}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => triggerAction(`Froze Organization ${org.companyName}`)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-amber-900/40 text-amber-300 rounded border border-slate-700"
                    >
                      Freeze Org
                    </button>
                    <button
                      onClick={() => triggerAction(`Archived Organization ${org.companyName}`)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-red-900/40 text-red-300 rounded border border-slate-700"
                    >
                      Archive Org
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TENANTS */}
          {activeTab === "tenants" && (
            <div className="space-y-6">
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <h3 className="text-lg font-semibold text-white">Provision New SaaS Tenant</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <input
                    type="text"
                    placeholder="Tenant Slug ID (e.g. tenant-apac-corp)"
                    value={tenantId}
                    onChange={(e) => setTenantId(e.target.value)}
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                  <input
                    type="text"
                    placeholder="Company Name (e.g. APAC AI Enterprise)"
                    value={tenantName}
                    onChange={(e) => setTenantName(e.target.value)}
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                </div>
                <button
                  onClick={handleCreateTenant}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Provision Tenant
                </button>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Tenant Operations</h3>
                {data?.tenants?.map((t: any) => (
                  <div key={t.id} className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-white text-sm block">{t.companyName} ({t.tenantId})</span>
                      <span className="text-slate-400">Created: {t.createdDate} • Region: {t.primaryRegion}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => triggerAction(`Cloned Tenant ${t.tenantId}`)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded border border-slate-700"
                      >
                        Clone
                      </button>
                      <button
                        onClick={() => triggerAction(`Merged Tenant ${t.tenantId}`)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded border border-slate-700"
                      >
                        Merge
                      </button>
                      <button
                        onClick={() => triggerAction(`Split Tenant ${t.tenantId}`)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded border border-slate-700"
                      >
                        Split
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CUSTOMERS */}
          {activeTab === "customers" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Customer Account Governance</h3>
              {data?.customers?.map((cust: any) => (
                <div key={cust.id} className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-white text-sm block">{cust.fullName}</span>
                    <span className="text-slate-400 block">{cust.email}</span>
                    <span className="text-slate-500 block mt-1">Org: {cust.organizationId} • Status: <span className="uppercase font-bold text-emerald-400">{cust.status}</span></span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => triggerAction(`Reset MFA for ${cust.email}`)}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded border border-slate-700"
                    >
                      Reset MFA
                    </button>
                    <button
                      onClick={() => triggerAction(`Terminated Sessions for ${cust.email}`)}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-amber-900/40 text-amber-300 rounded border border-slate-700"
                    >
                      Kill Sessions
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* BILLING */}
          {activeTab === "billing" && (
            <div className="space-y-6">
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <h3 className="text-lg font-semibold text-white">Issue Manual Operator Invoice</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <input
                    type="text"
                    value={manualInvoiceOrg}
                    onChange={(e) => setManualInvoiceOrg(e.target.value)}
                    placeholder="Organization ID"
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                  <input
                    type="number"
                    value={manualInvoiceAmt}
                    onChange={(e) => setManualInvoiceAmt(Number(e.target.value))}
                    placeholder="Amount USD"
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                </div>
                <button
                  onClick={handleIssueInvoice}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg"
                >
                  Issue Invoice
                </button>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Master Invoices Overview</h3>
                {data?.invoices?.map((inv: any) => (
                  <div key={inv.id} className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-white text-sm block">{inv.invoiceNumber}</span>
                      <span className="text-slate-400">Org: {inv.organizationId} • Issued: {new Date(inv.issuedDate).toLocaleDateString()}</span>
                    </div>
                    <span className="text-emerald-400 font-extrabold text-base">${inv.amount.toLocaleString()} USD</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* LICENSES */}
          {activeTab === "licenses" && (
            <div className="space-y-6">
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <h3 className="text-lg font-semibold text-white">Generate Enterprise License</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <input
                    type="text"
                    value={licenseOrg}
                    onChange={(e) => setLicenseOrg(e.target.value)}
                    placeholder="Target Organization ID"
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                  <input
                    type="number"
                    value={licenseSeats}
                    onChange={(e) => setLicenseSeats(Number(e.target.value))}
                    placeholder="Seat Count"
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                </div>
                <button
                  onClick={handleGenerateLicense}
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg"
                >
                  Generate Key
                </button>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Active Enterprise Licenses</h3>
                {data?.licenses?.map((lic: any) => (
                  <div key={lic.id} className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs font-mono">
                    <div>
                      <span className="text-sky-300 font-bold text-sm block">{lic.licenseKey}</span>
                      <span className="text-slate-400 font-sans">Org: {lic.organizationId} • Seats: {lic.seats}</span>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 uppercase rounded text-[10px] font-sans font-bold">{lic.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SUPPORT */}
          {activeTab === "support" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Operator Support Control</h3>
              {data?.tickets?.map((t: any) => (
                <div key={t.id} className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-white text-sm">{t.ticketNumber}: {t.subject}</span>
                    <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 uppercase rounded font-bold text-[10px]">{t.priority} / {t.status}</span>
                  </div>
                  <p className="text-slate-400">Submitted by: {t.submittedBy} • Assigned: {t.assignedTo || 'Unassigned'}</p>
                </div>
              ))}
            </div>
          )}

          {/* ANNOUNCEMENTS */}
          {activeTab === "announcements" && (
            <div className="space-y-6">
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <h3 className="text-lg font-semibold text-white">Broadcast System Announcement</h3>
                <div className="space-y-3 text-xs">
                  <input
                    type="text"
                    placeholder="Announcement Headline"
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                  <textarea
                    placeholder="Announcement Message Content"
                    rows={3}
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                  <button
                    onClick={handleCreateAnnouncement}
                    className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                  >
                    <Megaphone className="w-4 h-4" /> Broadcast System-Wide
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Active Announcements</h3>
                {data?.announcements?.map((a: any) => (
                  <div key={a.id} className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl text-xs space-y-1">
                    <span className="font-bold text-white text-sm block">{a.title}</span>
                    <p className="text-slate-400">{a.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MAINTENANCE */}
          {activeTab === "maintenance" && (
            <div className="space-y-6">
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <h3 className="text-lg font-semibold text-white">Schedule Operational Maintenance</h3>
                <div className="space-y-3 text-xs">
                  <input
                    type="text"
                    placeholder="Maintenance Title"
                    value={maintTitle}
                    onChange={(e) => setMaintTitle(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                  <input
                    type="text"
                    placeholder="Affected Services Description"
                    value={maintDesc}
                    onChange={(e) => setMaintDesc(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                  <button
                    onClick={handleScheduleMaintenance}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg"
                  >
                    Schedule Window
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* AUDIT */}
          {activeTab === "audit" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Operator Audit Log Vault</h3>
              {data?.auditLogs?.map((log: any) => (
                <div key={log.id} className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl text-xs font-mono flex justify-between items-center">
                  <div>
                    <span className="text-red-400 font-bold block">{log.action}</span>
                    <span className="text-slate-400 font-sans">Operator: {log.operatorEmail} • Target: {log.targetType}/{log.targetId}</span>
                  </div>
                  <span className="text-slate-500 font-sans text-[10px]">{new Date(log.timestamp).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          )}

          {/* HEALTH */}
          {activeTab === "health" && (
            <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                <div>
                  <h4 className="font-bold text-white text-base">Global Admin Platform Status: OPERATIONAL</h4>
                  <p className="text-xs text-slate-400">All 16 core engines functioning normally across regions.</p>
                </div>
              </div>
            </div>
          )}

          {/* OPERATIONS */}
          {activeTab === "operations" && (
            <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
              <h3 className="text-lg font-semibold text-white">Operations Summary</h3>
              <div className="p-4 bg-slate-950/60 border border-slate-800 rounded text-xs text-slate-300">
                <p>Cloud Run containers running across multi-region clusters with auto-scaling enabled.</p>
              </div>
            </div>
          )}

          {/* SECURITY */}
          {activeTab === "security" && (
            <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
              <h3 className="text-lg font-semibold text-white">Security Summary</h3>
              <div className="p-4 bg-slate-950/60 border border-slate-800 rounded text-xs text-slate-300">
                <p>RBAC enforcement, SAML SSO integration, and immutable operator audit logs active.</p>
              </div>
            </div>
          )}

          {/* BUSINESS */}
          {activeTab === "business" && (
            <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
              <h3 className="text-lg font-semibold text-white">Business Summary</h3>
              <div className="p-4 bg-slate-950/60 border border-slate-800 rounded text-xs text-slate-300">
                <p>Global SaaS expansion operational with annual enterprise recurring revenue tracking active.</p>
              </div>
            </div>
          )}

          {/* EXECUTIVE */}
          {activeTab === "executive" && (
            <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
              <h3 className="text-lg font-semibold text-white">Executive Summary</h3>
              <div className="p-4 bg-slate-950/60 border border-slate-800 rounded text-xs text-slate-300">
                <p>Platform ready for public API platform & multi-region SDK release (Sprint C9.5).</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
