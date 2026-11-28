import React from "react";
import { MeasurableChartContainer } from "./MeasurableChartContainer";
import { 
  Users, 
  MapPin, 
  Smartphone, 
  Laptop, 
  Tablet, 
  Tv, 
  ArrowUpRight,
  Globe 
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

export default function AudienceTab() {
  // Mock high-quality audience demographic specifications (Phase 11 requested items)
  const ageData = [
    { range: "13-17", Percentage: 4.5 },
    { range: "18-24", Percentage: 32.8 },
    { range: "25-34", Percentage: 45.2 }, // Peak developers
    { range: "35-44", Percentage: 12.1 },
    { range: "45-54", Percentage: 4.1 },
    { range: "55+", Percentage: 1.3 }
  ];

  const genderData = [
    { name: "Male Developers", value: 85 },
    { name: "Female Developers", value: 12 },
    { name: "Other", value: 3 }
  ];

  const countries = [
    { code: "US", name: "United States", pct: 36.5, views: "1.8M", color: "#3b82f6" },
    { code: "IN", name: "India", pct: 21.0, views: "1.0M", color: "#10b981" },
    { code: "GB", name: "United Kingdom", pct: 8.5, views: "415k", color: "#8b5cf6" },
    { code: "DE", name: "Germany", pct: 7.2, views: "352k", color: "#fbbf24" },
    { code: "ID", name: "Indonesia", pct: 6.8, views: "332k", color: "#f43f5e" }
  ];

  const trafficSources = [
    { name: "YouTube Search", value: 48, fill: "#e11d48" },
    { name: "Suggested Videos", value: 24, fill: "#fbbf24" },
    { name: "Browse Features", value: 18, fill: "#3b82f6" },
    { name: "External Web APIs", value: 6, fill: "#10b981" },
    { name: "Other Direct links", value: 4, fill: "#8b5cf6" }
  ];

  const devices = [
    { name: "Desktop / Laptops", pct: 76.4, icon: Laptop, label: "Crucial for code tutorials" },
    { name: "Smartphones", pct: 21.1, icon: Smartphone, label: "Ideal for video shorts loop" },
    { name: "Tablets", pct: 1.8, icon: Tablet, label: "Minor segment" },
    { name: "smartTV / Console", pct: 0.7, icon: Tv, label: "Casual views" }
  ];

  const COLORS_PIE = ["#3b82f6", "#ec4899", "#64748b"];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Title */}
      <div className="bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10 flex items-center gap-3.5">
        <div className="p-2.5 bg-cyan-500/10 border border-white/10 text-cyan-400 rounded-xl">
          <Users className="w-5.5 h-5.5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Viewer Demographics & Geographies</h2>
          <p className="text-xs text-slate-400">Deep-dive audience specifications mapping traffic sources, platforms, and locations.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Age and gender analytics */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl">
          <h3 className="font-bold text-white text-sm mb-1">Age Distribution</h3>
          <p className="text-[11px] text-slate-405 mb-6">Percentage of active views organized by standard age brackets.</p>
          
          <div className="w-full">
            <MeasurableChartContainer height={224}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ageData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="range" stroke="#64748b" fontSize={11} axisLine={false} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', backdropFilter: 'blur(8px)' }}
                    labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                  />
                  <Bar dataKey="Percentage" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </MeasurableChartContainer>
          </div>
        </div>

        {/* Gender Shares details */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-white text-sm mb-1">Gender Composition Rating</h3>
            <p className="text-[11px] text-slate-405 mb-4">Total segmented demographic balance of viewer subscriptions.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="w-full">
              <MeasurableChartContainer height={176}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie 
                      data={genderData} 
                      cx="50%" 
                      cy="50%" 
                      innerRadius={50} 
                      outerRadius={70} 
                      paddingAngle={4} 
                      dataKey="value"
                    >
                      {genderData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS_PIE[index % COLORS_PIE.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </MeasurableChartContainer>
            </div>

            <div className="space-y-3.5">
              {genderData.map((g, idx) => (
                <div key={idx} className="flex justify-between items-center bg-white/5 p-2.5 rounded-xl border border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS_PIE[idx % COLORS_PIE.length] }}></span>
                    <span className="text-[11px] text-slate-300 font-semibold">{g.name}</span>
                  </div>
                  <span className="text-xs font-bold text-white font-mono">{g.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Country Breakdown (Phase 11 requested items) */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl">
          <div className="flex items-center gap-2 mb-1">
            <Globe className="w-4 h-4 text-cyan-400" />
            <h3 className="font-bold text-white text-sm">Top Country Markets</h3>
          </div>
          <p className="text-[11px] text-slate-405 mb-6">Viewer location stats sorted by metric percentage densities.</p>

          <div className="space-y-4">
            {countries.map((country) => (
              <div key={country.code} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-250 text-slate-200">{country.name}</span>
                  <span className="font-bold text-white font-mono">{country.pct}% <span className="text-[10px] text-slate-400 font-normal">({country.views})</span></span>
                </div>
                <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full" 
                    style={{ width: `${country.pct}%`, backgroundColor: country.color }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Traffic Sources Breakdown (Phase 11 requested items) */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-white text-sm mb-1">Traffic Acquisition Origin</h3>
            <p className="text-[11px] text-slate-405 mb-4">Discovery mechanisms powering audience funnel conversion.</p>
          </div>

          <div className="w-full">
            <MeasurableChartContainer height={176}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={trafficSources} 
                    cx="50%" 
                    cy="50%" 
                    innerRadius={10} 
                    outerRadius={60} 
                    dataKey="value"
                  >
                    {trafficSources.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </MeasurableChartContainer>
          </div>

          <div className="flex flex-wrap gap-2 text-[10px] text-slate-405 font-mono mt-3 justify-center">
            {trafficSources.map((t, idx) => (
              <div key={idx} className="flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded-lg border border-white/10">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: t.fill }}></span>
                <span>{t.name} ({t.value}%)</span>
              </div>
            ))}
          </div>
        </div>

        {/* Devices Specifications (Phase 11 requested items) */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl">
          <h3 className="font-bold text-white text-sm mb-1">Platform and Devices Shares</h3>
          <p className="text-[11px] text-slate-405 mb-6 font-mono">Consolidated devices and viewing setups statistics.</p>

          <div className="space-y-3.5">
            {devices.map((dev, idx) => {
              const Icon = dev.icon;
              return (
                <div key={idx} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/10 rounded-lg text-slate-400 border border-white/5">
                      <Icon className="w-4 h-4 text-slate-300" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-200 text-xs">{dev.name}</p>
                      <p className="text-[9.5px] text-slate-500 font-mono">{dev.label}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold text-cyan-400 font-mono">{dev.pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
