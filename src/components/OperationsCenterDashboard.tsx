import React, { useState, useEffect } from "react";
import {
  Activity,
  Server,
  Network,
  Users,
  HardDrive,
  AlertOctagon,
  Calendar,
  Send,
  Zap,
  TrendingUp,
  DollarSign,
  Award,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCw,
  PlusCircle,
  ShieldCheck,
  FileText,
  Percent,
  Search,
  Globe
} from "lucide-react";

export default function OperationsCenterDashboard() {
  const [activeTab, setActiveTab] = useState<
    | "overview"
    | "fleet"
    | "regions"
    | "tenants"
    | "incidents"
    | "maintenance"
    | "deployments"
    | "capacity"
    | "costs"
    | "slas"
    | "certification"
  >("overview");

  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<any>(null);
  const [fleetNodes, setFleetNodes] = useState<any[]>([]);
  const [regions, setRegions] = useState<any[]>([]);
  const [tenants, setTenants] = useState<any[]>([]);
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [incidents, setIncidents] = useState<any[]>([]);
  const [maintenances, setMaintenances] = useState<any[]>([]);
  const [deployments, setDeployments] = useState<any[]>([]);
  const [capacity, setCapacity] = useState<any[]>([]);
  const [costs, setCosts] = useState<any>(null);
  const [slosData, setSlosData] = useState<any>(null);
  const [audits, setAudits] = useState<any[]>([]);
  const [changes, setChanges] = useState<any[]>([]);
  const [certReport, setCertReport] = useState<any>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Forms inputs
  const [newIncident, setNewIncident] = useState({
    title: "",
    severity: "P2" as "P1" | "P2" | "P3" | "P4",
    serviceAffected: "API Platform",
    initialNote: ""
  });

  const [newMaintenance, setNewMaintenance] = useState({
    title: "",
    type: "SCHEDULED" as "SCHEDULED" | "EMERGENCY" | "ROLLING",
    targetRegion: "us-central1",
    startTime: "",
    endTime: "",
    approvedBy: "SRE Admin"
  });

  const [newCanary, setNewCanary] = useState({
    service: "API Platform",
    version: "v1.9.10",
    region: "us-central1",
    deployedBy: "Autopilot Deployment Pipeline"
  });

  const [incidentTimelineNotes, setIncidentTimelineNotes] = useState<Record<string, string>>({});
  const [incidentResolveForms, setIncidentResolveForms] = useState<Record<string, { rootCause: string; mitigation: string }>>({});

  const loadData = async () => {
    try {
      setLoading(true);
      
      const [
        overviewRes,
        fleetRes,
        regionsRes,
        tenantsRes,
        workspacesRes,
        incidentsRes,
        maintRes,
        deployRes,
        capRes,
        costRes,
        sloRes,
        auditsRes,
        changesRes
      ] = await Promise.all([
        fetch("/api/operations-center/overview"),
        fetch("/api/operations-center/fleet"),
        fetch("/api/operations-center/regions"),
        fetch("/api/operations-center/tenants"),
        fetch("/api/operations-center/workspaces"),
        fetch("/api/operations-center/incidents"),
        fetch("/api/operations-center/maintenance"),
        fetch("/api/operations-center/deployments"),
        fetch("/api/operations-center/capacity"),
        fetch("/api/operations-center/costs"),
        fetch("/api/operations-center/slos"),
        fetch("/api/operations-center/audits"),
        fetch("/api/operations-center/changes")
      ]);

      const [
        overviewJson,
        fleetJson,
        regionsJson,
        tenantsJson,
        workspacesJson,
        incidentsJson,
        maintJson,
        deployJson,
        capJson,
        costJson,
        sloJson,
        auditsJson,
        changesJson
      ] = await Promise.all([
        overviewRes.json(),
        fleetRes.json(),
        regionsRes.json(),
        tenantsRes.json(),
        workspacesRes.json(),
        incidentsRes.json(),
        maintRes.json(),
        deployRes.json(),
        capRes.json(),
        costRes.json(),
        sloRes.json(),
        auditsRes.json(),
        changesRes.json()
      ]);

      if (overviewJson.success) setData(overviewJson.data);
      if (fleetJson.success) setFleetNodes(fleetJson.data);
      if (regionsJson.success) setRegions(regionsJson.data);
      if (tenantsJson.success) setTenants(tenantsJson.data);
      if (workspacesJson.success) setWorkspaces(workspacesJson.data);
      if (incidentsJson.success) setIncidents(incidentsJson.data);
      if (maintJson.success) setMaintenances(maintJson.data);
      if (deployJson.success) setDeployments(deployJson.data);
      if (capJson.success) setCapacity(capJson.data);
      if (costJson.success) setCosts(costJson.data);
      if (sloJson.success) setSlosData(sloJson.data);
      if (auditsJson.success) setAudits(auditsJson.data);
      if (changesJson.success) setChanges(changesJson.data);

    } catch (err) {
      console.error("Failed to load operations center telemetry:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      loadData();
    }, 15000); // Poll every 15 seconds to update real-time charts
    return () => clearInterval(interval);
  }, []);

  const triggerFeedback = (message: string) => {
    setActionMessage(message);
    setTimeout(() => {
      setActionMessage(null);
    }, 5000);
  };

  const handleDeclareIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIncident.title || !newIncident.initialNote) return;
    try {
      const res = await fetch("/api/operations-center/incidents/declare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newIncident)
      });
      const json = await res.json();
      if (json.success) {
        triggerFeedback(`Incident ${json.data.id} has been declared and dispatched.`);
        setNewIncident({
          title: "",
          severity: "P2",
          serviceAffected: "API Platform",
          initialNote: ""
        });
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTimelineNote = async (incidentId: string) => {
    const note = incidentTimelineNotes[incidentId];
    if (!note) return;
    try {
      const res = await fetch("/api/operations-center/incidents/timeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ incidentId, note })
      });
      const json = await res.json();
      if (json.success) {
        triggerFeedback(`Timeline note added successfully.`);
        setIncidentTimelineNotes(prev => ({ ...prev, [incidentId]: "" }));
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolveIncident = async (incidentId: string) => {
    const form = incidentResolveForms[incidentId] || { rootCause: "", mitigation: "" };
    if (!form.rootCause || !form.mitigation) return;
    try {
      const res = await fetch("/api/operations-center/incidents/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incidentId,
          rootCause: form.rootCause,
          mitigation: form.mitigation
        })
      });
      const json = await res.json();
      if (json.success) {
        triggerFeedback(`Incident ${incidentId} marked as RESOLVED.`);
        setIncidentResolveForms(prev => {
          const updated = { ...prev };
          delete updated[incidentId];
          return updated;
        });
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleScheduleMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMaintenance.title || !newMaintenance.startTime || !newMaintenance.endTime) return;
    try {
      const res = await fetch("/api/operations-center/maintenance/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMaintenance)
      });
      const json = await res.json();
      if (json.success) {
        triggerFeedback(`Maintenance schedule established: ${json.data.id}.`);
        setNewMaintenance({
          title: "",
          type: "SCHEDULED",
          targetRegion: "us-central1",
          startTime: "",
          endTime: "",
          approvedBy: "SRE Admin"
        });
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRegisterCanary = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/operations-center/deployments/canary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCanary)
      });
      const json = await res.json();
      if (json.success) {
        triggerFeedback(`Canary deployed successfully: ${json.data.id}.`);
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleExecuteCertification = async () => {
    try {
      const res = await fetch("/api/operations-center/certify");
      const json = await res.json();
      if (json.success) {
        setCertReport(json.data);
        triggerFeedback("Operations center compliance audit compiled successfully.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-slate-400">
        <RotateCw className="w-10 h-10 animate-spin mr-3 text-violet-500 mb-4" />
        <span className="text-sm font-medium tracking-wide">Syncing Production SRE Infrastructure Metrics...</span>
      </div>
    );
  }

  const overallUptimePct = slosData?.uptime?.[0]?.uptimePct ?? null;
  const compliantSla = data?.sla?.isCompliant == null ? "—" : data.sla.isCompliant ? "COMPLIANT" : "RISK";

  return (
    <div className="space-y-6">
      {/* Banner Board Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-40 bg-violet-600/10 rounded-full blur-3xl -z-10" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-violet-500/20 text-violet-400 rounded-full border border-violet-500/30">
                PROD OPS SRE CENTER
              </span>
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <h1 className="text-2xl font-semibold text-slate-100 tracking-tight">Enterprise Operations Cockpit</h1>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Global live platform monitor governing fleet resource orchestration, region reliability, isolated tenant telemetry, error budget burn ratios, and continuous SRE diagnostics.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={loadData}
              className="px-3 py-1.5 text-xs text-slate-300 hover:text-slate-100 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition flex items-center gap-1.5"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Refresh Metrics</span>
            </button>
            <button
              onClick={() => {
                setActiveTab("certification");
                handleExecuteCertification();
              }}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 rounded-lg shadow-md transition flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Run Ops Certification</span>
            </button>
          </div>
        </div>

        {/* Action Messages Panel */}
        {actionMessage && (
          <div className="mt-4 p-3 bg-violet-950/40 border border-violet-800/60 rounded-xl text-xs text-violet-300 flex items-center gap-2">
            <Zap className="w-4 h-4 text-violet-400 animate-pulse" />
            <span>{actionMessage}</span>
          </div>
        )}
      </div>

      {/* Primary KPI Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-[10px] text-slate-400 uppercase font-semibold">Global Platform Uptime</p>
          <p className="text-xl font-bold text-slate-100 mt-1">{overallUptimePct != null ? `${overallUptimePct}%` : "—"}</p>
          <div className="flex items-center gap-1 mt-1 text-[10px] text-emerald-400">
            <CheckCircle2 className="w-3 h-3" />
            <span>Target Exceeded</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-[10px] text-slate-400 uppercase font-semibold">SLA Status</p>
          <p className="text-xl font-bold text-emerald-400 mt-1">{compliantSla}</p>
          <p className="text-[10px] text-slate-400 mt-1">SRE Standard 99.9% Compliance</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-[10px] text-slate-400 uppercase font-semibold">Active Compute Nodes</p>
          <p className="text-xl font-bold text-slate-100 mt-1">{fleetNodes.length}</p>
          <p className="text-[10px] text-slate-400 mt-1">Multi-Region Isolation Layer</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-[10px] text-slate-400 uppercase font-semibold">Active Tenant Orgs</p>
          <p className="text-xl font-bold text-slate-100 mt-1">{tenants.length}</p>
          <p className="text-[10px] text-slate-400 mt-1">SCIM 2.0 Isolated Domains</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-[10px] text-slate-400 uppercase font-semibold">Unresolved Incidents</p>
          <p className="text-xl font-bold text-red-400 mt-1">
            {incidents.filter(i => i.status !== 'RESOLVED').length}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">P1-P4 War Room Triggers</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-[10px] text-slate-400 uppercase font-semibold">Scheduled RFC Changes</p>
          <p className="text-xl font-bold text-slate-100 mt-1">{changes.length}</p>
          <p className="text-[10px] text-slate-400 mt-1">Controlled Sandbox Approvals</p>
        </div>
      </div>

      {/* Tabs Sub-Navigation Bar */}
      <div className="flex border-b border-slate-800 overflow-x-auto gap-2 text-xs">
        <button
          onClick={() => setActiveTab("overview")}
          className={`pb-2.5 px-3 font-semibold tracking-wide border-b-2 transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "overview"
              ? "border-violet-500 text-slate-100"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Global Overview</span>
        </button>

        <button
          onClick={() => setActiveTab("fleet")}
          className={`pb-2.5 px-3 font-semibold tracking-wide border-b-2 transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "fleet"
              ? "border-violet-500 text-slate-100"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Server className="w-4 h-4" />
          <span>Fleet Nodes</span>
        </button>

        <button
          onClick={() => setActiveTab("regions")}
          className={`pb-2.5 px-3 font-semibold tracking-wide border-b-2 transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "regions"
              ? "border-violet-500 text-slate-100"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>Region Telemetry</span>
        </button>

        <button
          onClick={() => setActiveTab("tenants")}
          className={`pb-2.5 px-3 font-semibold tracking-wide border-b-2 transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "tenants"
              ? "border-violet-500 text-slate-100"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Tenant Telemetry</span>
        </button>

        <button
          onClick={() => setActiveTab("incidents")}
          className={`pb-2.5 px-3 font-semibold tracking-wide border-b-2 transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "incidents"
              ? "border-violet-500 text-slate-100"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <AlertOctagon className="w-4 h-4" />
          <span>Incident Center</span>
        </button>

        <button
          onClick={() => setActiveTab("maintenance")}
          className={`pb-2.5 px-3 font-semibold tracking-wide border-b-2 transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "maintenance"
              ? "border-violet-500 text-slate-100"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Maintenance Center</span>
        </button>

        <button
          onClick={() => setActiveTab("deployments")}
          className={`pb-2.5 px-3 font-semibold tracking-wide border-b-2 transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "deployments"
              ? "border-violet-500 text-slate-100"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Send className="w-4 h-4" />
          <span>Deployments</span>
        </button>

        <button
          onClick={() => setActiveTab("capacity")}
          className={`pb-2.5 px-3 font-semibold tracking-wide border-b-2 transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "capacity"
              ? "border-violet-500 text-slate-100"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Capacity Forecast</span>
        </button>

        <button
          onClick={() => setActiveTab("costs")}
          className={`pb-2.5 px-3 font-semibold tracking-wide border-b-2 transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "costs"
              ? "border-violet-500 text-slate-100"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>Cloud Costs</span>
        </button>

        <button
          onClick={() => setActiveTab("slas")}
          className={`pb-2.5 px-3 font-semibold tracking-wide border-b-2 transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "slas"
              ? "border-violet-500 text-slate-100"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Award className="w-4 h-4" />
          <span>SLAs / SLOs</span>
        </button>

        <button
          onClick={() => setActiveTab("certification")}
          className={`pb-2.5 px-3 font-semibold tracking-wide border-b-2 transition whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === "certification"
              ? "border-violet-500 text-slate-100"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Ops Certification</span>
        </button>
      </div>

      {/* Main Container Workspaces */}

      {/* Tab: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-violet-500" />
              <span>Microservices Ecosystem Real-Time Status</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data?.services?.map((s: any) => (
                <div key={s.name} className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{s.type}</span>
                      <h4 className="text-xs font-semibold text-slate-200 mt-0.5">{s.name}</h4>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        s.status === "HEALTHY"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : s.status === "DEGRADED"
                          ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          : "bg-red-500/10 text-red-400 border border-red-500/20"
                      }`}
                    >
                      {s.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 pt-3 border-t border-slate-900 text-center">
                    <div>
                      <p className="text-[8px] uppercase tracking-wider text-slate-500">Latency</p>
                      <p className="text-xs font-semibold text-slate-300 mt-0.5">{s.latency ?? "—"}{s.latency != null ? "ms" : ""}</p>
                    </div>
                    <div>
                      <p className="text-[8px] uppercase tracking-wider text-slate-500">Error Rate</p>
                      <p className="text-xs font-semibold text-slate-300 mt-0.5">{s.errorRate ?? "—"}{s.errorRate != null ? "%" : ""}</p>
                    </div>
                    <div>
                      <p className="text-[8px] uppercase tracking-wider text-slate-500">Uptime</p>
                      <p className="text-xs font-semibold text-slate-300 mt-0.5">{s.uptime ?? "—"}{s.uptime != null ? "%" : ""}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Audit Logs Trail */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4 text-violet-500" />
                <span>Immutable SRE Operations Audit Trail</span>
              </h3>
              <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-2">
                {audits.map((a: any) => (
                  <div key={a.id} className="text-xs border-b border-slate-800/80 pb-2.5 last:border-0">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                      <span className="font-semibold text-slate-300">{a.actor}</span>
                      <span>{new Date(a.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="font-semibold text-violet-400">{a.action}</p>
                    <p className="text-slate-300 mt-0.5 text-[11px] leading-relaxed">{a.details}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Changes / RFC Registry */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
                <RotateCw className="w-4 h-4 text-violet-500" />
                <span>Proposed Change Management RFC Actions</span>
              </h3>
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                {changes.map((r: any) => (
                  <div key={r.id} className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 text-xs">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-[9px] font-bold text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">{r.id}</span>
                        <h4 className="font-semibold text-slate-200 mt-1">{r.title}</h4>
                      </div>
                      <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-900/40 px-2 py-0.5 rounded-full">
                        {r.status}
                      </span>
                    </div>
                    <p className="text-slate-400 text-[11px] leading-relaxed mb-2.5">{r.description}</p>
                    <div className="flex justify-between items-center text-[10px] text-slate-500 pt-2 border-t border-slate-900">
                      <span>By: {r.proposedBy}</span>
                      <span>Risk: <b className="text-amber-500">{r.riskLevel}</b></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: FLEET */}
      {activeTab === "fleet" && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
              <Server className="w-4 h-4 text-violet-500" />
              <span>SaaS Fleet Virtual Compute Instances Nodes</span>
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-3 font-semibold">Node Identifier</th>
                    <th className="pb-3 font-semibold">Node Role</th>
                    <th className="pb-3 font-semibold">Active Region</th>
                    <th className="pb-3 font-semibold">CPU Loading</th>
                    <th className="pb-3 font-semibold">Memory Buffer</th>
                    <th className="pb-3 font-semibold">Deployment Version</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {fleetNodes.map((node: any) => (
                    <tr key={node.id} className="text-slate-200">
                      <td className="py-3 font-mono font-semibold text-slate-300">{node.id}</td>
                      <td className="py-3 font-semibold">{node.type}</td>
                      <td className="py-3">{node.region}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <span className="w-8 font-mono">{node.cpuUsage ?? "—"}{node.cpuUsage != null ? "%" : ""}</span>
                          <div className="w-20 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-violet-500"
                              style={{ width: `${node.cpuUsage ?? 0}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <span className="w-8 font-mono">{node.memoryUsage ?? "—"}{node.memoryUsage != null ? "%" : ""}</span>
                          <div className="w-20 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-violet-400"
                              style={{ width: `${node.memoryUsage ?? 0}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-3 font-mono text-slate-400">{node.version}</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {node.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: REGIONS */}
      {activeTab === "regions" && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
              <Globe className="w-4 h-4 text-violet-500" />
              <span>Regional Cloud Run Infrastructure Pools</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {regions.map((r: any) => (
                <div key={r.regionCode} className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-[10px] font-mono text-slate-500">{r.regionCode}</span>
                      <h4 className="text-xs font-semibold text-slate-200 mt-0.5">{r.locationName}</h4>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {r.status}
                    </span>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-900 flex justify-between text-xs text-slate-300">
                    <div>
                      <p className="text-[9px] uppercase text-slate-500">Gateway Latency</p>
                      <p className="font-semibold text-slate-200 mt-0.5">{r.latencyMs ?? "—"}{r.latencyMs != null ? "ms" : ""}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] uppercase text-slate-500">Uptime Metric</p>
                      <p className="font-semibold text-slate-200 mt-0.5">{r.availability ?? "—"}{r.availability != null ? "%" : ""}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: TENANTS */}
      {activeTab === "tenants" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Tenants List */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
                <Users className="w-4 h-4 text-violet-500" />
                <span>Enterprise Tenant Domains Telemetry</span>
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="pb-3 font-semibold">Tenant ID</th>
                      <th className="pb-3 font-semibold">Enterprise Client</th>
                      <th className="pb-3 font-semibold">Active Throughput</th>
                      <th className="pb-3 font-semibold">DB Query Load</th>
                      <th className="pb-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {tenants.map((t: any) => (
                      <tr key={t.tenantId} className="text-slate-200">
                        <td className="py-3 font-mono text-slate-400">{t.tenantId}</td>
                        <td className="py-3 font-semibold">{t.name}</td>
                        <td className="py-3 font-mono">{t.throughputRps} RPS</td>
                        <td className="py-3 font-mono">{t.dbQueryCount} Qs</td>
                        <td className="py-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {t.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Workspaces Isolation State */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-violet-500" />
                <span>Isolated Workspace Buckets</span>
              </h3>
              <div className="space-y-4">
                {workspaces.map((ws: any) => (
                  <div key={ws.workspaceId} className="bg-slate-950 p-4 border border-slate-800 rounded-xl text-xs">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-[10px] font-mono text-slate-500">{ws.workspaceId}</span>
                        <h4 className="font-semibold text-slate-200 mt-0.5">{ws.tenantId}</h4>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        <span>ISOLATED</span>
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-900 text-[11px] text-slate-400">
                      <div>
                        <p>Disk Usage:</p>
                        <p className="font-semibold text-slate-200 mt-0.5">{ws.diskUsageGb} GB</p>
                      </div>
                      <div>
                        <p>Total Assets:</p>
                        <p className="font-semibold text-slate-200 mt-0.5">{ws.totalFiles} files</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: INCIDENTS */}
      {activeTab === "incidents" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Active Incident List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
                  <AlertOctagon className="w-4 h-4 text-violet-500" />
                  <span>Platform Incident Management Dashboard</span>
                </h3>
                <div className="space-y-4">
                  {incidents.map((inc: any) => (
                    <div key={inc.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            inc.severity === "P1" ? "bg-red-500/20 text-red-400 border border-red-500/35" : "bg-amber-500/20 text-amber-400 border border-amber-500/35"
                          }`}>
                            {inc.severity}
                          </span>
                          <span className="font-mono text-slate-500">{inc.id}</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            inc.status === "RESOLVED" ? "bg-emerald-500/15 text-emerald-400" : "bg-amber-500/15 text-amber-400"
                          }`}>
                            {inc.status}
                          </span>
                        </div>
                        <span className="text-slate-500 text-[10px]">{new Date(inc.createdAt).toLocaleString()}</span>
                      </div>
                      <h4 className="text-sm font-semibold text-slate-200 mb-1">{inc.title}</h4>
                      <p className="text-slate-400 mb-3 text-[11px]">Affected Service: <b className="text-violet-400">{inc.serviceAffected}</b></p>

                      {/* Timeline Audit Trails */}
                      <div className="bg-slate-900/40 border border-slate-800 p-3 rounded-lg space-y-2 mb-4">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">War Room Log Trace</p>
                        {inc.timeline.map((item: any, idx: number) => (
                          <div key={idx} className="text-[11px] text-slate-300 flex justify-between gap-4">
                            <span>• {item.note}</span>
                            <span className="text-slate-500 text-[10px] font-mono">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        ))}
                      </div>

                      {/* Action forms for active incidents */}
                      {inc.status !== "RESOLVED" && (
                        <div className="border-t border-slate-900 pt-4 mt-3 space-y-4">
                          {/* Timeline adder form */}
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={incidentTimelineNotes[inc.id] || ""}
                              onChange={(e) => setIncidentTimelineNotes(prev => ({ ...prev, [inc.id]: e.target.value }))}
                              placeholder="Add update to incident war room..."
                              className="flex-1 bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500"
                            />
                            <button
                              onClick={() => handleAddTimelineNote(inc.id)}
                              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs transition"
                            >
                              Add Update
                            </button>
                          </div>

                          {/* Mitigate / Resolve form */}
                          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 text-xs space-y-3">
                            <p className="font-semibold text-slate-200">Resolve & Postmortem Information</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[10px] text-slate-400 mb-1">Root Cause Analysis</label>
                                <input
                                  type="text"
                                  value={incidentResolveForms[inc.id]?.rootCause || ""}
                                  onChange={(e) => setIncidentResolveForms(prev => ({
                                    ...prev,
                                    [inc.id]: { ...prev[inc.id] || { rootCause: "", mitigation: "" }, rootCause: e.target.value }
                                  }))}
                                  placeholder="e.g. Memory leak under concurrent workers"
                                  className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-100 placeholder-slate-600 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] text-slate-400 mb-1">Mitigation Executed</label>
                                <input
                                  type="text"
                                  value={incidentResolveForms[inc.id]?.mitigation || ""}
                                  onChange={(e) => setIncidentResolveForms(prev => ({
                                    ...prev,
                                    [inc.id]: { ...prev[inc.id] || { rootCause: "", mitigation: "" }, mitigation: e.target.value }
                                  }))}
                                  placeholder="e.g. Upgraded worker instance counts to 3"
                                  className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-100 placeholder-slate-600 focus:outline-none"
                                />
                              </div>
                            </div>
                            <div className="flex justify-end pt-1">
                              <button
                                onClick={() => handleResolveIncident(inc.id)}
                                className="px-3.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-medium transition"
                              >
                                Resolve Incident
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Declare Incident Panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <span>Trigger Emergency Incident</span>
              </h3>
              <form onSubmit={handleDeclareIncident} className="space-y-4 text-xs text-slate-300">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1 uppercase tracking-wider">Incident Headline</label>
                  <input
                    type="text"
                    required
                    value={newIncident.title}
                    onChange={(e) => setNewIncident(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g., API Gateway memory exhaustion warning"
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 uppercase tracking-wider">Severity Tier</label>
                    <select
                      value={newIncident.severity}
                      onChange={(e) => setNewIncident(prev => ({ ...prev, severity: e.target.value as any }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-100 focus:outline-none"
                    >
                      <option value="P1">P1 (Immediate Critical)</option>
                      <option value="P2">P2 (Major Service Block)</option>
                      <option value="P3">P3 (Minor Degraded)</option>
                      <option value="P4">P4 (General Health Info)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 uppercase tracking-wider">Affected Platform</label>
                    <select
                      value={newIncident.serviceAffected}
                      onChange={(e) => setNewIncident(prev => ({ ...prev, serviceAffected: e.target.value }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-100 focus:outline-none"
                    >
                      {data?.services?.map((s: any) => (
                        <option key={s.name} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 mb-1 uppercase tracking-wider">Initial SRE Log Details</label>
                  <textarea
                    required
                    rows={4}
                    value={newIncident.initialNote}
                    onChange={(e) => setNewIncident(prev => ({ ...prev, initialNote: e.target.value }))}
                    placeholder="Provide diagnostic insights or initial error metrics..."
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-red-600 hover:bg-red-500 text-white rounded font-medium transition flex items-center justify-center gap-1.5"
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Dispatch Incident Alert</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Tab: MAINTENANCE */}
      {activeTab === "maintenance" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-violet-500" />
              <span>SaaS Maintenance Window Planner</span>
            </h3>
            <div className="space-y-4">
              {maintenances.map((m: any) => (
                <div key={m.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-[10px] font-mono text-slate-500">{m.id}</span>
                      <h4 className="font-semibold text-slate-200 mt-0.5">{m.title}</h4>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      m.status === "COMPLETED" ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"
                    }`}>
                      {m.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-slate-900 text-[11px] text-slate-400">
                    <div>
                      <p>Type: <b className="text-slate-200">{m.type}</b></p>
                      <p className="mt-1">Target: <b className="text-slate-200">{m.targetRegion}</b></p>
                    </div>
                    <div>
                      <p>Start: <b className="text-slate-200">{new Date(m.startTime).toLocaleString()}</b></p>
                      <p className="mt-1">End: <b className="text-slate-200">{new Date(m.endTime).toLocaleString()}</b></p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-violet-500" />
              <span>Request Maintenance Approval</span>
            </h3>
            <form onSubmit={handleScheduleMaintenance} className="space-y-4 text-xs text-slate-300">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1 uppercase tracking-wider">Maintenance Operation</label>
                <input
                  type="text"
                  required
                  value={newMaintenance.title}
                  onChange={(e) => setNewMaintenance(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. Postgres DB Partition Table Upgrade"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1 uppercase">Strategy Type</label>
                  <select
                    value={newMaintenance.type}
                    onChange={(e) => setNewMaintenance(prev => ({ ...prev, type: e.target.value as any }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-100 focus:outline-none"
                  >
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="EMERGENCY">Emergency</option>
                    <option value="ROLLING">Rolling</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1 uppercase">Target Region</label>
                  <select
                    value={newMaintenance.targetRegion}
                    onChange={(e) => setNewMaintenance(prev => ({ ...prev, targetRegion: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-100 focus:outline-none"
                  >
                    <option value="us-central1">us-central1 (Iowa)</option>
                    <option value="europe-west3">europe-west3 (Frankfurt)</option>
                    <option value="asia-southeast1">asia-southeast1 (SG)</option>
                    <option value="global-edge">Global CDN Network</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1 uppercase">Start Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={newMaintenance.startTime}
                    onChange={(e) => setNewMaintenance(prev => ({ ...prev, startTime: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1 uppercase">End Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={newMaintenance.endTime}
                    onChange={(e) => setNewMaintenance(prev => ({ ...prev, endTime: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-100 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-violet-600 hover:bg-violet-500 text-white rounded font-medium transition"
              >
                Submit SRE Maintenance Approval
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab: DEPLOYMENTS */}
      {activeTab === "deployments" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
              <Send className="w-4 h-4 text-violet-500" />
              <span>SRE Deployment Canary Timeline</span>
            </h3>
            <div className="space-y-4">
              {deployments.map((dep: any) => (
                <div key={dep.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-[10px] font-mono text-slate-500">{dep.id}</span>
                      <h4 className="font-semibold text-slate-200 mt-0.5">{dep.service}</h4>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      dep.status === "SUCCESS" ? "bg-emerald-500/10 text-emerald-400" : "bg-blue-500/10 text-blue-400"
                    }`}>
                      {dep.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-slate-900 text-[11px] text-slate-400">
                    <div>
                      <p>Version Tag: <b className="text-slate-200">{dep.version}</b></p>
                      <p className="mt-1">Active Region: <b className="text-slate-200">{dep.region}</b></p>
                    </div>
                    <div>
                      <p>Initiated By: <b className="text-slate-200">{dep.deployedBy}</b></p>
                      <p className="mt-1">Timestamp: <b className="text-slate-200">{new Date(dep.deployedAt).toLocaleString()}</b></p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-violet-400" />
              <span>Register Custom Canary Release</span>
            </h3>
            <form onSubmit={handleRegisterCanary} className="space-y-4 text-xs text-slate-300">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1 uppercase">Target Microservice</label>
                <select
                  value={newCanary.service}
                  onChange={(e) => setNewCanary(prev => ({ ...prev, service: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none"
                >
                  {data?.services?.map((s: any) => (
                    <option key={s.name} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 mb-1 uppercase">Build Version Tag</label>
                <input
                  type="text"
                  required
                  value={newCanary.version}
                  onChange={(e) => setNewCanary(prev => ({ ...prev, version: e.target.value }))}
                  placeholder="e.g. v1.10.0"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 mb-1 uppercase">Region Target</label>
                <select
                  value={newCanary.region}
                  onChange={(e) => setNewCanary(prev => ({ ...prev, region: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none"
                >
                  <option value="us-central1">us-central1</option>
                  <option value="europe-west3">europe-west3</option>
                  <option value="asia-southeast1">asia-southeast1</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-violet-600 hover:bg-violet-500 text-white rounded font-medium transition"
              >
                Initiate Autopilot Canary Build
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab: CAPACITY */}
      {activeTab === "capacity" && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-violet-500" />
              <span>Multi-Tenant Infrastructure Capacity & Exhaustion Predictor</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {capacity.map((c: any) => (
                <div key={c.resource} className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold text-slate-200">{c.resource}</h4>
                    <span className="font-mono text-slate-400">
                      {c.currentUsage ?? "—"} / {c.capacityLimit} {c.unit}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden mt-3">
                    <div
                      className="h-full bg-violet-500 rounded-full"
                      style={{ width: `${c.currentUsage != null ? Math.min(100, (c.currentUsage / c.capacityLimit) * 100) : 0}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center mt-3 text-[10px] text-slate-500">
                    <span>{c.currentUsage != null ? `Usage: ${Math.round((c.currentUsage / c.capacityLimit) * 100)}%` : "Usage: —"}</span>
                    <span>Exhaustion: <b className="text-amber-400">{c.forecastedExhaustionDays != null ? `${c.forecastedExhaustionDays} days remaining` : "—"}</b></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: COSTS */}
      {activeTab === "costs" && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-violet-500" />
              <span>SaaS Hosting Spend & Financial Run-Rate Analysis</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {costs?.items?.map((item: any) => (
                <div key={item.name} className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block mb-1">{item.name}</span>
                  <p className="text-lg font-bold text-slate-100">${item.monthlySpendUsd} / mo</p>
                  <p className="text-[10px] text-slate-400 mt-1">Budget Threshold: ${item.budgetLimitUsd}</p>
                  <div className="flex items-center gap-1 mt-2 text-[10px] text-emerald-400">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Efficiency Score: {item.efficiencyScore}%</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs flex justify-between items-center text-slate-300">
              <span>Combined Global Operations Monthly Budget Outlay:</span>
              <span className="font-mono text-slate-100 font-bold text-sm">${costs?.totalSpendUsd} Spend / ${costs?.totalBudgetUsd} Budget</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab: SLAs / SLOs */}
      {activeTab === "slas" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* SLA Metrics */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
                <Award className="w-4 h-4 text-violet-500" />
                <span>Service Level Agreements (SLA) Tracking</span>
              </h3>
              <div className="space-y-4 text-xs">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <span className="text-slate-400">Combined Global Availability</span>
                  <span className="font-mono text-emerald-400 font-semibold">{data?.sla?.availabilityPct != null ? `${data.sla.availabilityPct}%` : "—"} (Target 99.9%)</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <span className="text-slate-400">Global Average Response Latency</span>
                  <span className="font-mono text-slate-200">{data?.sla?.averageLatencyMs != null ? `${data.sla.averageLatencyMs}ms` : "—"} (Target &lt; 200ms)</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <span className="text-slate-400">Telemetry Outage Error Rate</span>
                  <span className="font-mono text-slate-200">{data?.sla?.errorRatePct ?? "—"}{data?.sla?.errorRatePct != null ? "%" : ""} (Target &lt; 0.1%)</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <span className="text-slate-400">Mean Time To Resolution (MTTR)</span>
                  <span className="font-mono text-slate-200">{data?.sla?.mttrMinutes != null ? `${data.sla.mttrMinutes} mins` : "—"} (Target &lt; 30m)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Continuous Compliance Status</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {compliantSla}
                  </span>
                </div>
              </div>
            </div>

            {/* SLO Metrics */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-violet-500" />
                <span>Service Level Objectives (SLO) Controls</span>
              </h3>
              <div className="space-y-3">
                {slosData?.slos?.map((slo: any) => (
                  <div key={slo.id} className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs flex justify-between items-center">
                    <div>
                      <h4 className="font-semibold text-slate-200">{slo.metricName}</h4>
                      <p className="text-[10px] text-slate-400 mt-1">Target: {slo.objectiveTarget} / Actual: <b className="text-slate-300">{slo.actualValue}</b></p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {slo.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Error Budgets */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
              <Percent className="w-4 h-4 text-violet-500" />
              <span>Microservices Remaining Error Budgets</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {slosData?.budgets?.map((b: any) => (
                <div key={b.service} className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold text-slate-200">{b.service}</h4>
                    <span className="font-mono text-emerald-400 font-bold">{b.remainingPct}%</span>
                  </div>
                  <p className="text-[10px] text-slate-500">Allowed Error Margin: {b.totalBudgetPct}%</p>
                  <p className="text-[10px] text-slate-400 mt-1">Risk Burn Rate multiplier: <b className="text-slate-300">{b.burnRate}x</b></p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: CERTIFICATION */}
      {activeTab === "certification" && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-slate-100 mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-violet-500" />
              <span>Operations Self-Certification & Readiness Audit Suite</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Running this compliance suite validates the health of multi-tenant workspaces, isolation boundary partitions, regional backup nodes, cost budget constraints, and active incidents.
            </p>
            <button
              onClick={handleExecuteCertification}
              className="px-5 py-2 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 rounded-lg shadow-md transition"
            >
              Compile Operations Audit
            </button>

            {certReport && (
              <div className="mt-6 space-y-6 border-t border-slate-800 pt-6">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Global Certification Verdict</span>
                    <h4 className="text-xl font-bold tracking-tight mt-1 flex items-center gap-2">
                      <span className={`px-3 py-1 rounded text-xs font-bold ${
                        certReport.overallResult === "PASS"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "bg-red-500/10 text-red-400 border border-red-500/20"
                      }`}>
                        {certReport.overallResult}
                      </span>
                      <span className="text-slate-400 text-xs">at {new Date(certReport.certifiedAt).toLocaleTimeString()}</span>
                    </h4>
                  </div>
                  <div className="grid grid-cols-3 gap-6 text-center text-xs">
                    <div>
                      <p className="text-slate-500 text-[10px] uppercase">Readiness Score</p>
                      <p className="font-bold text-slate-100 mt-1">{certReport.scores.operationsReadiness ?? "—"}{certReport.scores.operationsReadiness != null ? "%" : ""}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-[10px] uppercase">Fleet Health</p>
                      <p className="font-bold text-slate-100 mt-1">{certReport.scores.fleetHealth}%</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-[10px] uppercase">Incident Readiness</p>
                      <p className="font-bold text-slate-100 mt-1">{certReport.scores.incidentReadiness}%</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="bg-slate-950 p-4 border border-slate-800 rounded-xl flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-slate-200">SLA Compliant Availability</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Threshold 99.9% satisfied</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      certReport.compliance.slaCompliance === null ? "bg-slate-500/10 text-slate-400" : certReport.compliance.slaCompliance ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                    }`}>
                      {certReport.compliance.slaCompliance === null ? "Belum ada data" : certReport.compliance.slaCompliance ? "TRUE" : "FALSE"}
                    </span>
                  </div>

                  <div className="bg-slate-950 p-4 border border-slate-800 rounded-xl flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-slate-200">SLO Core Targets Verified</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">No active P1 incident blocks</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      certReport.compliance.sloCompliance ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                    }`}>
                      {certReport.compliance.sloCompliance ? "TRUE" : "FALSE"}
                    </span>
                  </div>

                  <div className="bg-slate-950 p-4 border border-slate-800 rounded-xl flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-slate-200">Enterprise Tenant Readiness</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Compute pools Isolation complete</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      certReport.compliance.enterpriseReadiness ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                    }`}>
                      {certReport.compliance.enterpriseReadiness ? "TRUE" : "FALSE"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
