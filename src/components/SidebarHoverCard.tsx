import React, { useEffect, useState } from "react";
import { MenuItemTooltipInfo } from "../data/sidebarTooltipRegistry";
import { Zap, Activity, CheckCircle2, Server, Shield, Sparkles } from "lucide-react";

interface SidebarHoverCardProps {
  info: MenuItemTooltipInfo | null;
  targetRect: DOMRect | null;
  visible: boolean;
}

export default function SidebarHoverCard({ info, targetRect, visible }: SidebarHoverCardProps) {
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  useEffect(() => {
    if (targetRect) {
      const cardEstimatedHeight = 260;
      const windowHeight = typeof window !== "undefined" ? window.innerHeight : 800;
      
      // Calculate top position, clamping so it stays comfortably inside the viewport
      let calculatedTop = targetRect.top - 16;
      if (calculatedTop + cardEstimatedHeight > windowHeight - 20) {
        calculatedTop = windowHeight - cardEstimatedHeight - 20;
      }
      if (calculatedTop < 20) {
        calculatedTop = 20;
      }

      // Left position: strictly to the right side of the sidebar menu button
      const calculatedLeft = targetRect.right + 12;

      setCoords({
        top: Math.round(calculatedTop),
        left: Math.round(calculatedLeft)
      });
    }
  }, [targetRect]);

  if (!visible || !info || !targetRect) {
    return null;
  }

  // Category Accent Colors for High Visual Hierarchy
  const getCategoryTheme = (category: string) => {
    switch (category) {
      case "Executive Cockpit":
        return {
          badgeBg: "bg-amber-500/10 text-amber-300 border-amber-500/30",
          glow: "shadow-amber-500/10 border-amber-500/30",
          dot: "bg-amber-400",
          accentText: "text-amber-400"
        };
      case "Cognitive AI":
        return {
          badgeBg: "bg-purple-500/10 text-purple-300 border-purple-500/30",
          glow: "shadow-purple-500/10 border-purple-500/30",
          dot: "bg-purple-400",
          accentText: "text-purple-400"
        };
      case "Revenue & Capital":
        return {
          badgeBg: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
          glow: "shadow-emerald-500/10 border-emerald-500/30",
          dot: "bg-emerald-400",
          accentText: "text-emerald-400"
        };
      case "Content & Rendering":
        return {
          badgeBg: "bg-rose-500/10 text-rose-300 border-rose-500/30",
          glow: "shadow-rose-500/10 border-rose-500/30",
          dot: "bg-rose-400",
          accentText: "text-rose-400"
        };
      case "Connectors & Reliability":
        return {
          badgeBg: "bg-indigo-500/10 text-indigo-300 border-indigo-500/30",
          glow: "shadow-indigo-500/10 border-indigo-500/30",
          dot: "bg-indigo-400",
          accentText: "text-indigo-400"
        };
      default:
        return {
          badgeBg: "bg-cyan-500/10 text-cyan-300 border-cyan-500/30",
          glow: "shadow-cyan-500/10 border-cyan-500/30",
          dot: "bg-cyan-400",
          accentText: "text-cyan-400"
        };
    }
  };

  const theme = getCategoryTheme(info.category);

  return (
    <div
      id={`tooltip-popup-${info.id}`}
      style={{
        top: `${coords.top}px`,
        left: `${coords.left}px`,
      }}
      className={`fixed z-[9999] w-84 max-w-sm pointer-events-none transition-all duration-200 ease-out transform ${
        visible ? "opacity-100 translate-x-0 scale-100" : "opacity-0 -translate-x-2 scale-95"
      }`}
    >
      <div className={`p-4 rounded-2xl bg-slate-900/95 backdrop-blur-2xl border ${theme.glow} shadow-2xl text-slate-200 relative overflow-hidden ring-1 ring-white/10`}>
        {/* Subtle Decorative Gradient Sheen */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />

        {/* Top Header: Category & Autonomy Badge */}
        <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-white/10">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className={`w-2 h-2 rounded-full ${theme.dot} animate-pulse shrink-0`} />
            <span className="text-[10px] font-mono tracking-wider uppercase font-semibold text-slate-400 truncate">
              {info.category}
            </span>
          </div>

          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md border font-medium shrink-0 ${theme.badgeBg}`}>
            {info.badge}
          </span>
        </div>

        {/* Title & Autonomy Tier */}
        <div className="mb-2">
          <h4 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
            {info.title}
          </h4>
          <p className="text-[10px] text-cyan-400 font-mono mt-0.5 flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5 text-cyan-400" />
            Mode: {info.autonomyLevel}
          </p>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-300 leading-relaxed mb-3">
          {info.description}
        </p>

        {/* Key Indicators / Metrics */}
        <div className="mb-3 bg-white/5 rounded-xl p-2.5 border border-white/5">
          <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-400 font-semibold mb-1.5">
            <Activity className="w-3 h-3 text-cyan-400" />
            <span>Indikator & Metrik Kunci</span>
          </div>
          <div className="grid grid-cols-1 gap-1">
            {info.keyMetrics.map((metric, idx) => (
              <div key={idx} className="flex items-center gap-1.5 text-[11px] text-slate-200">
                <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="truncate">{metric}</span>
              </div>
            ))}
          </div>
        </div>

        {/* API Endpoint & Data Binding Footer */}
        <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
          <div className="flex items-center gap-1.5 truncate">
            <Server className="w-3 h-3 text-slate-500 shrink-0" />
            <span className="text-slate-400 truncate">{info.endpoint}</span>
          </div>
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-semibold shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            ACTIVE
          </span>
        </div>
      </div>
    </div>
  );
}
