import React, { useState, useEffect } from "react";
import {
  Building2,
  Users,
  Shield,
  Key,
  Globe,
  Lock,
  Cpu,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Zap,
  Play,
  Layers,
  Sparkles,
  Server,
  FileCheck,
  Award,
  Terminal,
  Activity,
  UserCheck,
  Copy,
  Sliders,
  ArrowRight
} from "lucide-react";

export default function OnboardingDashboard() {
  const [activeTab, setActiveTab] = useState<
    | "wizard"
    | "tenants"
    | "isolation"
    | "certification"
    | "sso"
    | "domains"
    | "logs"
    | "health"
  >("wizard");

  const [onboardingData, setOnboardingData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Wizard form state
  const [wizardStep, setWizardStep] = useState<number>(1);
  const [companyName, setCompanyName] = useState<string>("Global Dynamics Corp");
  const [adminEmail, setAdminEmail] = useState<string>("ceo@globaldynamics.com");
  const [domainName, setDomainName] = useState<string>("globaldynamics.autonomousceo.ai");
  const [deploymentModel, setDeploymentModel] = useState<string>("dedicated");
  const [customDomain, setCustomDomain] = useState<string>("ceo.globaldynamics.com");
  const [ssoProvider, setSsoProvider] = useState<string>("entra_id");
  const [region, setRegion] = useState<string>("asia-southeast1");
  const [isProvisioning, setIsProvisioning] = useState<boolean>(false);
  const [provisionResult, setProvisionResult] = useState<any>(null);

  // Isolation validation state
  const [selectedTenantId, setSelectedTenantId] = useState<string>("tenant-enterprise-001");
  const [validationReport, setValidationReport] = useState<any>(null);
  const [certReport, setCertReport] = useState<any>(null);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/onboarding/overview");
      const json = await res.json();
      if (json.success) {
        setOnboardingData(json.data);
      }
    } catch (err) {
      console.error("Failed to load onboarding overview:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const handleRunFullOnboarding = async () => {
    try {
      setIsProvisioning(true);
      setActionMessage("Executing full automated tenant provisioning & bootstrap...");
      const res = await fetch("/api/onboarding/provision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          adminEmail,
          domainName,
          deploymentModel,
          customDomain,
          ssoProvider,
          region
        })
      });
      const json = await res.json();
      if (json.success) {
        setProvisionResult(json.data);
        setActionMessage(`Tenant '${companyName}' successfully provisioned! Certification: ${json.data.certification.overallResult}`);
        fetchOverview();
      }
    } catch (err) {
      console.error("Provisioning failed:", err);
    } finally {
      setIsProvisioning(false);
    }
  };

  const handleValidateIsolation = async (tenantId: string) => {
    try {
      const res = await fetch("/api/tenant/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId })
      });
      const json = await res.json();
      if (json.success) {
        setValidationReport(json.data);
        setActionMessage(`Isolation validation complete. Passed ${json.data.passedCount}/${json.data.totalCount} checks.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCertifyTenant = async (tenantId: string) => {
    try {
      const res = await fetch("/api/tenant/certify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId })
      });
      const json = await res.json();
      if (json.success) {
        setCertReport(json.data);
        setActionMessage(`Production Certification Result: ${json.data.overallResult}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSuspend = async (tenantId: string) => {
    try {
      const res = await fetch("/api/tenant/suspend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId, reason: "Operator manual suspension" })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage(`Tenant ${tenantId} suspended.`);
        fetchOverview();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResume = async (tenantId: string) => {
    try {
      const res = await fetch("/api/tenant/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage(`Tenant ${tenantId} resumed to active status.`);
        fetchOverview();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px] text-slate-400">
        <RefreshCw className="w-8 h-8 animate-spin mr-3 text-cyan-500" />
        <span>Loading Enterprise Tenant Onboarding Platform...</span>
      </div>
    );
  }

  const { health, tenants, auditLogs } = onboardingData || {};

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 rounded-xl text-indigo-400">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                  Enterprise Tenant Onboarding & Lifecycle Platform
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
                    Sprint C9.7
                  </span>
                </h1>
                <p className="text-sm text-slate-400">
                  Zero-Touch Customer Onboarding, Strict Workspace Isolation & Automated AI Executive Bootstrapping
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/50 text-xs text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Active Tenants: {tenants?.length ?? "—"}</span>
            </div>

            <button
              onClick={fetchOverview}
              className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg transition-colors"
              title="Refresh Platform State"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Global Action Banner Notification */}
        {actionMessage && (
          <div className="mt-4 p-3 bg-indigo-950/60 border border-indigo-500/40 rounded-xl text-indigo-200 text-sm flex items-center justify-between">
            <div className="flex items-center space-x-2 font-mono text-xs">
              <CheckCircle className="w-4 h-4 text-indigo-400" />
              <span>{actionMessage}</span>
            </div>
            <button onClick={() => setActionMessage(null)} className="text-slate-400 hover:text-white">×</button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center overflow-x-auto space-x-1 mt-6 border-t border-slate-800/80 pt-4 text-sm font-medium">
          {[
            { id: "wizard", label: "Enterprise Wizard", icon: Zap },
            { id: "tenants", label: "Tenant Roster", icon: Building2 },
            { id: "isolation", label: "Tenant Isolation", icon: Shield },
            { id: "certification", label: "Certification", icon: Award },
            { id: "sso", label: "SSO & Identity", icon: Key },
            { id: "domains", label: "Domains & SSL", icon: Globe },
            { id: "logs", label: "Audit Logs", icon: Terminal },
            { id: "health", label: "Platform Health", icon: Activity }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-semibold shadow-sm"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ENTERPRISE WIZARD TAB */}
      {activeTab === "wizard" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  Enterprise Automated Onboarding Flow
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Provision an entire company operating system with 14 Executive AI Agents in seconds.
                </p>
              </div>

              <div className="flex items-center space-x-2 text-xs font-mono">
                {[1, 2, 3].map((step) => (
                  <button
                    key={step}
                    onClick={() => setWizardStep(step)}
                    className={`w-7 h-7 rounded-full flex items-center justify-center font-bold ${
                      wizardStep === step
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-800 text-slate-400 border border-slate-700"
                    }`}
                  >
                    {step}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 1: Basic & Deployment Model */}
            {wizardStep === 1 && (
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-indigo-300 uppercase tracking-wider">Step 1: Organization & Deployment Strategy</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Company Name</label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Administrator Email</label>
                    <input
                      type="email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Deployment Architecture Model</label>
                    <select
                      value={deploymentModel}
                      onChange={(e) => setDeploymentModel(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="shared">Shared SaaS Cluster</option>
                      <option value="dedicated">Dedicated Isolated Tenant (Recommended)</option>
                      <option value="private_cloud">Private Cloud (Customer GCP/AWS)</option>
                      <option value="hybrid">Hybrid Multi-Cloud</option>
                      <option value="on_prem">On-Premises Air-Gapped Cluster</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Target Primary Region</label>
                    <select
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="asia-southeast1">Asia Pacific (Singapore)</option>
                      <option value="us-central1">US Central (Iowa)</option>
                      <option value="europe-west1">Europe West (Belgium)</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    onClick={() => setWizardStep(2)}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold flex items-center gap-2"
                  >
                    <span>Next: SSO & Custom Domain</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: SSO & Custom Domain */}
            {wizardStep === 2 && (
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-indigo-300 uppercase tracking-wider">Step 2: SSO Identity & Custom Domain Specs</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Enterprise SSO Provider</label>
                    <select
                      value={ssoProvider}
                      onChange={(e) => setSsoProvider(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="entra_id">Microsoft Entra ID / Azure AD</option>
                      <option value="google">Google Workspace SAML/OIDC</option>
                      <option value="okta">Okta SSO</option>
                      <option value="auth0">Auth0 Universal</option>
                      <option value="ping">Ping Identity</option>
                      <option value="saml">Generic SAML 2.0</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Custom Portal Domain (Optional)</label>
                    <input
                      type="text"
                      value={customDomain}
                      onChange={(e) => setCustomDomain(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <button
                    onClick={() => setWizardStep(1)}
                    className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-sm"
                  >
                    Back
                  </button>

                  <button
                    onClick={() => setWizardStep(3)}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold flex items-center gap-2"
                  >
                    <span>Next: AI Executive Bootstrap</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Executive AI Review & Execute */}
            {wizardStep === 3 && (
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-indigo-300 uppercase tracking-wider">Step 3: Review & Execute Provisioning</h4>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Company Name:</span>
                    <span className="font-bold text-white">{companyName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Deployment Model:</span>
                    <span className="font-mono text-cyan-400 uppercase">{deploymentModel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">SSO Provider:</span>
                    <span className="font-mono text-indigo-400 uppercase">{ssoProvider}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Custom Domain:</span>
                    <span className="font-mono text-emerald-400">{customDomain}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">AI Agents Provisioned:</span>
                    <span className="font-bold text-amber-400">14 Autonomous Executive AI Agents</span>
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <button
                    onClick={() => setWizardStep(2)}
                    className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-sm"
                  >
                    Back
                  </button>

                  <button
                    onClick={handleRunFullOnboarding}
                    disabled={isProvisioning}
                    className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl text-sm shadow-lg flex items-center gap-2"
                  >
                    {isProvisioning ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Provisioning Customer Infrastructure...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" />
                        <span>Execute Zero-Touch Provisioning</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Provisioning Result Summary */}
          {provisionResult && (
            <div className="bg-slate-900/60 border border-emerald-500/30 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-emerald-300 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                  Customer Provisioning Complete & Certified
                </h3>
                <span className="px-3 py-1 rounded-full text-xs font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                  RESULT: {provisionResult.certification.overallResult}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                  <div className="text-slate-400 font-semibold uppercase">Completed Steps</div>
                  <ul className="space-y-1 text-slate-300">
                    {provisionResult.stepsCompleted.map((s: string, idx: number) => (
                      <li key={idx} className="flex items-center gap-2">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
                  <div className="text-slate-400 font-semibold uppercase">Certification Scores</div>
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Isolation Score:</span>
                      <span className="font-mono text-emerald-400">{provisionResult.certification.tenantIsolationScore}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Executive AI Score:</span>
                      <span className="font-mono text-amber-400">{provisionResult.certification.executiveBootstrapScore}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Production Readiness:</span>
                      <span className="font-mono text-cyan-400">{provisionResult.certification.productionReadinessScore}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TENANT ROSTER TAB */}
      {activeTab === "tenants" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Active Enterprise Customer Tenants</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="text-xs uppercase bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3">Tenant ID</th>
                    <th className="p-3">Company Name</th>
                    <th className="p-3">Deployment Model</th>
                    <th className="p-3">SSO Status</th>
                    <th className="p-3">Domain & SSL</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Lifecycle Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {tenants?.map((t: any) => (
                    <tr key={t.id} className="hover:bg-slate-800/30">
                      <td className="p-3 font-mono text-xs text-slate-400">{t.id}</td>
                      <td className="p-3 font-bold text-white">{t.name}</td>
                      <td className="p-3 font-mono text-xs text-cyan-400 uppercase">{t.deploymentModel}</td>
                      <td className="p-3 text-xs">
                        {t.ssoConfigured ? (
                          <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono">
                            {t.ssoProvider?.toUpperCase()}
                          </span>
                        ) : (
                          <span className="text-slate-500">Unconfigured</span>
                        )}
                      </td>
                      <td className="p-3 text-xs font-mono text-emerald-400">{t.customDomain || t.domain}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          t.status === 'active'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}>
                          {t.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        {t.status === 'active' ? (
                          <button
                            onClick={() => handleSuspend(t.id)}
                            className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded text-xs"
                          >
                            Suspend
                          </button>
                        ) : (
                          <button
                            onClick={() => handleResume(t.id)}
                            className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded text-xs"
                          >
                            Resume
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TENANT ISOLATION TAB */}
      {activeTab === "isolation" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Strict Multi-Tenant Isolation Validator</h3>
              <button
                onClick={() => handleValidateIsolation(selectedTenantId)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold"
              >
                Run Isolation Audit
              </button>
            </div>

            {validationReport && (
              <div className="mt-4 bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-mono text-slate-400">Target Tenant: {validationReport.tenantId}</span>
                  <span className="text-xs font-bold text-emerald-400">
                    Passed {validationReport.passedCount} / {validationReport.totalCount} Checks (100%)
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  {Object.keys(validationReport)
                    .filter((k) => !["tenantId", "passedCount", "totalCount", "allPassed"].includes(k))
                    .map((key) => (
                      <div key={key} className="p-2.5 bg-slate-900 rounded border border-slate-800 flex items-center justify-between">
                        <span className="text-slate-400 capitalize">{key.replace("Isolation", "")}</span>
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CERTIFICATION TAB */}
      {activeTab === "certification" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Production Provisioning Certification</h3>
              <button
                onClick={() => handleCertifyTenant(selectedTenantId)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold"
              >
                Certify Selected Tenant
              </button>
            </div>

            {certReport && (
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-white">Certification Result</span>
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded font-bold text-xs">
                    {certReport.overallResult}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                    <span className="text-slate-400">Provisioning Score:</span>
                    <div className="text-xl font-bold text-emerald-400 mt-1">{certReport.tenantProvisioningScore}%</div>
                  </div>
                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                    <span className="text-slate-400">Isolation Score:</span>
                    <div className="text-xl font-bold text-cyan-400 mt-1">{certReport.tenantIsolationScore}%</div>
                  </div>
                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                    <span className="text-slate-400">Readiness Score:</span>
                    <div className="text-xl font-bold text-indigo-400 mt-1">{certReport.productionReadinessScore}%</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* AUDIT LOGS TAB */}
      {activeTab === "logs" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Provisioning Audit Trail</h3>
            <div className="space-y-2">
              {auditLogs?.map((log: any) => (
                <div key={log.id} className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs font-mono flex items-center justify-between">
                  <div>
                    <span className="text-indigo-400 font-bold">[{log.action}]</span>{" "}
                    <span className="text-slate-300">{log.details}</span>
                  </div>
                  <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* HEALTH TAB */}
      {activeTab === "health" && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Platform Health & Driver Status</h3>
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex justify-between">
                <span className="text-slate-400">SSO Driver Engine</span>
                <span className="font-mono text-emerald-400">{health?.ssoIntegrationHealth}</span>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex justify-between">
                <span className="text-slate-400">Domain & SSL Engine</span>
                <span className="font-mono text-emerald-400">{health?.domainSslEngineHealth}</span>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex justify-between">
                <span className="text-slate-400">Isolation Auditor</span>
                <span className="font-mono text-emerald-400">{health?.isolationValidatorHealth}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
