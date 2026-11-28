import React, { useState } from "react";
import { 
  BarChart3, 
  Brain, 
  Users, 
  TrendingUp, 
  Swords, 
  Lightbulb, 
  Target, 
  Cpu, 
  Bell,
  Sparkles,
  RefreshCw,
  Award,
  ImageIcon,
  Search,
  Clock,
  Scissors,
  ShieldCheck,
  Shield,
  GitMerge,
  Dna,
  Activity,
  Workflow,
  Lock,
  Sliders,
  Network,
  Database,
  ShieldAlert,
  Code2,
  Cloud,
  CreditCard,
  DollarSign,
  Boxes,
  Tv,
  Building2,
  GitBranch,
  Layers,
  Video,
  Radio,
  Compass,
  Zap,
  ChevronLeft,
  ChevronRight,
  Menu
} from "lucide-react";
import { SIDEBAR_TOOLTIP_REGISTRY } from "../data/sidebarTooltipRegistry";
import { getTabLabel } from "../data/tabLabels";
import SidebarHoverCard from "./SidebarHoverCard";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  channelName: string;
  channelHandle: string;
  channelAvatar: string;
  onSync: () => void;
  isSyncing: boolean;
  isMobileOpen?: boolean;
  setIsMobileOpen?: (open: boolean) => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  channelName,
  channelHandle,
  channelAvatar,
  onSync,
  isSyncing,
  isMobileOpen = false,
  setIsMobileOpen
}: SidebarProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const primaryMenuItems = [
    { id: "one-click-studio", icon: Sparkles, highlight: true },
    { id: "google-identity", icon: ShieldCheck, highlightBadge: "Login YouTube" },
    { id: "ceo-dashboard", icon: Award },
    { id: "channels", icon: Tv },
    { id: "publish-autopilot", icon: Clock },
    { id: "content-factory", icon: Scissors },
    { id: "trends", icon: TrendingUp },
    { id: "company-brain", icon: Brain },
  ];

  const menuItems = [
    { id: "one-click-studio", icon: Sparkles, highlight: true },
    { id: "ceo-dashboard", icon: Award },
    { id: "company-brain", icon: Brain },
    { id: "saas-core", icon: Building2 },
    { id: "billing", icon: CreditCard },
    { id: "customer-portal", icon: Users },
    { id: "admin-platform", icon: ShieldAlert },
    { id: "marketplace", icon: Boxes },
    { id: "tenant-onboarding", icon: Building2 },
    { id: "identity-federation", icon: ShieldCheck },
    { id: "developer-portal", icon: Code2 },
    { id: "cloud-deployment", icon: Cloud },
    { id: "workflows", icon: GitBranch },
    { id: "agent-orchestrator", icon: Cpu },
    { id: "planning-reasoning", icon: Brain },
    { id: "goal-discovery", icon: Compass },
    { id: "execution-intelligence", icon: Zap },
    { id: "optimization-intelligence", icon: Sparkles },
    { id: "collaboration", icon: Building2 },
    { id: "workspaces", icon: Boxes },
    { id: "channels", icon: Tv },
    { id: "operations-cockpit", icon: Cpu },
    { id: "operations-center", icon: Activity },
    { id: "production-certification", icon: Award },
    { id: "production-release", icon: Award },
    { id: "security-operations", icon: ShieldCheck },
    { id: "ceo-operational-cockpit", icon: Radio },
    { id: "autonomous-ceo", icon: Cpu },
    { id: "executive-intelligence", icon: Award },
    { id: "executive-pilot", icon: Award },
    { id: "live-operations", icon: Activity },
    { id: "gap-analysis", icon: Search },
    { id: "connector-evidence", icon: Network },
    { id: "historical-intelligence", icon: Clock },
    { id: "overview", icon: BarChart3 },
    { id: "intelligence", icon: Brain },
    { id: "learning-brain", icon: Brain },
    { id: "brain-evolution", icon: ShieldCheck },
    { id: "knowledge-graph", icon: GitMerge },
    { id: "autonomous-research", icon: Search },
    { id: "channel-twin", icon: Dna },
    { id: "ceo-readiness", icon: ShieldCheck },
    { id: "execution-engine", icon: Cpu },
    { id: "ceo-certification", icon: Award },
    { id: "reality-validation", icon: Activity },
    { id: "causal-intelligence", icon: Workflow },
    { id: "autonomous-planner", icon: Target },
    { id: "executive-council", icon: Shield },
    { id: "strategic-doctrine", icon: ShieldCheck },
    { id: "strategic-policy", icon: Lock },
    { id: "strategic-portfolio", icon: ShieldCheck },
    { id: "executive-governance-audit", icon: ShieldCheck },
    { id: "system-audit", icon: Activity },
    { id: "executive-memory", icon: Database },
    { id: "autonomous-experimentation", icon: Sparkles },
    { id: "autonomous-evolution", icon: Sliders },
    { id: "experiment-governance-audit", icon: ShieldAlert },
    { id: "revenue-governance-audit", icon: DollarSign },
    { id: "revenue-intelligence", icon: Sparkles },
    { id: "revenue-capital", icon: DollarSign },
    { id: "economic-feedback", icon: Activity },
    { id: "capital-consensus", icon: Cpu },
    { id: "capital-trace", icon: ShieldCheck },
    { id: "capital-certification", icon: Award },
    { id: "master-reconciliation", icon: Network },
    { id: "self-optimization", icon: Sliders },
    { id: "audience", icon: Users },
    { id: "thumbnail-ai", icon: ImageIcon },
    { id: "seo-ai", icon: Search },
    { id: "publish-autopilot", icon: Clock },
    { id: "content-factory", icon: Scissors },
    { id: "media-assets", icon: Layers },
    { id: "render-engine", icon: Video },
    { id: "trends", icon: TrendingUp },
    { id: "competitors", icon: Swords },
    { id: "recommendations", icon: Lightbulb },
    { id: "prediction", icon: Target },
    { id: "monitoring", icon: Cpu },
    { id: "alerts", icon: Bell },
    { id: "google-identity", icon: ShieldCheck },
    { id: "enterprise-connectors", icon: Network },
    { id: "data-reliability", icon: Activity },
    { id: "reconciliation", icon: GitMerge },
    { id: "decision-engine", icon: Target },
  ];

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  const handleMouseEnter = (id: string, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredId(id);
    setTargetRect(rect);
  };

  const handleMouseMove = (id: string, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredId(id);
    setTargetRect(rect);
  };

  const handleMouseLeave = () => {
    setHoveredId(null);
    setTargetRect(null);
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 md:hidden animate-fadeIn" 
          onClick={() => setIsMobileOpen?.(false)}
        />
      )}

      <aside className={`bg-slate-900/95 backdrop-blur-2xl border-r border-white/10 flex flex-col h-full overflow-y-auto shrink-0 select-none z-50 md:z-10 transition-all duration-300 ease-in-out fixed inset-y-0 left-0 md:relative md:translate-x-0 ${
        isMobileOpen ? "translate-x-0" : "-translate-x-full"
      } ${
        isCollapsed ? "md:w-20 w-64" : "w-64 md:w-64"
      }`}>
        {/* Brand Header */}
        {isCollapsed ? (
          <>
            {/* Desktop Collapsed Brand Header */}
            <div className="p-4 border-b border-white/10 flex flex-col items-center gap-4 hidden md:flex">
              <button 
                onClick={() => setIsCollapsed(false)}
                className="p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition cursor-pointer"
                title="Expand Sidebar"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="p-2 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-xl text-white shadow-lg shadow-cyan-500/20 shrink-0">
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
            </div>
            {/* Mobile Expanded Brand Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between gap-3 flex md:hidden">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="p-2 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-xl text-white shadow-lg shadow-cyan-500/20 shrink-0">
                  <Sparkles className="w-4 h-4 animate-pulse" />
                </div>
                <div className="truncate">
                  <h1 className="font-bold text-white tracking-tight leading-tight text-xs">AUTOPILOT</h1>
                  <p className="text-[9px] uppercase tracking-widest font-mono text-cyan-400">YT Creator Suite</p>
                </div>
              </div>
              <button 
                onClick={() => setIsMobileOpen?.(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer shrink-0"
                title="Close Sidebar"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <div className="p-5 border-b border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="p-2 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-xl text-white shadow-lg shadow-cyan-500/20 shrink-0">
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
              <div className="truncate">
                <h1 className="font-bold text-white tracking-tight leading-tight text-xs">AUTOPILOT</h1>
                <p className="text-[9px] uppercase tracking-widest font-mono text-cyan-400">YT Creator Suite</p>
              </div>
            </div>
            <button 
              onClick={() => {
                if (window.innerWidth < 768) {
                  setIsMobileOpen?.(false);
                } else {
                  setIsCollapsed(true);
                }
              }}
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer shrink-0"
              title="Collapse Sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Creator Profile */}
        {isCollapsed ? (
          <>
            {/* Desktop Collapsed Profile */}
            <div className="p-2.5 border-b border-white/5 bg-white/5 backdrop-blur-md m-2 rounded-xl flex-col items-center gap-2 hidden md:flex">
              <img 
                src={channelAvatar} 
                alt={channelName} 
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover ring-2 ring-white/10"
                title={channelName}
              />
              <button
                onClick={onSync}
                disabled={isSyncing}
                className="p-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-900 rounded-lg flex items-center justify-center transition-all disabled:opacity-50 cursor-pointer"
                title={isSyncing ? "Syncing API..." : "Sync Channel"}
              >
                <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
              </button>
            </div>
            {/* Mobile Expanded Profile */}
            <div className="p-4 border border-white/10 bg-white/5 backdrop-blur-md m-3 rounded-2xl flex md:hidden flex-col">
              <div className="flex items-center gap-3">
                <img 
                  src={channelAvatar} 
                  alt={channelName} 
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-white/20 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium text-white text-xs truncate">{channelName}</h3>
                  <p className="text-[10px] text-slate-400 truncate">{channelHandle}</p>
                </div>
              </div>
              <button
                onClick={onSync}
                disabled={isSyncing}
                className="mt-3.5 w-full bg-cyan-500 hover:bg-cyan-400 active:scale-98 text-slate-900 rounded-xl py-2 px-3 text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? "Syncing API..." : "ANALYZE CHANNEL"}
              </button>
            </div>
          </>
        ) : (
          <div className="p-4 border border-white/10 bg-white/5 backdrop-blur-md m-3 rounded-2xl">
            <div className="flex items-center gap-3">
              <img 
                src={channelAvatar} 
                alt={channelName} 
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover ring-2 ring-white/20 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <h3 className="font-medium text-white text-xs truncate">{channelName}</h3>
                <p className="text-[10px] text-slate-400 truncate">{channelHandle}</p>
              </div>
            </div>

            <button
              onClick={onSync}
              disabled={isSyncing}
              className="mt-3.5 w-full bg-cyan-500 hover:bg-cyan-400 active:scale-98 text-slate-900 rounded-xl py-2 px-3 text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing ? "Syncing API..." : "ANALYZE CHANNEL"}
            </button>
          </div>
        )}

        {/* Navigation Menus */}
        <nav className="flex-1 px-3 py-3 space-y-1">
          {/* Section Divider */}
          {isCollapsed ? (
            <>
              <div className="h-px bg-white/10 my-3 hidden md:block" />
              <div className="px-3 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-wider text-cyan-400/90 flex md:hidden items-center justify-between">
                <span>Core Creator Studio</span>
                <span className="text-[9px] px-1.5 py-0.2 bg-cyan-500/20 text-cyan-300 rounded font-mono">Simple</span>
              </div>
            </>
          ) : (
            <div className="px-3 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-wider text-cyan-400/90 flex items-center justify-between">
              <span>Core Creator Studio</span>
              <span className="text-[9px] px-1.5 py-0.2 bg-cyan-500/20 text-cyan-300 rounded font-mono">Simple</span>
            </div>
          )}

          {primaryMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-nav-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                onMouseEnter={(e) => handleMouseEnter(item.id, e)}
                onMouseMove={(e) => handleMouseMove(item.id, e)}
                onMouseLeave={handleMouseLeave}
                className={`w-full flex items-center transition cursor-pointer relative group ${
                  isCollapsed 
                    ? "md:justify-center md:p-3 md:rounded-xl gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium" 
                    : "gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium"
                } ${
                  item.highlight
                    ? isActive
                      ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold shadow-lg shadow-emerald-500/30 border border-emerald-400/40"
                      : "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/30 font-semibold"
                    : isActive 
                      ? "bg-white/10 text-cyan-400 font-semibold border border-white/10 shadow-sm" 
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
                title={(isCollapsed && typeof window !== "undefined" && window.innerWidth >= 768) ? getTabLabel(item.id) : undefined}
              >
                <Icon className={`transition-colors shrink-0 ${
                  isCollapsed ? "md:w-5 md:h-5 w-4 h-4" : "w-4 h-4"
                } ${
                  item.highlight 
                    ? isActive ? 'text-white' : 'text-emerald-400' 
                    : isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'
                }`} />
                <span className={`truncate ${isCollapsed ? "md:hidden block" : "block"}`}>{getTabLabel(item.id)}</span>
              </button>
            );
          })}

          {/* Toggle for Advanced Enterprise Modules */}
          <div className="pt-3 pb-1">
            {isCollapsed ? (
              <>
                <div className="justify-center hidden md:flex">
                  <button
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className={`p-2 rounded-xl transition border cursor-pointer ${
                      showAdvanced 
                        ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-400" 
                        : "bg-white/5 border-white/5 text-slate-400 hover:text-white"
                    }`}
                    title={showAdvanced ? "Sembunyikan Advanced" : "Tampilkan Advanced"}
                  >
                    <Sliders className="w-4 h-4" />
                  </button>
                </div>
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="w-full flex md:hidden items-center justify-between px-3 py-2 text-[11px] font-semibold text-slate-400 hover:text-cyan-300 hover:bg-white/5 rounded-xl transition border border-white/5 cursor-pointer"
                >
                  <span>{showAdvanced ? "▲ Sembunyikan Menu Enterprise" : "▼ Tampilkan 30+ Menu Advanced"}</span>
                  <span className="text-[9px] px-1.5 py-0.5 bg-white/10 rounded text-slate-400 font-mono">
                    {showAdvanced ? "Tutup" : "Buka"}
                  </span>
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-semibold text-slate-400 hover:text-cyan-300 hover:bg-white/5 rounded-xl transition border border-white/5 cursor-pointer"
              >
                <span>{showAdvanced ? "▲ Sembunyikan Menu Enterprise" : "▼ Tampilkan 30+ Menu Advanced"}</span>
                <span className="text-[9px] px-1.5 py-0.5 bg-white/10 rounded text-slate-400 font-mono">
                  {showAdvanced ? "Tutup" : "Buka"}
                </span>
              </button>
            )}
          </div>

          {/* Advanced Menus */}
          {showAdvanced && (
            <div className={`space-y-1 pt-1 border-t border-white/5 animate-fadeIn ${isCollapsed ? "md:flex md:flex-col md:items-center" : ""}`}>
              {menuItems
                .filter(item => !primaryMenuItems.some(p => p.id === item.id))
                .map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`sidebar-nav-${item.id}`}
                      onClick={() => setActiveTab(item.id)}
                      onMouseEnter={(e) => handleMouseEnter(item.id, e)}
                      onMouseMove={(e) => handleMouseMove(item.id, e)}
                      onMouseLeave={handleMouseLeave}
                      className={`w-full flex items-center transition cursor-pointer relative group ${
                        isCollapsed 
                          ? "md:justify-center md:p-2.5 md:rounded-xl gap-3 px-3 py-2 rounded-xl text-xs font-medium" 
                          : "gap-3 px-3 py-2 rounded-xl text-xs font-medium"
                      } ${
                        isActive 
                          ? "bg-white/10 text-cyan-400 font-semibold border border-white/10 shadow-sm" 
                          : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                      }`}
                      title={(isCollapsed && typeof window !== "undefined" && window.innerWidth >= 768) ? getTabLabel(item.id) : undefined}
                    >
                      <Icon className={`transition-colors shrink-0 ${
                        isCollapsed ? "md:w-4.5 md:h-4.5 w-3.5 h-3.5" : "w-3.5 h-3.5"
                      } ${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                      <span className={`truncate text-[11px] ${isCollapsed ? "md:hidden block" : "block"}`}>{getTabLabel(item.id)}</span>
                    </button>
                  );
                })}
            </div>
          )}
        </nav>

        {/* Footer system details */}
        <div className="p-4 border-t border-white/10 text-center">
          {isCollapsed ? (
            <>
              <div className="hidden md:flex justify-center">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-ping" title="AUTOPILOT ONLINE" />
              </div>
              <div className="inline-flex md:hidden items-center gap-1.5 py-1 px-2.5 bg-green-500/10 text-green-400 rounded-full text-[10px] font-mono border border-green-500/20">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span>
                <span>AUTOPILOT ONLINE</span>
              </div>
            </>
          ) : (
            <div className="inline-flex items-center gap-1.5 py-1 px-2.5 bg-green-500/10 text-green-400 rounded-full text-[10px] font-mono border border-green-500/20">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span>
              <span>AUTOPILOT ONLINE</span>
            </div>
          )}
        </div>
      </aside>

      {/* Floating Smart Tooltip Hover Card */}
      <SidebarHoverCard
        info={hoveredId ? SIDEBAR_TOOLTIP_REGISTRY[hoveredId] || null : null}
        targetRect={targetRect}
        visible={!!hoveredId}
      />
    </>
  );
}
