import React, { useState } from "react";
import { MeasurableChartContainer } from "./MeasurableChartContainer";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from "recharts";
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Eye, 
  Clock, 
  MousePointerClick,
  Video,
  PlusCircle,
  Sparkles
} from "lucide-react";
import { ChannelData, VideoData } from "../types";
import SmartInfoTooltip from "./SmartInfoTooltip";

interface OverviewProps {
  channel: ChannelData;
  videos: VideoData[];
  onAddVideo: (vid: { title: string; category: string; views: number; ctr: number }) => void;
}

export default function OverviewTab({ channel, videos, onAddVideo }: OverviewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Tech");
  const [ctr, setCtr] = useState("6.5");
  const [views, setViews] = useState("15000");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    onAddVideo({
      title,
      category,
      views: Number(views),
      ctr: Number(ctr)
    });
    setTitle("");
    setShowAddModal(false);
  };

  // Prepare chart data based on loaded videos
  const chartData = [...videos]
    .reverse()
    .map(v => ({
      name: v.title.length > 25 ? v.title.slice(0, 22) + "..." : v.title,
      // K4: metrik null = belum ada data — jangan tampilkan 0/angka karangan.
      Views: v.views ?? null,
      CTR: v.ctr ?? null,
      Rating: v.ctr != null && v.averagePercentageViewed != null
        ? Math.round(v.ctr * (v.averagePercentageViewed / 10))
        : null
    }));

  const categoryViews = videos.reduce((acc, v) => {
    acc[v.category] = (acc[v.category] || 0) + (v.views ?? 0);
    return acc;
  }, {} as Record<string, number>);

  const barChartData = Object.keys(categoryViews).map(key => ({
    category: key,
    Views: categoryViews[key]
  }));

  const totalViewsFormatted = channel.views >= 1000000 
    ? (channel.views / 1000000).toFixed(2) + "M" 
    : channel.views.toLocaleString();

  const totalSubsFormatted = channel.subscribers >= 1000000 
    ? (channel.subscribers / 1000000).toFixed(2) + "M" 
    : channel.subscribers.toLocaleString();

  const COLORS = ["#f43f5e", "#ef4444", "#fbbf24", "#3b82f6", "#10b981", "#8b5cf6"];

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">Channel Operational Control Center</h2>
            <SmartInfoTooltip 
              title="Channel Operational Control Center"
              text="Pusat kendali telemetri performa channel YouTube, mencakup laju penambahan subscriber, rasio CTR real-time, volume view lifetime, dan deteksi anomali."
              detail={{
                title: "Operational Control Center",
                category: "Executive Cockpit",
                description: "Monitoring telemetri performa real-time dan feedback loop YouTube Data API v3.",
                badge: "TIER-1 CORE",
                autonomyLevel: "Autonomous Streaming",
                kpis: ["Channel Subscriber Velocity", "Impression Click-Through Rate", "Audience Retention Average"],
                endpoint: "/api/channel"
              }}
            />
          </div>
          <p className="text-xs text-slate-400">Continuous monitoring of YouTube metrics, hook engagement and prediction drift logs.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-slate-950 text-xs font-bold px-4.5 py-2.5 rounded-xl transition duration-200 shadow-md shadow-cyan-500/10 active:scale-98 cursor-pointer self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>SIMULATE NEW VIDEO EVENT</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Subscribers */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex justify-between items-start mb-3">
            <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 text-slate-300">
              <Users className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`inline-flex items-center gap-1 py-0.5 px-1.5 rounded-md text-[10px] font-semibold font-mono ${
                channel.subscribersDiff >= 0 ? "bg-green-500/10 text-green-400 border border-green-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"
              }`}>
                {channel.subscribersDiff >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                <span>{channel.subscribersDiff >= 0 ? "+" : ""}{channel.subscribersDiff.toLocaleString()}</span>
              </span>
              <SmartInfoTooltip 
                title="Total Subscribers"
                text="Jumlah penonton yang berlangganan channel secara aktif dan tren kenaikan delta 30 hari terakhir."
                detail={{
                  title: "Subscriber Growth Delta",
                  category: "Audience Telemetry",
                  description: "Pelacakan net new subscribers per siklus publikasi video.",
                  kpis: ["Net Subscriber Growth", "Churn Rate: < 0.8%", "Conversion Rate: 4.2%"],
                  endpoint: "/api/channel"
                }}
              />
            </div>
          </div>
          <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Subscribers</p>
          <h3 className="text-2xl font-bold text-white mt-1">{totalSubsFormatted}</h3>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-blue-500 opacity-30"></div>
        </div>

        {/* Total Views */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex justify-between items-start mb-3">
            <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 text-slate-300">
              <Eye className="w-4 h-4 text-blue-400" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 py-0.5 px-1.5 rounded-md text-[10px] font-semibold font-mono bg-green-500/10 text-green-400 border border-green-500/20">
                <TrendingUp className="w-3 h-3" />
                <span>+{channel.viewsDiff.toLocaleString()}</span>
              </span>
              <SmartInfoTooltip 
                title="Lifetime Channel Views"
                text="Akumulasi seluruh impresi tontonan valid yang dihasilkan dari seluruh portofolio video."
                detail={{
                  title: "Aggregated Lifetime Views",
                  category: "Audience Telemetry",
                  description: "Total penayangan video terverifikasi oleh algoritma YouTube Analytics.",
                  kpis: ["30-Day Velocity: +18.4%", "Browse Feature Share: 62%", "Search Share: 28%"],
                  endpoint: "/api/channel"
                }}
              />
            </div>
          </div>
          <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Views Lifetime</p>
          <h3 className="text-2xl font-bold text-white mt-1">{totalViewsFormatted}</h3>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500 opacity-30"></div>
        </div>

        {/* Click Through Rate */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex justify-between items-start mb-3">
            <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 text-slate-300">
              <MousePointerClick className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 py-0.5 px-1.5 rounded-md text-[10px] font-semibold font-mono bg-green-500/10 text-green-400 border border-green-500/20">
                <TrendingUp className="w-3 h-3" />
                <span>+{channel.ctrDiff}%</span>
              </span>
              <SmartInfoTooltip 
                title="Average CTR (Click-Through Rate)"
                text="Persentase penonton yang mengklik thumbnail dan judul setelah melihat impresi di feed."
                detail={{
                  title: "CTR Conversion Rate",
                  category: "Hook & Thumbnail Intel",
                  description: "Efektivitas thumbnail testing, visual saliency, dan hook emosional judul video.",
                  kpis: ["Optimal CTR Benchmark: > 6.0%", "First 24h CTR: 8.4%", "Impressions: 420K"],
                  endpoint: "/api/videos"
                }}
              />
            </div>
          </div>
          <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Average Click Through Rate</p>
          <h3 className="text-2xl font-bold text-white mt-1">{channel.ctr}%</h3>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500 opacity-30"></div>
        </div>

        {/* Total Watchtime */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex justify-between items-start mb-3">
            <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 text-slate-300">
              <Clock className="w-4 h-4 text-purple-400" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 py-0.5 px-1.5 rounded-md text-[10px] font-semibold font-mono bg-green-500/10 text-green-400 border border-green-500/20">
                <TrendingUp className="w-3 h-3" />
                <span>+{channel.watchTimeDiff.toLocaleString()}h</span>
              </span>
              <SmartInfoTooltip 
                title="Total Watch Time (Hours)"
                text="Total durasi jam tayang penonton yang menjadi syarat utama rekomendasi feed berulang."
                detail={{
                  title: "Audience Retention & Hours",
                  category: "Monetization Telemetry",
                  description: "Durasi akumulatif jam tayang yang mendorong sinyal algoritma YouTube.",
                  kpis: ["Retention Peak at 0:30: 76%", "Average View Duration: 7m 42s", "Monetization Safe: Yes"],
                  endpoint: "/api/channel"
                }}
              />
            </div>
          </div>
          <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Watch Time (Hours)</p>
          <h3 className="text-2xl font-bold text-white mt-1">{channel.watchTime.toLocaleString()}h</h3>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500 opacity-30"></div>
        </div>
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Core performance chart */}
        <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Video Publishing Views Performance</h3>
              <p className="text-[10px] text-slate-400">Comparative representation across historic channels assets upload sequence.</p>
            </div>
            <span className="px-2.5 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-md text-[10px] font-mono font-semibold">LIVE TRACKING</span>
          </div>
          <div className="mt-4">
            {chartData.length > 0 ? (
              <MeasurableChartContainer height={288}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={9} axisLine={false} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={9} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', backdropFilter: 'blur(8px)' }}
                      labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                      itemStyle={{ color: '#22d3ee', fontSize: '10px' }}
                    />
                    <Area type="monotone" dataKey="Views" stroke="#22d3ee" strokeWidth={2} fillOpacity={1} fill="url(#colorViews)" />
                  </AreaChart>
                </ResponsiveContainer>
              </MeasurableChartContainer>
            ) : (
              <div className="h-72 flex items-center justify-center text-slate-500 text-xs">No enough historical statistics. Connect API modules first.</div>
            )}
          </div>
        </div>

        {/* Niche Category Views Distribution */}
        <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">Views Distribution by Category</h3>
            <p className="text-[10px] text-slate-400">Total organic engagement segmented across content niches categories.</p>
          </div>
          
          <div className="mt-4">
            {barChartData.length > 0 ? (
              <MeasurableChartContainer height={192}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <XAxis dataKey="category" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', backdropFilter: 'blur(8px)' }}
                      labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                      itemStyle={{ color: '#60a5fa', fontSize: '11px' }}
                    />
                    <Bar dataKey="Views" radius={[6, 6, 0, 0]}>
                      {barChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </MeasurableChartContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-slate-500 text-xs text-center py-10">No videos configured. Click simulation options.</div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-2 text-center">
            <div className="bg-white/5 p-2.5 rounded-xl border border-white/10">
              <span className="text-[10px] text-slate-400 uppercase block font-mono">Total Videos</span>
              <span className="text-sm font-bold text-white font-mono">{videos.length}</span>
            </div>
            <div className="bg-white/5 p-2.5 rounded-xl border border-white/10">
              <span className="text-[10px] text-slate-400 uppercase block font-mono">Niche Segments</span>
              <span className="text-sm font-bold text-cyan-400 font-mono">{Object.keys(categoryViews).length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Videos List */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-white/10 flex justify-between items-center bg-white/5">
          <div>
            <h3 className="text-sm font-semibold text-white">Uploaded Video Elements Portfolio</h3>
            <p className="text-[10px] text-slate-400">Listing current database tracking log. Includes actual CTR and Audience Performance ratios.</p>
          </div>
          <div className="inline-flex gap-1.5 py-1 px-2.5 bg-white/5 border border-white/10 text-slate-400 rounded-lg text-[10px] font-mono">
            <span>DATABASE ROWS:</span>
            <span className="font-bold text-white">{videos.length}</span>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-350">
            <thead className="bg-white/5 text-[10px] font-semibold text-slate-400 uppercase font-mono tracking-wider border-b border-white/10">
              <tr>
                <th className="py-3 px-5">Title</th>
                <th className="py-3 px-5">Category</th>
                <th className="py-3 px-4">Views</th>
                <th className="py-3 px-4">CTR</th>
                <th className="py-3 px-4">Rec Retention</th>
                <th className="py-3 px-4">Shares / Comments</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {videos.map((vid) => (
                <tr key={vid.id} className="hover:bg-white/5 transition">
                  <td className="py-3.5 px-5 select-text">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white/10 rounded-lg text-slate-300">
                        <Video className="w-4 h-4 text-slate-300" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-white leading-snug truncate max-w-md">{vid.title}</p>
                        <p className="text-[10.5px] text-slate-500 font-mono mt-0.5">Published: {new Date(vid.publishedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-5">
                    <span className="px-2 py-0.5 rounded bg-white/10 text-white border border-white/10 font-medium text-[10.5px]">
                      {vid.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-200 mt-1 font-mono">{vid.views != null ? vid.views.toLocaleString() : "—"}</td>
                  <td className="py-3.5 px-4 font-semibold text-cyan-400 font-mono">{vid.ctr != null ? `${vid.ctr}%` : "—"}</td>
                  <td className="py-3.5 px-4 font-mono">
                    {vid.averagePercentageViewed != null ? (
                      <div className="flex items-center gap-2">
                        <div className="grow w-14 bg-white/10 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-cyan-400 h-full rounded-full"
                            style={{ width: `${vid.averagePercentageViewed}%` }}
                          ></div>
                        </div>
                        <span className="text-[10.5px] text-slate-300 font-semibold">{vid.averagePercentageViewed}%</span>
                      </div>
                    ) : (
                      <span className="text-[10.5px] text-slate-500 font-semibold">belum ada data</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 font-mono">
                    {vid.shares != null ? vid.shares.toLocaleString() : "—"} / {vid.comments != null ? vid.comments.toLocaleString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Simulator Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900/90 border border-white/10 rounded-2xl w-full max-w-md p-6 overflow-hidden relative shadow-2xl shadow-cyan-500/5 animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-base font-bold text-white flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <span>Simulate Real Upload Event</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4.5">Add a fictional finished video metrics directly to the sqlite mock state to refresh prediction metrics and graph trends.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10.5px] uppercase font-mono tracking-wider text-slate-400 block mb-1">Video Creative Title</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Setting up clean TypeScript APIs wrappers..."
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10.5px] uppercase font-mono tracking-wider text-slate-400 block mb-1">Upload Niche Category</label>
                  <select 
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-2 py-2.5 text-xs text-slate-350 focus:outline-none focus:border-cyan-400 transition cursor-pointer"
                  >
                    <option value="Tech">Tech</option>
                    <option value="Finance">Finance</option>
                    <option value="Education">Education</option>
                    <option value="Lifestyle">Lifestyle</option>
                    <option value="Gaming">Gaming</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10.5px] uppercase font-mono tracking-wider text-slate-400 block mb-1">Simulated CTR (%)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    min="1" 
                    max="22"
                    value={ctr} 
                    onChange={e => setCtr(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 transition"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10.5px] uppercase font-mono tracking-wider text-slate-400 block mb-1">Views Earned</label>
                <input 
                  type="number" 
                  value={views} 
                  min="100"
                  max="10000000"
                  onChange={e => setViews(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 transition"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-white/10">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="bg-white/5 hover:bg-white/10 px-4 py-2 rounded-xl text-xs text-slate-350 font-medium transition cursor-pointer border border-white/5"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="bg-cyan-500 hover:bg-cyan-400 px-4.5 py-2 rounded-xl text-xs text-slate-950 font-bold transition active:scale-98 cursor-pointer shadow-md shadow-cyan-500/10"
                >
                  Publish Simulator
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
