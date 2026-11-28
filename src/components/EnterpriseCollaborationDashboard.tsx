import React, { useState, useEffect } from "react";
import {
  Users,
  Building2,
  FolderKanban,
  CheckCircle2,
  Clock,
  Activity,
  Bell,
  ShieldCheck,
  Crown,
  Boxes,
  Tv,
  Plus,
  Radio,
  FileCheck2,
  AlertTriangle,
  Send,
  MessageSquare,
  Search,
  Filter,
  Check,
  X,
  TrendingUp,
  Briefcase,
  Layers
} from "lucide-react";
import { dedupedFetch } from "../utils/api-stream";

export default function EnterpriseCollaborationDashboard() {
  const [health, setHealth] = useState<any>(null);
  const [depts, setDepts] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [reviewQueue, setReviewQueue] = useState<any[]>([]);
  const [approvalQueue, setApprovalQueue] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [presence, setPresence] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Active Tab
  const [activeTab, setActiveTab] = useState<
    "OVERVIEW" | "DEPARTMENTS" | "TEAMS" | "PROJECTS" | "APPROVALS" | "ACTIVITY" | "PRESENCE"
  >("OVERVIEW");

  // CEO Override Modal
  const [overrideTarget, setOverrideTarget] = useState<any>(null);
  const [overrideComment, setOverrideComment] = useState<string>("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [hRes, dRes, tRes, pRes, cRes, aRes, nRes, prRes] = await Promise.all([
        dedupedFetch("/api/organization/health"),
        dedupedFetch("/api/departments"),
        dedupedFetch("/api/teams"),
        dedupedFetch("/api/projects"),
        dedupedFetch("/api/collaboration"),
        dedupedFetch("/api/activity"),
        dedupedFetch("/api/notifications"),
        dedupedFetch("/api/presence")
      ]);

      if (hRes?.data) setHealth(hRes.data);
      if (dRes?.data) setDepts(dRes.data);
      if (tRes?.data) setTeams(tRes.data);
      if (pRes?.data) setProjects(pRes.data);
      if (cRes?.data) {
        setTasks(cRes.data.tasks || []);
        setReviewQueue(cRes.data.reviewQueue || []);
        setApprovalQueue(cRes.data.approvalQueue || []);
      }
      if (aRes?.data) setActivities(aRes.data);
      if (nRes?.data) setNotifications(nRes.data);
      if (prRes?.data) setPresence(prRes.data);
    } catch (e) {
      console.error("[COLLABORATION_DASHBOARD] Fetch Error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCEOOverride = async () => {
    if (!overrideTarget) return;
    try {
      await fetch("/api/collaboration/approval/override", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          approvalId: overrideTarget.approvalId,
          ceoUserId: "user-iyusyusup_a_gmail_com",
          comment: overrideComment || "Approved by Executive Order of AI CEO"
        })
      });
      setOverrideTarget(null);
      setOverrideComment("");
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-xs font-black uppercase tracking-wider rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30">
                Sprint C7.3 — Enterprise Collaboration & Hierarchy Layer
              </span>
              <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                ORG HEALTH: {health?.overallHealthScore != null ? `${health.overallHealthScore}%` : "—"} {health?.status ?? "—"}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white mt-2 flex items-center gap-2">
              <Building2 className="w-6 h-6 text-purple-400" />
              Global Enterprise Collaboration Cockpit
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Multi-level organization hierarchy (Department → Team → Project → Workspace → Channel), role permissions, approval workflows, & real-time presence.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchData}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl flex items-center gap-2 border border-slate-700 transition cursor-pointer"
            >
              <Activity className="w-4 h-4 text-purple-400" />
              REFRESH TELEMETRY
            </button>
          </div>
        </div>
      </div>

      {/* Top Level Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Departments & Teams</span>
            <Building2 className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {health?.metrics?.departmentsCount ?? "—"} / {health?.metrics?.teamsCount ?? "—"}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Active Organization</span>
            <span className="text-purple-400 font-bold">org-default-001</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Active Projects</span>
            <FolderKanban className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {health?.metrics?.activeProjectsCount ?? "—"}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Bound Workspaces</span>
            <span className="text-cyan-400 font-bold">{health?.metrics?.workspacesBoundCount ?? "—"} WS</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Pending Approvals</span>
            <FileCheck2 className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {health?.metrics?.pendingApprovalsCount ?? 0}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>CEO Executive Signoffs</span>
            <span className="text-amber-400 font-bold">READY</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
            <span>Members & Online Presence</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white mt-2">
            {health?.metrics?.totalMembersCount ?? "—"} Members
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
            <span>Online Presence</span>
            <span className="text-emerald-400 font-bold">{presence.filter((p: any) => p.status === "ONLINE").length} ONLINE</span>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 overflow-x-auto font-mono text-xs">
        {[
          { id: "OVERVIEW", label: "HIERARCHY OVERVIEW", icon: Building2 },
          { id: "DEPARTMENTS", label: `DEPARTMENTS (${depts.length})`, icon: Briefcase },
          { id: "TEAMS", label: `TEAMS (${teams.length})`, icon: Users },
          { id: "PROJECTS", label: `PROJECTS (${projects.length})`, icon: FolderKanban },
          { id: "APPROVALS", label: `APPROVAL CENTER (${approvalQueue.length})`, icon: FileCheck2 },
          { id: "ACTIVITY", label: `ACTIVITY FEED (${activities.length})`, icon: Activity },
          { id: "PRESENCE", label: `PRESENCE (${presence.length})`, icon: Radio }
        ].map(t => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-3.5 py-2 rounded-xl flex items-center gap-2 font-bold transition cursor-pointer whitespace-nowrap ${
                active
                  ? "bg-purple-500/20 text-purple-400 border border-purple-500/40"
                  : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT */}

      {/* 1. OVERVIEW */}
      {activeTab === "OVERVIEW" && (
        <div className="space-y-6">
          {/* Visual Enterprise Hierarchy Tree */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-purple-400" />
              Enterprise Organizational Hierarchy Map
            </h3>

            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 font-mono text-xs space-y-4">
              <div className="flex items-center gap-2 text-purple-400 font-bold">
                <Crown className="w-4 h-4" />
                ORGANIZATION: Global Autonomous Enterprise (org-default-001)
              </div>

              {depts.map((d: any) => (
                <div key={d.departmentId} className="ml-4 pl-4 border-l-2 border-purple-500/30 space-y-3">
                  <div className="flex items-center justify-between text-slate-200">
                    <span className="font-bold flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-cyan-400" />
                      DEPARTMENT: {d.name} ({d.departmentId})
                    </span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30">
                      STATUS: {d.status}
                    </span>
                  </div>

                  {teams.filter((t: any) => t.departmentId === d.departmentId).map((t: any) => (
                    <div key={t.teamId} className="ml-4 pl-4 border-l-2 border-cyan-500/30 space-y-2">
                      <div className="text-slate-300 font-bold flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-emerald-400" />
                        TEAM: {t.name} ({t.members?.length} Members)
                      </div>

                      {projects.filter((p: any) => p.teamId === t.teamId).map((p: any) => (
                        <div key={p.projectId} className="ml-4 pl-4 border-l-2 border-emerald-500/30 space-y-1 text-[11px]">
                          <div className="text-amber-400 font-bold flex items-center justify-between">
                            <span className="flex items-center gap-2">
                              <FolderKanban className="w-3.5 h-3.5 text-amber-400" />
                              PROJECT: {p.name}
                            </span>
                            <span className="text-slate-400">PROGRESS: {p.progressPct}%</span>
                          </div>

                          <div className="ml-4 flex flex-wrap gap-2 text-[10px] text-slate-400 pt-1">
                            <span className="flex items-center gap-1 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                              <Boxes className="w-3 h-3 text-cyan-400" /> Workspaces: {p.workspaceIds?.join(", ")}
                            </span>
                            <span className="flex items-center gap-1 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                              <Tv className="w-3 h-3 text-purple-400" /> Channels: {p.channelIds?.join(", ")}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. DEPARTMENTS */}
      {activeTab === "DEPARTMENTS" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-cyan-400" />
            Enterprise Departments
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {depts.map((d: any) => (
              <div key={d.departmentId} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs font-mono">
                <div className="flex justify-between items-center">
                  <span className="text-white font-bold text-sm">{d.name}</span>
                  <span className="text-emerald-400 font-bold">{d.status}</span>
                </div>
                <p className="text-slate-400 text-[11px] font-sans">{d.description}</p>
                <div className="pt-2 border-t border-slate-800 text-slate-400 text-[10px] flex justify-between">
                  <span>Head: {d.headUserId}</span>
                  <span className="text-purple-400">{d.slug}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. TEAMS */}
      {activeTab === "TEAMS" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-400" />
            Enterprise Teams & Member Roster
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teams.map((t: any) => (
              <div key={t.teamId} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs font-mono">
                <div className="flex justify-between items-center">
                  <span className="text-white font-bold text-sm">{t.name}</span>
                  <span className="text-emerald-400 font-bold">{t.members?.length} Members</span>
                </div>
                <div className="text-slate-400 text-[11px]">Lead: {t.leadUserId}</div>
                <div className="pt-2 border-t border-slate-800 text-slate-400 text-[10px] space-y-1">
                  <div>Roster:</div>
                  <div className="flex flex-wrap gap-1">
                    {t.members?.map((m: string) => (
                      <span key={m} className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-cyan-400">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. PROJECTS */}
      {activeTab === "PROJECTS" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-amber-400" />
            Enterprise Strategic Projects
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((p: any) => (
              <div key={p.projectId} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs font-mono">
                <div className="flex justify-between items-center">
                  <span className="text-white font-bold text-sm">{p.name}</span>
                  <span className="text-amber-400 font-bold">{p.priority} PRIORITY</span>
                </div>
                <p className="text-slate-400 text-[11px] font-sans">{p.description}</p>
                <div className="space-y-1 pt-2 border-t border-slate-800">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">Budget: ${p.budgetUsd?.toLocaleString()}</span>
                    <span className="text-cyan-400 font-bold">Progress: {p.progressPct}%</span>
                  </div>
                  <div className="text-slate-400 text-[10px]">
                    Objectives: {p.objectives?.join(" | ")}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. APPROVAL CENTER */}
      {activeTab === "APPROVALS" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-amber-400" />
              Executive Approval Queue & CEO Override
            </span>
            <span className="text-amber-400 font-mono text-xs font-bold">{approvalQueue.length} PENDING</span>
          </h3>

          <div className="space-y-3 font-mono text-xs">
            {approvalQueue.length === 0 ? (
              <div className="p-8 text-center text-slate-500 bg-slate-950 rounded-xl border border-slate-800">
                No pending approvals in queue. All workflows operational.
              </div>
            ) : (
              approvalQueue.map((a: any) => (
                <div key={a.approvalId} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                        {a.type}
                      </span>
                      <span className="text-white font-bold">{a.title}</span>
                    </div>
                    <div className="text-slate-400 text-[11px]">
                      Requested by: {a.requestedByUserId} | Mode: {a.mode}
                    </div>
                  </div>

                  <button
                    onClick={() => setOverrideTarget(a)}
                    className="px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-amber-500/20 transition cursor-pointer"
                  >
                    <Crown className="w-3.5 h-3.5" />
                    CEO OVERRIDE
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 6. ACTIVITY FEED */}
      {activeTab === "ACTIVITY" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-purple-400" />
            Audit Trail & Activity Feed
          </h3>

          <div className="space-y-2 font-mono text-xs">
            {activities.map((act: any) => (
              <div key={act.activityId} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-purple-500/20 text-purple-400 border border-purple-500/30">
                      {act.category}
                    </span>
                    <span className="text-white font-bold">{act.userName}</span>
                    <span className="text-slate-400">— {act.details}</span>
                  </div>
                </div>
                <span className="text-[10px] text-slate-500">{new Date(act.timestamp).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. PRESENCE */}
      {activeTab === "PRESENCE" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-400" />
            Real-Time Team Presence
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 font-mono text-xs">
            {presence.map((p: any) => (
              <div key={p.userId} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white">{p.userName}</span>
                  <span className="text-emerald-400 font-bold">{p.status}</span>
                </div>
                <p className="text-slate-400 text-[11px]">Last Seen: {new Date(p.lastSeenAt).toLocaleTimeString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CEO OVERRIDE MODAL */}
      {overrideTarget && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-400" />
              Executive CEO Override Signoff
            </h3>
            <p className="text-xs text-slate-400">
              Immediately approve request <span className="text-amber-400 font-mono">{overrideTarget.title}</span> by executive decree.
            </p>

            <textarea
              rows={3}
              placeholder="Executive commentary (optional)"
              value={overrideComment}
              onChange={(e) => setOverrideComment(e.target.value)}
              className="w-full bg-slate-950 text-slate-100 text-xs p-3 rounded-xl border border-slate-700 outline-none focus:border-amber-500 font-mono resize-none"
            />

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setOverrideTarget(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-700 transition cursor-pointer"
              >
                CANCEL
              </button>
              <button
                onClick={handleCEOOverride}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-xl transition cursor-pointer"
              >
                EXECUTE OVERRIDE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
