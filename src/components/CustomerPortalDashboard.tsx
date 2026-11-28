import React, { useState, useEffect } from "react";
import {
  User,
  Building2,
  Boxes,
  Tv,
  Users,
  Mail,
  Bell,
  CreditCard,
  Key,
  BarChart2,
  Activity,
  HelpCircle,
  Settings,
  ShieldCheck,
  RefreshCw,
  Plus,
  Check,
  X,
  Zap,
  Globe,
  Sliders,
  Sparkles,
  Layers,
  Send,
  Lock,
  Download,
  Trash2,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

export default function CustomerPortalDashboard() {
  const [activeTab, setActiveTab] = useState<
    | "overview"
    | "organization"
    | "workspace"
    | "channels"
    | "members"
    | "invitations"
    | "notifications"
    | "subscription"
    | "license"
    | "quota"
    | "usage"
    | "support"
    | "settings"
    | "health"
  >("overview");

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Forms
  const [newWsName, setNewWsName] = useState("");
  const [newWsDesc, setNewWsDesc] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("member");
  const [channelName, setChannelName] = useState("");
  const [channelPlatform, setChannelPlatform] = useState("youtube");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [apiTokenName, setApiTokenName] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/customer");
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to fetch customer portal data", err);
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

  const tabs = [
    { id: "overview", label: "Overview", icon: Layers },
    { id: "organization", label: "Organization", icon: Building2 },
    { id: "workspace", label: "Workspaces", icon: Boxes },
    { id: "channels", label: "Channels", icon: Tv },
    { id: "members", label: "Members", icon: Users },
    { id: "invitations", label: "Invitations", icon: Mail },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "subscription", label: "Subscription", icon: CreditCard },
    { id: "license", label: "Licenses", icon: Key },
    { id: "quota", label: "Quota Sync", icon: BarChart2 },
    { id: "usage", label: "Usage Meter", icon: Activity },
    { id: "support", label: "Support", icon: HelpCircle },
    { id: "settings", label: "Settings", icon: Settings },
    { id: "health", label: "Health", icon: ShieldCheck }
  ];

  const handleCreateWorkspace = async () => {
    if (!newWsName) return;
    await fetch("/api/customer/workspaces", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newWsName, description: newWsDesc })
    });
    setNewWsName("");
    setNewWsDesc("");
    triggerAction("Created New Workspace");
  };

  const handleInviteMember = async () => {
    if (!inviteEmail) return;
    await fetch("/api/customer/invitations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: inviteEmail, role: inviteRole })
    });
    setInviteEmail("");
    triggerAction(`Sent Invitation to ${inviteEmail}`);
  };

  const handleConnectChannel = async () => {
    if (!channelName) return;
    await fetch("/api/customer/channels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceId: "ws-hq-command", name: channelName, platform: channelPlatform })
    });
    setChannelName("");
    triggerAction(`Connected Channel ${channelName}`);
  };

  const handleCreateTicket = async () => {
    if (!ticketSubject || !ticketMessage) return;
    await fetch("/api/customer/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submittedBy: data?.profile?.email || "user@enterprise-ai.corp", subject: ticketSubject, message: ticketMessage })
    });
    setTicketSubject("");
    setTicketMessage("");
    triggerAction("Submitted Support Ticket");
  };

  const handleCreateToken = async () => {
    if (!apiTokenName) return;
    await fetch("/api/customer/profile/tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: apiTokenName, scopes: ["all_read", "workflow_execute"] })
    });
    setApiTokenName("");
    triggerAction("Generated New API Token");
  };

  return (
    <div id="customer-portal-container" className="p-6 max-w-7xl mx-auto space-y-6 text-slate-100">
      {/* Top Banner Header */}
      <div id="customer-portal-header" className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 bg-slate-900/90 border border-slate-800 rounded-xl shadow-xl backdrop-blur">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-lg text-indigo-400">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                {data?.organization?.companyName || "Enterprise Customer Self-Service Portal"}
              </h1>
              <p className="text-sm text-slate-400">
                Sprint C9.3 • Workspaces, Members, Channels, Subscriptions, Licenses & Governance
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            id="btn-refresh-customer-portal"
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg border border-slate-700 transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh Portal
          </button>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Self-Service Active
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
      <div id="customer-portal-navigation-tabs" className="flex items-center gap-1 border-b border-slate-800 pb-2 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-customer-${tab.id}`}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg transition whitespace-nowrap ${
                isActive
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Content Area */}
      {loading && !data ? (
        <div className="p-12 text-center text-slate-400 bg-slate-900/50 border border-slate-800 rounded-xl">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-indigo-400 mb-3" />
          <p>Loading Enterprise Customer Portal state...</p>
        </div>
      ) : (
        <div id="customer-portal-content" className="space-y-6">
          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    Workspaces
                    <Boxes className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div className="mt-2 text-3xl font-extrabold text-white">
                    {data?.workspaces?.length ?? "—"}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">Self-Managed Cockpits</p>
                </div>

                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    Connected Channels
                    <Tv className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="mt-2 text-3xl font-extrabold text-white">
                    {data?.channels?.length ?? "—"}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">YouTube, TikTok & Social</p>
                </div>

                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    Organization Members
                    <Users className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="mt-2 text-3xl font-extrabold text-white">
                    {data?.members?.length ?? "—"}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">RBAC Governance Active</p>
                </div>

                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    Open Support Tickets
                    <HelpCircle className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="mt-2 text-3xl font-extrabold text-white">
                    {data?.supportTickets?.filter((t: any) => t.status === "open").length || 0}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">SLA Response Guaranteed</p>
                </div>
              </div>

              {/* Quick Actions Bar */}
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-indigo-400" />
                  Self-Service Governance Cockpit
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <button
                    onClick={() => setActiveTab("workspace")}
                    className="p-4 bg-slate-950/80 hover:bg-slate-800/80 border border-slate-800 rounded-lg text-left transition"
                  >
                    <Boxes className="w-5 h-5 text-indigo-400 mb-2" />
                    <span className="font-bold text-white text-sm block">Provision Workspace</span>
                    <span className="text-xs text-slate-400">Create new team environments with custom quota</span>
                  </button>

                  <button
                    onClick={() => setActiveTab("invitations")}
                    className="p-4 bg-slate-950/80 hover:bg-slate-800/80 border border-slate-800 rounded-lg text-left transition"
                  >
                    <Mail className="w-5 h-5 text-emerald-400 mb-2" />
                    <span className="font-bold text-white text-sm block">Invite Team Members</span>
                    <span className="text-xs text-slate-400">Send secure invitations with role assignments</span>
                  </button>

                  <button
                    onClick={() => setActiveTab("channels")}
                    className="p-4 bg-slate-950/80 hover:bg-slate-800/80 border border-slate-800 rounded-lg text-left transition"
                  >
                    <Tv className="w-5 h-5 text-sky-400 mb-2" />
                    <span className="font-bold text-white text-sm block">Connect Publishing Channels</span>
                    <span className="text-xs text-slate-400">Link social media and video accounts</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ORGANIZATION PROFILE */}
          {activeTab === "organization" && (
            <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-indigo-400" />
                  Organization Profile & Corporate Identity
                </h3>
                <button
                  onClick={() => triggerAction("Saved Organization Profile")}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg"
                >
                  Save Profile
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Company Name</label>
                  <input
                    type="text"
                    defaultValue={data?.organization?.companyName || "Global AI Enterprise Corp"}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Brand Name</label>
                  <input
                    type="text"
                    defaultValue={data?.organization?.brandName || "Autonomous CEO"}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Timezone</label>
                  <input
                    type="text"
                    defaultValue={data?.organization?.timezone || "UTC"}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Primary Cloud Region</label>
                  <input
                    type="text"
                    defaultValue={data?.organization?.region || "asia-southeast1"}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* WORKSPACE MANAGEMENT */}
          {activeTab === "workspace" && (
            <div className="space-y-6">
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <h3 className="text-lg font-semibold text-white">Provision New Workspace</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <input
                    type="text"
                    placeholder="Workspace Name (e.g., Regional Marketing Hub)"
                    value={newWsName}
                    onChange={(e) => setNewWsName(e.target.value)}
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                  <input
                    type="text"
                    placeholder="Workspace Description"
                    value={newWsDesc}
                    onChange={(e) => setNewWsDesc(e.target.value)}
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                </div>
                <button
                  onClick={handleCreateWorkspace}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Provision Workspace
                </button>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Active Workspaces</h3>
                {data?.workspaces?.map((ws: any) => (
                  <div key={ws.id} className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <h4 className="text-base font-bold text-white flex items-center gap-2">
                        {ws.name}
                        <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] uppercase rounded">{ws.status}</span>
                      </h4>
                      <p className="text-slate-400 mt-1">{ws.description}</p>
                      <span className="text-slate-500 block mt-2 font-mono">ID: {ws.workspaceId} • Region: {ws.region}</span>
                    </div>
                    <button
                      onClick={() => triggerAction(`Archived Workspace ${ws.name}`)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-red-900/40 text-slate-300 hover:text-red-400 rounded border border-slate-700"
                    >
                      Archive Workspace
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CHANNELS MANAGEMENT */}
          {activeTab === "channels" && (
            <div className="space-y-6">
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <h3 className="text-lg font-semibold text-white">Connect Multi-Channel Account</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <input
                    type="text"
                    placeholder="Channel Handle / Name"
                    value={channelName}
                    onChange={(e) => setChannelName(e.target.value)}
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                  <select
                    value={channelPlatform}
                    onChange={(e) => setChannelPlatform(e.target.value)}
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  >
                    <option value="youtube">YouTube</option>
                    <option value="tiktok">TikTok</option>
                    <option value="instagram">Instagram</option>
                    <option value="x">X / Twitter</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="facebook">Facebook</option>
                  </select>
                </div>
                <button
                  onClick={handleConnectChannel}
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Connect Channel
                </button>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Connected Publishing Channels</h3>
                {data?.channels?.map((ch: any) => (
                  <div key={ch.id} className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-white text-sm block">{ch.name}</span>
                      <span className="text-slate-400 capitalize">Platform: {ch.platform} • Sync: {new Date(ch.lastSyncAt).toLocaleTimeString()}</span>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 font-semibold uppercase rounded text-[10px]">{ch.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MEMBER MANAGEMENT */}
          {activeTab === "members" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Organization Members & RBAC</h3>
              {data?.members?.map((mem: any) => (
                <div key={mem.id} className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-white text-sm block">{mem.fullName}</span>
                    <span className="text-slate-400 block">{mem.email}</span>
                    <span className="text-slate-500 block mt-1 font-mono">Role: {mem.role.toUpperCase()}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => triggerAction(`Updated Role for ${mem.fullName}`)}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded border border-slate-700"
                    >
                      Assign Role
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* INVITATIONS */}
          {activeTab === "invitations" && (
            <div className="space-y-6">
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <h3 className="text-lg font-semibold text-white">Send Organization Invitation</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <input
                    type="email"
                    placeholder="Recipient Email (e.g. user@enterprise.com)"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  >
                    <option value="admin">Admin</option>
                    <option value="member">Member</option>
                    <option value="viewer">Viewer</option>
                  </select>
                </div>
                <button
                  onClick={handleInviteMember}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  <Mail className="w-4 h-4" /> Send Invitation
                </button>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Pending & Sent Invitations</h3>
                {data?.invitations?.length === 0 ? (
                  <p className="text-xs text-slate-500">No pending invitations.</p>
                ) : (
                  data?.invitations?.map((inv: any) => (
                    <div key={inv.id} className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-white text-sm block">{inv.email}</span>
                        <span className="text-slate-400">Role: {inv.role} • Expires: {new Date(inv.expiresAt).toLocaleDateString()}</span>
                      </div>
                      <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 font-semibold uppercase rounded text-[10px]">{inv.status}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Notification Center</h3>
              {data?.notifications?.map((notif: any) => (
                <div key={notif.id} className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-white block">{notif.title}</span>
                    <p className="text-slate-400 mt-1">{notif.message}</p>
                  </div>
                  <span className="text-slate-500 text-[10px]">{new Date(notif.createdAt).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          )}

          {/* SUBSCRIPTION OVERVIEW */}
          {activeTab === "subscription" && (
            <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-400" />
                Integrated Subscription Overview
              </h3>
              <div className="p-4 bg-slate-950/60 rounded border border-slate-800 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Current Plan Tier:</span>
                  <span className="font-bold text-emerald-400">ENTERPRISE TIER</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Billing Cycle:</span>
                  <span className="text-white">Annual ($2,499.00 USD / Year)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Status:</span>
                  <span className="text-emerald-400 font-bold uppercase">Active</span>
                </div>
              </div>
            </div>
          )}

          {/* LICENSE OVERVIEW */}
          {activeTab === "license" && (
            <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Key className="w-5 h-5 text-sky-400" />
                Integrated Enterprise License
              </h3>
              <div className="p-4 bg-slate-950/60 rounded border border-slate-800 text-xs font-mono space-y-2">
                <span className="text-sky-300 font-bold text-sm block">ENT-PRO-2026-X892-AIBRAIN</span>
                <span className="text-slate-400 block">500 Seats Entitlement • All Enterprise Engines Active</span>
              </div>
            </div>
          )}

          {/* QUOTA OVERVIEW */}
          {activeTab === "quota" && (
            <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-amber-400" />
                Synchronized Workspace Quotas
              </h3>
              <div className="p-4 bg-slate-950/60 rounded border border-slate-800 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">AI Tokens Allocated:</span>
                  <span className="font-bold text-emerald-400">2,000,000,000 Tokens</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Storage Allocated:</span>
                  <span className="font-bold text-amber-400">5,000 GB</span>
                </div>
              </div>
            </div>
          )}

          {/* USAGE OVERVIEW */}
          {activeTab === "usage" && (
            <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-indigo-400" />
                Real-time Usage Overview
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                <div className="p-3 bg-slate-950/60 rounded border border-slate-800">
                  <span className="text-slate-400 block">AI Tokens Consumed</span>
                  <span className="text-lg font-bold text-white">84,500,000</span>
                </div>
                <div className="p-3 bg-slate-950/60 rounded border border-slate-800">
                  <span className="text-slate-400 block">Storage Used</span>
                  <span className="text-lg font-bold text-white">128 GB</span>
                </div>
                <div className="p-3 bg-slate-950/60 rounded border border-slate-800">
                  <span className="text-slate-400 block">API Calls Today</span>
                  <span className="text-lg font-bold text-white">142,000</span>
                </div>
              </div>
            </div>
          )}

          {/* SUPPORT */}
          {activeTab === "support" && (
            <div className="space-y-6">
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <h3 className="text-lg font-semibold text-white">Submit Technical Support Ticket</h3>
                <div className="space-y-3 text-xs">
                  <input
                    type="text"
                    placeholder="Ticket Subject"
                    value={ticketSubject}
                    onChange={(e) => setTicketSubject(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                  <textarea
                    placeholder="Detailed Description / Question"
                    rows={3}
                    value={ticketMessage}
                    onChange={(e) => setTicketMessage(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                  <button
                    onClick={handleCreateTicket}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                  >
                    <Send className="w-4 h-4" /> Submit Ticket
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Support Tickets</h3>
                {data?.supportTickets?.map((t: any) => (
                  <div key={t.id} className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-white text-sm">{t.ticketNumber}: {t.subject}</span>
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 font-semibold uppercase rounded text-[10px]">{t.status}</span>
                    </div>
                    <p className="text-slate-400">{t.messages[0]?.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {activeTab === "settings" && (
            <div className="space-y-6">
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <h3 className="text-lg font-semibold text-white">API Token Management</h3>
                <div className="flex gap-3 text-xs">
                  <input
                    type="text"
                    placeholder="Token Name (e.g., CI/CD Deployment Key)"
                    value={apiTokenName}
                    onChange={(e) => setApiTokenName(e.target.value)}
                    className="flex-1 p-2.5 bg-slate-950 border border-slate-800 rounded text-white"
                  />
                  <button
                    onClick={handleCreateToken}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg"
                  >
                    Generate Token
                  </button>
                </div>

                <div className="space-y-2 pt-3">
                  {data?.profile?.apiTokens?.map((tok: any) => (
                    <div key={tok.id} className="p-3 bg-slate-950/60 border border-slate-800 rounded text-xs flex justify-between items-center font-mono">
                      <div>
                        <span className="text-white font-bold block">{tok.name}</span>
                        <span className="text-slate-400">{tok.tokenKey}</span>
                      </div>
                      <span className="text-slate-500">Expires: {new Date(tok.expiresAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* HEALTH */}
          {activeTab === "health" && (
            <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                <div>
                  <h4 className="font-bold text-white text-base">Customer Portal Status: OPERATIONAL</h4>
                  <p className="text-xs text-slate-400">All self-service governance modules functioning normally.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
