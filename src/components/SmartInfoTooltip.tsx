import React, { useState, useRef } from "react";
import { Info, HelpCircle, Activity, CheckCircle2, Server, Sparkles } from "lucide-react";

export interface SmartTooltipDetail {
  title: string;
  description: string;
  category?: string;
  kpis?: string[];
  endpoint?: string;
  badge?: string;
  autonomyLevel?: string;
}

interface SmartInfoTooltipProps {
  /** Detailed object containing structured tooltip info */
  detail?: SmartTooltipDetail;
  /** Simple quick text description if detail is not provided */
  text?: string;
  /** Optional title override */
  title?: string;
  /** Optional placement styling */
  className?: string;
  /** Icon size */
  size?: "sm" | "md" | "lg";
  /** Custom trigger element */
  children?: React.ReactNode;
}

export default function SmartInfoTooltip({
  detail,
  text,
  title,
  className = "",
  size = "sm",
  children
}: SmartInfoTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const [hoverTimeout, setHoverTimeout] = useState<NodeJS.Timeout | null>(null);

  const displayTitle = title || detail?.title || "Informasi Fitur & Metrik";
  const displayDesc = text || detail?.description || "";
  const category = detail?.category || "Workspace Feature";
  const kpis = detail?.kpis || [];
  const endpoint = detail?.endpoint;
  const badge = detail?.badge;
  const autonomyLevel = detail?.autonomyLevel;

  const handleMouseEnter = () => {
    if (hoverTimeout) clearTimeout(hoverTimeout);
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const popupWidth = 320;
      const popupHeight = 220;
      const windowWidth = typeof window !== "undefined" ? window.innerWidth : 1200;
      const windowHeight = typeof window !== "undefined" ? window.innerHeight : 800;

      // Position logic: default to floating below or above the element
      let top = rect.bottom + 8;
      if (top + popupHeight > windowHeight - 20) {
        top = rect.top - popupHeight - 8;
      }
      if (top < 10) top = 10;

      let left = rect.left + rect.width / 2 - popupWidth / 2;
      if (left + popupWidth > windowWidth - 20) {
        left = windowWidth - popupWidth - 20;
      }
      if (left < 20) left = 20;

      setCoords({ top: Math.round(top), left: Math.round(left) });
    }

    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 50);
    setHoverTimeout(timer);
  };

  const handleMouseLeave = () => {
    if (hoverTimeout) clearTimeout(hoverTimeout);
    setIsVisible(false);
  };

  const iconSizeClass = size === "lg" ? "w-4 h-4" : size === "md" ? "w-3.5 h-3.5" : "w-3 h-3";

  return (
    <div
      ref={triggerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`inline-flex items-center cursor-help select-none ${className}`}
    >
      {children ? (
        children
      ) : (
        <span className="p-1 rounded-md text-slate-400 hover:text-cyan-300 hover:bg-cyan-500/10 transition-colors">
          <HelpCircle className={iconSizeClass} />
        </span>
      )}

      {/* Floating Smart Tooltip Popup */}
      {isVisible && (
        <div
          style={{
            top: `${coords.top}px`,
            left: `${coords.left}px`,
          }}
          className="fixed z-[9999] w-80 max-w-sm pointer-events-none transition-all duration-200 ease-out transform opacity-100 scale-100"
        >
          <div className="p-3.5 rounded-2xl bg-slate-900/95 backdrop-blur-2xl border border-cyan-500/30 shadow-2xl shadow-cyan-950/50 text-slate-200 relative overflow-hidden ring-1 ring-white/10">
            {/* Subtle Sheen */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/10 rounded-full blur-xl pointer-events-none" />

            {/* Header Tag */}
            <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-white/10">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shrink-0" />
                <span className="text-[10px] font-mono uppercase font-semibold text-slate-400 truncate">
                  {category}
                </span>
              </div>
              {badge && (
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 font-semibold shrink-0">
                  {badge}
                </span>
              )}
            </div>

            {/* Title */}
            <div className="mb-1.5">
              <h5 className="text-xs font-bold text-white tracking-tight flex items-center gap-1.5">
                {displayTitle}
              </h5>
              {autonomyLevel && (
                <p className="text-[9px] text-cyan-400 font-mono flex items-center gap-1 mt-0.5">
                  <Sparkles className="w-2.5 h-2.5" />
                  Mode: {autonomyLevel}
                </p>
              )}
            </div>

            {/* Description */}
            <p className="text-[11px] text-slate-300 leading-relaxed mb-2.5">
              {displayDesc}
            </p>

            {/* KPIs / Key Indicators */}
            {kpis && kpis.length > 0 && (
              <div className="mb-2.5 bg-white/5 rounded-lg p-2 border border-white/5">
                <div className="flex items-center gap-1 text-[9px] font-mono uppercase text-slate-400 font-semibold mb-1">
                  <Activity className="w-2.5 h-2.5 text-cyan-400" />
                  <span>Indikator & Dampak</span>
                </div>
                <div className="grid grid-cols-1 gap-0.5">
                  {kpis.map((kpi, idx) => (
                    <div key={idx} className="flex items-center gap-1 text-[10px] text-slate-200">
                      <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                      <span className="truncate">{kpi}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Data endpoint footer */}
            {endpoint && (
              <div className="pt-1.5 border-t border-white/5 flex items-center justify-between text-[9px] font-mono text-slate-400">
                <div className="flex items-center gap-1 truncate">
                  <Server className="w-2.5 h-2.5 text-slate-500 shrink-0" />
                  <span className="truncate">{endpoint}</span>
                </div>
                <span className="text-emerald-400 font-semibold shrink-0">ACTIVE</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
