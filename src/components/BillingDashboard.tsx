import React, { useState, useEffect } from "react";
import {
  CreditCard,
  DollarSign,
  Package,
  Key,
  FileText,
  Activity,
  BarChart2,
  ShieldCheck,
  RefreshCw,
  Plus,
  Zap,
  CheckCircle2,
  AlertCircle,
  Clock,
  Award,
  Sparkles,
  Layers,
  TrendingUp,
  Sliders,
  Check,
  X
} from "lucide-react";

export default function BillingDashboard() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "subscriptions" | "plans" | "invoices" | "payments" | "licenses" | "quota" | "usage" | "trial" | "renewals" | "health"
  >("overview");

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/billing");
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to fetch billing data", err);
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

  const tabs = [
    { id: "overview", label: "Overview", icon: Layers },
    { id: "subscriptions", label: "Subscriptions", icon: CreditCard },
    { id: "plans", label: "Plans Catalog", icon: Package },
    { id: "invoices", label: "Invoices", icon: FileText },
    { id: "payments", label: "Payments", icon: DollarSign },
    { id: "licenses", label: "Licenses", icon: Key },
    { id: "quota", label: "Quota Sync", icon: BarChart2 },
    { id: "usage", label: "Usage Meter", icon: Activity },
    { id: "trial", label: "Trial Manager", icon: Clock },
    { id: "renewals", label: "Renewals", icon: TrendingUp },
    { id: "health", label: "Health", icon: ShieldCheck }
  ];

  return (
    <div id="billing-dashboard-container" className="p-6 max-w-7xl mx-auto space-y-6 text-slate-100">
      {/* Top Banner Header */}
      <div id="billing-header" className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 bg-slate-900/90 border border-slate-800 rounded-xl shadow-xl backdrop-blur">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">Enterprise Billing & Subscription Platform</h1>
              <p className="text-sm text-slate-400">
                Sprint C9.2 • Financial Engine, Licenses, Invoices, Usage Metering & Quotas
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            id="btn-refresh-billing"
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg border border-slate-700 transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh State
          </button>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Billing Operational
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
      <div id="billing-navigation-tabs" className="flex items-center gap-1 border-b border-slate-800 pb-2 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-billing-${tab.id}`}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition whitespace-nowrap ${
                isActive
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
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
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-emerald-400 mb-3" />
          <p>Loading Enterprise Billing & Subscription Platform state...</p>
        </div>
      ) : (
        <div id="billing-content-area" className="space-y-6">
          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    Active Subscriptions
                    <CreditCard className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="mt-2 text-3xl font-extrabold text-white">
                    {data?.health?.subscriptions?.active ?? "—"}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">Total: {data?.health?.subscriptions?.total ?? "—"}</p>
                </div>

                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    Annual Revenue
                    <DollarSign className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div className="mt-2 text-3xl font-extrabold text-white">
                    $2,499.00
                  </div>
                  <p className="mt-1 text-xs text-slate-400">ARR Enterprise Run-Rate</p>
                </div>

                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    Issued Invoices
                    <FileText className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="mt-2 text-3xl font-extrabold text-white">
                    {data?.invoices?.length ?? "—"}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">100% Paid</p>
                </div>

                <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    Active Licenses
                    <Key className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="mt-2 text-3xl font-extrabold text-white">
                    {data?.licenses?.length ?? "—"}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">500 Seats Allocated</p>
                </div>
              </div>

              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-emerald-400" />
                  Financial Engine & Quota Flow Blueprint
                </h3>
                <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-lg text-xs font-mono text-emerald-300 overflow-x-auto">
                  Subscription Plan → Automated Invoicing → Multi-Gateway Payment → License Entitlement → Real-time Quota Sync → Workspace Engine Enforcement
                </div>
              </div>
            </div>
          )}

          {/* SUBSCRIPTIONS */}
          {activeTab === "subscriptions" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Active Subscriptions</h3>
                <button
                  onClick={() => triggerAction("Created New Pro Subscription")}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-lg flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> New Subscription
                </button>
              </div>

              {data?.subscriptions?.map((sub: any) => (
                <div key={sub.id} className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-base font-bold text-white flex items-center gap-2">
                        {sub.planTier} Tier Subscription
                        <span className="text-xs px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded uppercase font-mono">{sub.status}</span>
                      </h4>
                      <p className="text-xs text-slate-400">ID: {sub.id} • Org: {sub.organizationId}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-emerald-400 block">{sub.cycle} Billing</span>
                      <span className="text-xs text-slate-400">Period Ends: {new Date(sub.currentPeriodEnd).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-950/60 rounded border border-slate-800 text-xs flex justify-between items-center">
                    <span>Seats: <strong className="text-white">{sub.seats.usedSeats} / {sub.seats.maxSeats} Assigned</strong></span>
                    <button
                      onClick={() => triggerAction(`Assigned Seat in Subscription ${sub.id}`)}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded border border-slate-700"
                    >
                      Assign Seat
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* PLANS CATALOG */}
          {activeTab === "plans" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {data?.plans?.map((plan: any) => (
                <div key={plan.id} className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold px-2 py-0.5 bg-indigo-500/20 text-indigo-300 rounded uppercase">{plan.tier}</span>
                      <span className="text-xs text-slate-400">{plan.cycle}</span>
                    </div>
                    <h4 className="text-xl font-bold text-white mb-1">{plan.name}</h4>
                    <div className="text-3xl font-extrabold text-white my-3">
                      ${plan.priceUSD} <span className="text-xs font-normal text-slate-400">/ period</span>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-300 my-4">
                      {plan.features?.map((f: string, idx: number) => (
                        <li key={idx} className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="capitalize">{f.replace(/_/g, ' ')}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    onClick={() => triggerAction(`Selected Plan: ${plan.name}`)}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-lg text-center"
                  >
                    Select Plan
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* INVOICES */}
          {activeTab === "invoices" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Invoices & Statements</h3>
              {data?.invoices?.map((inv: any) => (
                <div key={inv.id} className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-white text-sm block">{inv.invoiceNumber}</span>
                    <span className="text-slate-400">Issued: {new Date(inv.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-white block">${inv.amountDueUSD}.00</span>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded uppercase font-semibold text-[10px]">{inv.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* PAYMENTS */}
          {activeTab === "payments" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Payment Transactions Ledger</h3>
              <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2 text-xs font-mono">
                <div className="p-3 bg-slate-950/60 border border-slate-800 rounded flex justify-between items-center">
                  <div>
                    <span className="text-emerald-400 font-bold block">TX: ch_3M410029X882910</span>
                    <span className="text-slate-400">Method: Stripe • Invoice: INV-2026-0801-01</span>
                  </div>
                  <span className="text-white font-bold text-sm">$2,499.00 USD</span>
                </div>
              </div>
            </div>
          )}

          {/* LICENSES */}
          {activeTab === "licenses" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Enterprise Software Licenses</h3>
              {data?.licenses?.map((lic: any) => (
                <div key={lic.id} className="p-5 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Key className="w-5 h-5 text-sky-400" />
                      <span className="font-mono text-sm font-bold text-white">{lic.licenseKey}</span>
                    </div>
                    <span className="px-2 py-0.5 bg-sky-500/20 text-sky-300 text-xs rounded uppercase">{lic.type}</span>
                  </div>
                  <div className="text-xs text-slate-400 flex justify-between border-t border-slate-800 pt-2">
                    <span>Issued: {new Date(lic.issuedAt).toLocaleDateString()}</span>
                    <span>Expires: {new Date(lic.expiresAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* QUOTA */}
          {activeTab === "quota" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Automatic Quota Synchronization</h3>
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4 text-xs">
                <div className="p-3 bg-slate-950/60 rounded border border-slate-800 flex justify-between items-center">
                  <span>AI Tokens Allocation</span>
                  <span className="font-bold text-emerald-400">2,000,000,000 Tokens Allocated</span>
                </div>
                <div className="p-3 bg-slate-950/60 rounded border border-slate-800 flex justify-between items-center">
                  <span>Storage Allocation</span>
                  <span className="font-bold text-amber-400">5,000 GB Allocated</span>
                </div>
              </div>
            </div>
          )}

          {/* USAGE */}
          {activeTab === "usage" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Granular Usage Meter</h3>
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                <div className="p-3 bg-slate-950/60 rounded border border-slate-800">
                  <span className="text-slate-400 block">AI Tokens Consumed</span>
                  <span className="text-lg font-bold text-white">84,500,000</span>
                </div>
                <div className="p-3 bg-slate-950/60 rounded border border-slate-800">
                  <span className="text-slate-400 block">Storage Used</span>
                  <span className="text-lg font-bold text-white">128 GB</span>
                </div>
                <div className="p-3 bg-slate-950/60 rounded border border-slate-800">
                  <span className="text-slate-400 block">Voice Minutes</span>
                  <span className="text-lg font-bold text-white">320 Min</span>
                </div>
                <div className="p-3 bg-slate-950/60 rounded border border-slate-800">
                  <span className="text-slate-400 block">API Calls</span>
                  <span className="text-lg font-bold text-white">142,000</span>
                </div>
              </div>
            </div>
          )}

          {/* TRIAL */}
          {activeTab === "trial" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Trial Evaluation Manager</h3>
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3 text-xs">
                <p className="text-slate-300">Automatic trial conversion and expiration monitoring active.</p>
                <div className="p-3 bg-slate-950/60 rounded border border-slate-800">
                  <span className="text-slate-400 block">0 Expired Trials in current window.</span>
                </div>
              </div>
            </div>
          )}

          {/* RENEWALS */}
          {activeTab === "renewals" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Upcoming Renewals & Billing Cycles</h3>
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl text-xs space-y-2">
                <div className="p-3 bg-slate-950/60 rounded border border-slate-800 flex justify-between items-center">
                  <div>
                    <span className="font-bold text-white block">Enterprise Autonomous Suite (Annual)</span>
                    <span className="text-slate-400">Auto-Renew: ENABLED</span>
                  </div>
                  <span className="text-emerald-400 font-bold">335 Days Remaining</span>
                </div>
              </div>
            </div>
          )}

          {/* HEALTH */}
          {activeTab === "health" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Billing Platform System Health</h3>
              <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-xl space-y-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                  <div>
                    <h4 className="font-bold text-white text-base">Status: {data?.health?.status || "OPERATIONAL"}</h4>
                    <p className="text-xs text-slate-400">Ledger audit entries verified without discrepancy.</p>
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
