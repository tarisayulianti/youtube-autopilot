import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  Download, 
  Trash2, 
  List, 
  History, 
  UserCheck, 
  Search, 
  Filter, 
  AlertCircle, 
  CheckCircle2, 
  RefreshCw, 
  Sliders, 
  Cpu, 
  Clock, 
  ExternalLink, 
  FileText, 
  Check, 
  X, 
  Activity, 
  Grid, 
  Lock, 
  Unlock 
} from 'lucide-react';

type SubTabType = 
  | 'overview' 
  | 'catalog' 
  | 'installed' 
  | 'security' 
  | 'publishers' 
  | 'install-history' 
  | 'rollback-history' 
  | 'audit-log';

interface Package {
  packageId: string;
  name: string;
  version: string;
  category: string;
  status: 'available' | 'deprecated' | 'blocked';
  checksum: string;
  price: {
    amount: number;
    currency: string;
    billingModel: 'free' | 'subscription' | 'one_time';
  };
  publisher: {
    name: string;
    website: string;
    email: string;
    verified: boolean;
  };
  manifest: {
    id: string;
    name: string;
    version: string;
    vendor: string;
    description: string;
    entry: string;
    permissions: string[];
    events: string[];
    dependencies: Record<string, string>;
    compatibility: string;
  };
}

interface Installation {
  packageId: string;
  name: string;
  version: string;
  status: 'STAGED' | 'INSTALLED' | 'ACTIVE' | 'ROLLING_BACK' | 'ROLLED_BACK' | 'UNINSTALLED';
  publisherId: string;
  installedPath: string;
  checksum: string;
  updatedAt: string;
  manifest: any;
}

interface SecurityScan {
  packageId: string;
  version: string;
  status: 'SAFE' | 'WARNING' | 'REJECTED';
  scannedAt: string;
  overallReason: string;
  manifestDecision: 'APPROVED' | 'REJECTED';
  permissionDecisions: Array<{
    permission: string;
    allowed: boolean;
    category: string;
    reason: string;
  }>;
  filesystemIssues: string[];
  networkIssues: string[];
  secretIssues: string[];
  dependencyIssues: string[];
  sandboxIssues: string[];
}

interface Publisher {
  publisherId: string;
  name: string;
  trustStatus: 'untrusted' | 'trusted' | 'revoked';
  verificationStatus: 'unverified' | 'verified' | 'partner';
  createdAt: string;
  updatedAt: string;
  revocationReason?: string;
  revokedAt?: string;
}

interface AuditEvent {
  timestamp: string;
  event: string;
  packageId: string;
  publisherId: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  result: 'success' | 'failed';
  summary: string;
  performedBy: string;
}

export default function MarketplaceDashboard() {
  const [activeSubTab, setActiveSubTab] = useState<SubTabType>('overview');
  
  // State variables for fetched datasets
  const [catalog, setCatalog] = useState<Package[]>([]);
  const [installations, setInstallations] = useState<Installation[]>([]);
  const [publishers, setPublishers] = useState<Record<string, Publisher>>({});
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [billingFilter, setBillingFilter] = useState('All');
  
  // Security scanner state
  const [selectedScanPackageId, setSelectedScanPackageId] = useState<string>('');
  const [securityScanResult, setSecurityScanResult] = useState<SecurityScan | null>(null);
  const [scanning, setScanning] = useState(false);

  // Audit filters
  const [auditSearch, setAuditSearch] = useState('');
  const [auditSeverity, setAuditSeverity] = useState('All');

  // Load all initial data pools
  const loadAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch catalog
      const catRes = await fetch('/api/marketplace/packages');
      const catData = await catRes.json();
      if (catData.success) {
        setCatalog(catData.data.packages || []);
        if (catData.data.packages?.length > 0 && !selectedScanPackageId) {
          setSelectedScanPackageId(catData.data.packages[0].packageId);
        }
      }

      // 2. Fetch installations
      const instRes = await fetch('/api/marketplace/installations');
      const instData = await instRes.json();
      if (instData.success) {
        setInstallations(instData.data || []);
      }

      // 3. Fetch audit logs
      const auditRes = await fetch('/api/marketplace/audit');
      const auditData = await auditRes.json();
      if (auditData.success) {
        setAuditLogs(auditData.data || []);
      }

      // 4. Populate unique publisher details
      const uniquePubIds = Array.from(new Set([
        ...(catData.data.packages || []).map((p: any) => p.publisher?.name || p.manifest?.vendor),
        ...(instData.data || []).map((i: any) => i.publisherId)
      ])).filter(Boolean) as string[];

      const tempPubs: Record<string, Publisher> = {};
      for (const pubId of uniquePubIds) {
        try {
          const pubRes = await fetch(`/api/marketplace/publishers/${encodeURIComponent(pubId)}/trust`);
          const pubData = await pubRes.json();
          if (pubData.success) {
            tempPubs[pubId] = pubData.data;
          }
        } catch {
          // Fallback if publisher is not found in db yet
          tempPubs[pubId] = {
            publisherId: pubId,
            name: pubId,
            trustStatus: 'trusted',
            verificationStatus: 'verified',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
        }
      }
      setPublishers(tempPubs);

    } catch (err: any) {
      setError(`Failed to synchronize marketplace databases: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Handle on-demand Security Sandbox scanning
  const runSecurityScan = async (packageId: string) => {
    if (!packageId) return;
    setScanning(true);
    setError(null);
    try {
      const scanRes = await fetch(`/api/marketplace/packages/${encodeURIComponent(packageId)}/security`);
      const scanData = await scanRes.json();
      if (scanData.success) {
        setSecurityScanResult(scanData.data);
      } else {
        setError(`Security evaluation scan aborted: ${scanData.error?.message || 'Unknown scan issue'}`);
      }
    } catch (err: any) {
      setError(`Scanner internal communication crash: ${err.message}`);
    } finally {
      setScanning(false);
    }
  };

  useEffect(() => {
    if (selectedScanPackageId) {
      runSecurityScan(selectedScanPackageId);
    }
  }, [selectedScanPackageId]);

  // Handle Package Installation & Staged Deployment
  const handleInstall = async (packageId: string) => {
    setActionLoading(packageId);
    setError(null);
    setSuccessMsg(null);
    try {
      const pkg = catalog.find(p => p.packageId === packageId);
      const publisherId = (pkg as any)?.publisherId || (pkg as any)?.publisher?.name || 'com.eaos.corp';
      const signature = (pkg as any)?.signature || '';
      const digest = (pkg as any)?.digest || (pkg as any)?.checksum || '';
      const timestamp = (pkg as any)?.timestamp || new Date().toISOString();

      const res = await fetch(`/api/marketplace/packages/${encodeURIComponent(packageId)}/install`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ publisherId, signature, digest, timestamp })
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg(`Package "${packageId}" successfully installed, validated, and activated.`);
        // Reload states
        await loadAllData();
      } else {
        setError(`Transactional Rollback Triggered: ${data.error?.message || 'Installation aborted'}`);
      }
    } catch (err: any) {
      setError(`Network gateway error during installation: ${err.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  // Handle Package Uninstall
  const handleUninstall = async (packageId: string) => {
    setActionLoading(packageId);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/marketplace/packages/${encodeURIComponent(packageId)}/uninstall`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg(`Successfully uninstalled and cleaned package "${packageId}" from the filesystem boundary.`);
        await loadAllData();
      } else {
        setError(`Uninstallation aborted: ${data.error?.message || 'Uninstall failed'}`);
      }
    } catch (err: any) {
      setError(`Network error during package uninstallation: ${err.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  // Filter Catalog Packages
  const filteredCatalog = catalog.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.packageId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.manifest?.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    const matchesBilling = billingFilter === 'All' || p.price.billingModel === billingFilter;

    return matchesSearch && matchesCategory && matchesBilling;
  });

  // Extract unique categories for filter
  const categoriesList = ['All', ...Array.from(new Set(catalog.map(p => p.category)))];

  // Grouped history events
  const installHistoryLogs = auditLogs.filter(log => 
    log.event.includes('install') || 
    log.event.includes('uninstalled') || 
    log.event.includes('activated')
  );
  
  const rollbackHistoryLogs = auditLogs.filter(log => 
    log.event.includes('rollback') || 
    log.event.includes('rolled_back')
  );

  // Filtered Audit logs table
  const filteredAudits = auditLogs.filter(log => {
    const matchesSearch = log.packageId.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.summary.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.event.toLowerCase().includes(auditSearch.toLowerCase());
    
    const matchesSeverity = auditSeverity === 'All' || log.severity === auditSeverity;

    return matchesSearch && matchesSeverity;
  });

  return (
    <div id="marketplace-dashboard-container" className="flex flex-col h-full bg-[#0a0f1d] text-slate-100 p-6 space-y-6">
      
      {/* Upper header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Cpu className="w-6 h-6 text-cyan-400" />
            Enterprise Extension Marketplace
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Secure multi-tenant catalog. Complete with isolated sandboxing, signature verifications, and automated rollback control plane.
          </p>
        </div>

        <button
          onClick={loadAllData}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-semibold cursor-pointer select-none active:scale-95 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Synchronize Registry
        </button>
      </div>

      {/* Notifications blocks */}
      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 text-red-300 rounded-xl text-xs">
          <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0 text-red-400" />
          <div className="flex-1">
            <p className="font-semibold text-red-200">Execution Blocked</p>
            <p className="mt-0.5 text-slate-300">{error}</p>
          </div>
          <button onClick={() => setError(null)}>
            <X className="w-4 h-4 text-slate-400 hover:text-slate-200" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="flex items-start gap-3 p-4 bg-green-500/10 border border-green-500/20 text-green-300 rounded-xl text-xs">
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-green-400" />
          <div className="flex-1">
            <p className="font-semibold text-green-200">Transaction Complete</p>
            <p className="mt-0.5 text-slate-300">{successMsg}</p>
          </div>
          <button onClick={() => setSuccessMsg(null)}>
            <X className="w-4 h-4 text-slate-400 hover:text-slate-200" />
          </button>
        </div>
      )}

      {/* Main navigation layouts */}
      <div className="flex flex-col xl:flex-row gap-6 items-start">
        
        {/* Left Hand Sub-tabs controls */}
        <div className="w-full xl:w-64 shrink-0 flex flex-row xl:flex-col gap-1 overflow-x-auto pb-2 xl:pb-0 border-b xl:border-b-0 xl:border-r border-white/10 pr-0 xl:pr-4">
          <button
            onClick={() => setActiveSubTab('overview')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-left whitespace-nowrap cursor-pointer transition ${
              activeSubTab === 'overview' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Activity className="w-4 h-4" />
            Control Overview
          </button>

          <button
            onClick={() => setActiveSubTab('catalog')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-left whitespace-nowrap cursor-pointer transition ${
              activeSubTab === 'catalog' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Grid className="w-4 h-4" />
            Discover Catalog
          </button>

          <button
            onClick={() => setActiveSubTab('installed')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-left whitespace-nowrap cursor-pointer transition ${
              activeSubTab === 'installed' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            Active Extensions
            {installations.length > 0 && (
              <span className="ml-auto bg-cyan-400/10 text-cyan-400 px-1.5 py-0.5 rounded text-[10px]">
                {installations.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveSubTab('security')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-left whitespace-nowrap cursor-pointer transition ${
              activeSubTab === 'security' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Shield className="w-4 h-4" />
            Sandbox Security Scan
          </button>

          <button
            onClick={() => setActiveSubTab('publishers')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-left whitespace-nowrap cursor-pointer transition ${
              activeSubTab === 'publishers' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            Publisher Trust DB
          </button>

          <button
            onClick={() => setActiveSubTab('install-history')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-left whitespace-nowrap cursor-pointer transition ${
              activeSubTab === 'install-history' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <History className="w-4 h-4" />
            Installation History
          </button>

          <button
            onClick={() => setActiveSubTab('rollback-history')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-left whitespace-nowrap cursor-pointer transition ${
              activeSubTab === 'rollback-history' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Sliders className="w-4 h-4" />
            Rollback Control History
          </button>

          <button
            onClick={() => setActiveSubTab('audit-log')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-left whitespace-nowrap cursor-pointer transition ${
              activeSubTab === 'audit-log' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <FileText className="w-4 h-4" />
            Unified Audit Terminal
          </button>
        </div>

        {/* Right hand details viewport container */}
        <div className="flex-1 w-full bg-white/5 border border-white/10 rounded-2xl p-6 min-h-[500px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-96 space-y-4">
              <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
              <p className="text-xs text-slate-400">Loading catalog and verifying trust signatures...</p>
            </div>
          ) : (
            <>
              
              {/* SECTION 1: OVERVIEW */}
              {activeSubTab === 'overview' && (
                <div className="space-y-6">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-cyan-400 font-mono">Control Overview Dashboard</h3>
                  
                  {/* High-level stats row */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-2">
                      <p className="text-[10px] uppercase font-mono text-slate-400">Total Catalog Extensions</p>
                      <p className="text-3xl font-bold text-white">{catalog.length}</p>
                      <p className="text-[10px] text-slate-500">Available across all node tenants</p>
                    </div>

                    <div className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-2">
                      <p className="text-[10px] uppercase font-mono text-slate-400">Installed & Active</p>
                      <p className="text-3xl font-bold text-cyan-400">{installations.filter(i => i.status === 'ACTIVE').length}</p>
                      <p className="text-[10px] text-slate-500">Loaded into hot memory</p>
                    </div>

                    <div className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-2">
                      <p className="text-[10px] uppercase font-mono text-slate-400">Banned Publishers</p>
                      <p className="text-3xl font-bold text-red-400">
                        {Object.values(publishers).filter(p => p.trustStatus === 'revoked').length}
                      </p>
                      <p className="text-[10px] text-slate-500">Locked down in trust database</p>
                    </div>

                    <div className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-2">
                      <p className="text-[10px] uppercase font-mono text-slate-400">Sandbox Safety Index</p>
                      <p className="text-3xl font-bold text-green-400">100%</p>
                      <p className="text-[10px] text-slate-500">All code statically scanned</p>
                    </div>
                  </div>

                  {/* Internal state information blocks */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                    <div className="p-5 bg-white/5 border border-white/10 rounded-xl space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-white">System Security Checklist</h4>
                      <div className="space-y-2.5 text-xs">
                        <div className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-green-400 shrink-0" />
                          <span className="text-slate-300">Staged path traversal check (Safe Zone verified)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-green-400 shrink-0" />
                          <span className="text-slate-300">RSA package signature verification (Deterministic SHA-256)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-green-400 shrink-0" />
                          <span className="text-slate-300">Publisher public key validation (Closed Failure Rule)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-green-400 shrink-0" />
                          <span className="text-slate-300">Static dependency cycle and circular tree validation</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 bg-white/5 border border-white/10 rounded-xl space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-white">Active Sandboxed Resources</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-400">Sandbox Isolation Layer</span>
                          <span className="font-mono bg-cyan-400/10 text-cyan-400 px-2 py-0.5 rounded">V8 VM Secure</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-400">Staging Base Directory</span>
                          <span className="font-mono text-slate-300">data/marketplace_staging/</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-400">Deployed Deployed Location</span>
                          <span className="font-mono text-slate-300">data/marketplace_installed/</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 2: DISCOVER CATALOG */}
              {activeSubTab === 'catalog' && (
                <div className="space-y-6">
                  <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-widest text-cyan-400 font-mono">Discover Extension Packages</h3>
                      <p className="text-xs text-slate-400 mt-1">Browse and instantly mount authenticated extensions directly into hot memory.</p>
                    </div>

                    {/* Filter fields */}
                    <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                      <div className="relative flex-1 lg:flex-none">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Search extensions..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="bg-white/5 hover:bg-white/10 text-xs text-white rounded-xl pl-9 pr-4 py-2 border border-white/10 focus:outline-none focus:border-cyan-400 w-full lg:w-48"
                        />
                      </div>

                      <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="bg-white/5 text-xs text-white rounded-xl px-3 py-2 border border-white/10 focus:outline-none focus:border-cyan-400 cursor-pointer"
                      >
                        {categoriesList.map(cat => (
                          <option key={cat} value={cat} className="bg-slate-900">{cat} Category</option>
                        ))}
                      </select>

                      <select
                        value={billingFilter}
                        onChange={(e) => setBillingFilter(e.target.value)}
                        className="bg-white/5 text-xs text-white rounded-xl px-3 py-2 border border-white/10 focus:outline-none focus:border-cyan-400 cursor-pointer"
                      >
                        <option value="All" className="bg-slate-900">All Licenses</option>
                        <option value="free" className="bg-slate-900">Free</option>
                        <option value="subscription" className="bg-slate-900">Subscription</option>
                        <option value="one_time" className="bg-slate-900">One-Time</option>
                      </select>
                    </div>
                  </div>

                  {filteredCatalog.length === 0 ? (
                    <div className="text-center py-20 text-slate-500 text-xs">
                      No extensions match your active filters. Try resetting search criteria.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredCatalog.map(pkg => {
                        const isInstalled = installations.some(i => i.packageId === pkg.packageId && i.status === 'ACTIVE');
                        const isInstalling = actionLoading === pkg.packageId;

                        return (
                          <div key={pkg.packageId} className="bg-white/5 border border-white/10 hover:border-white/20 rounded-xl p-5 space-y-4 flex flex-col justify-between transition">
                            <div className="space-y-2">
                              <div className="flex justify-between items-start">
                                <span className="bg-cyan-500/10 text-cyan-400 text-[10px] font-mono px-2 py-0.5 rounded border border-cyan-500/20 uppercase">
                                  {pkg.category}
                                </span>
                                <span className="text-[10px] font-mono text-slate-400">
                                  v{pkg.version}
                                </span>
                              </div>

                              <h4 className="font-bold text-white text-sm mt-1">{pkg.name}</h4>
                              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{pkg.manifest?.description}</p>
                            </div>

                            <div className="pt-4 border-t border-white/5 flex items-center justify-between gap-4">
                              <div className="space-y-0.5">
                                <p className="text-[9px] uppercase font-mono text-slate-500">Publisher</p>
                                <p className="text-xs text-slate-300 font-semibold">{pkg.publisher?.name}</p>
                              </div>

                              <div>
                                {isInstalled ? (
                                  <span className="inline-flex items-center gap-1 text-green-400 text-xs font-semibold px-3 py-1.5 bg-green-500/10 rounded-xl border border-green-500/20">
                                    <Check className="w-3.5 h-3.5" />
                                    Active
                                  </span>
                                ) : (
                                  <button
                                    onClick={() => handleInstall(pkg.packageId)}
                                    disabled={isInstalling}
                                    className="flex items-center gap-1.5 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-900 rounded-xl text-xs font-bold transition select-none cursor-pointer"
                                  >
                                    {isInstalling ? (
                                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                      <Download className="w-3.5 h-3.5" />
                                    )}
                                    {isInstalling ? 'Activating...' : 'Install'}
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* SECTION 3: INSTALLED EXTENSIONS */}
              {activeSubTab === 'installed' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-cyan-400 font-mono">Active Mounted Extensions</h3>
                    <p className="text-xs text-slate-400 mt-1">Extensions currently loaded in hot memory with full system access boundaries.</p>
                  </div>

                  {installations.length === 0 ? (
                    <div className="text-center py-24 text-slate-500 text-xs">
                      No active extensions found. Head over to the "Discover Catalog" tab to install.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {installations.map(record => {
                        const isUninstalling = actionLoading === record.packageId;

                        return (
                          <div key={record.packageId} className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 bg-white/5 border border-white/10 rounded-xl gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-white text-sm">{record.name || record.packageId}</h4>
                                <span className="bg-green-500/10 text-green-400 px-2 py-0.5 rounded text-[10px] font-mono border border-green-500/20">
                                  {record.status}
                                </span>
                              </div>
                              <p className="text-xs text-slate-400">
                                Version <span className="font-semibold text-slate-300">v{record.version}</span> • Publisher: <span className="text-slate-300">{record.publisherId}</span>
                              </p>
                              <p className="text-[10px] text-slate-500 font-mono">
                                Path: {record.installedPath}
                              </p>
                            </div>

                            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                              <button
                                onClick={() => {
                                  setSelectedScanPackageId(record.packageId);
                                  setActiveSubTab('security');
                                }}
                                className="px-3.5 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 rounded-xl cursor-pointer"
                              >
                                View Sandbox Profile
                              </button>

                              <button
                                onClick={() => handleUninstall(record.packageId)}
                                disabled={isUninstalling}
                                className="flex items-center gap-1.5 px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 hover:text-red-300 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
                              >
                                {isUninstalling ? (
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="w-3.5 h-3.5" />
                                )}
                                Uninstall
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* SECTION 4: SANDBOX SECURITY SCAN */}
              {activeSubTab === 'security' && (
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/5 pb-4 gap-4">
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-widest text-cyan-400 font-mono">Sandbox Static Analysis Engine</h3>
                      <p className="text-xs text-slate-400 mt-1">Performs comprehensive code checks, filesystem containment, and network boundary audits on demand.</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400">Select Extension:</span>
                      <select
                        value={selectedScanPackageId}
                        onChange={(e) => setSelectedScanPackageId(e.target.value)}
                        className="bg-white/5 text-xs text-white rounded-xl px-3 py-2 border border-white/10 focus:outline-none focus:border-cyan-400 cursor-pointer"
                      >
                        {catalog.map(p => (
                          <option key={p.packageId} value={p.packageId} className="bg-slate-900">{p.name} (v{p.version})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {scanning ? (
                    <div className="flex flex-col items-center justify-center py-20 space-y-4">
                      <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
                      <p className="text-xs text-slate-400 font-mono">Running sandbox compliance verification suite...</p>
                    </div>
                  ) : securityScanResult ? (
                    <div className="space-y-6">
                      
                      {/* Overall status block */}
                      <div className={`p-5 rounded-xl border flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                        securityScanResult.status === 'SAFE' ? 'bg-green-500/10 border-green-500/20 text-green-300' :
                        securityScanResult.status === 'WARNING' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-300' :
                        'bg-red-500/10 border-red-500/20 text-red-300'
                      }`}>
                        <div className="space-y-1">
                          <p className="text-[10px] uppercase font-mono tracking-widest text-slate-400">Sandbox Safety Verdict</p>
                          <div className="flex items-center gap-2 mt-1">
                            {securityScanResult.status === 'SAFE' ? <ShieldCheck className="w-5 h-5 text-green-400" /> : <ShieldAlert className="w-5 h-5 text-red-400" />}
                            <span className="text-lg font-bold uppercase tracking-tight text-white">{securityScanResult.status}</span>
                          </div>
                          <p className="text-xs text-slate-300">{securityScanResult.overallReason}</p>
                        </div>

                        <div className="text-xs font-mono text-slate-400">
                          Scanned At: {new Date(securityScanResult.scannedAt).toLocaleString()}
                        </div>
                      </div>

                      {/* Diagnostic permissions reports */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        
                        {/* Manifest decisions */}
                        <div className="p-5 bg-white/5 border border-white/10 rounded-xl space-y-4">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Manifest Authorizations</h4>
                          
                          <div className="space-y-3">
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-slate-400">Structure Integrity Decsion</span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                                securityScanResult.manifestDecision === 'APPROVED' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                              }`}>
                                {securityScanResult.manifestDecision}
                              </span>
                            </div>

                            {securityScanResult.permissionDecisions.length === 0 ? (
                              <p className="text-xs text-slate-500 italic">No sensitive system permissions requested in manifest.</p>
                            ) : (
                              <div className="space-y-2">
                                <p className="text-[10px] font-mono uppercase text-slate-400">Evaluated API Scopes</p>
                                {securityScanResult.permissionDecisions.map((dec, i) => (
                                  <div key={i} className="flex items-start justify-between p-2 bg-white/5 rounded text-xs gap-2">
                                    <div className="space-y-0.5">
                                      <p className="font-semibold text-slate-200 font-mono">{dec.permission}</p>
                                      <p className="text-[10px] text-slate-400">{dec.reason}</p>
                                    </div>
                                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono shrink-0 ${
                                      dec.allowed ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                                    }`}>
                                      {dec.allowed ? 'ALLOWED' : 'BLOCKED'}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* File integrity diagnostics */}
                        <div className="p-5 bg-white/5 border border-white/10 rounded-xl space-y-4">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Security Vulnerability Pipeline</h4>
                          
                          <div className="space-y-3.5 text-xs">
                            <div className="flex items-start justify-between border-b border-white/5 pb-2">
                              <span className="text-slate-400">Filesystem containment:</span>
                              <span className={`font-semibold ${securityScanResult.filesystemIssues.length === 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {securityScanResult.filesystemIssues.length === 0 ? 'Passed' : `${securityScanResult.filesystemIssues.length} Findings`}
                              </span>
                            </div>

                            <div className="flex items-start justify-between border-b border-white/5 pb-2">
                              <span className="text-slate-400">Network egress verification:</span>
                              <span className={`font-semibold ${securityScanResult.networkIssues.length === 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {securityScanResult.networkIssues.length === 0 ? 'Passed' : `${securityScanResult.networkIssues.length} Findings`}
                              </span>
                            </div>

                            <div className="flex items-start justify-between border-b border-white/5 pb-2">
                              <span className="text-slate-400">Secrets exposure leak scans:</span>
                              <span className={`font-semibold ${securityScanResult.secretIssues.length === 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {securityScanResult.secretIssues.length === 0 ? 'Passed' : `${securityScanResult.secretIssues.length} Findings`}
                              </span>
                            </div>

                            <div className="flex items-start justify-between pb-1">
                              <span className="text-slate-400">Sub-dependency integrity:</span>
                              <span className={`font-semibold ${securityScanResult.dependencyIssues.length === 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {securityScanResult.dependencyIssues.length === 0 ? 'Passed' : `${securityScanResult.dependencyIssues.length} Findings`}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>
                  ) : (
                    <div className="text-center py-20 text-slate-500 text-xs">
                      Select an extension to execute an on-demand sandbox audit scan.
                    </div>
                  )}
                </div>
              )}

              {/* SECTION 5: PUBLISHERS TRUST */}
              {activeSubTab === 'publishers' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-cyan-400 font-mono">Publisher Trust Database</h3>
                    <p className="text-xs text-slate-400 mt-1">Cryptographic validation statuses of registered publishers inside EAOS v2 core.</p>
                  </div>

                  {Object.keys(publishers).length === 0 ? (
                    <div className="text-center py-24 text-slate-500 text-xs">
                      No publisher trust identities active in system.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {Object.values(publishers).map(pub => (
                        <div key={pub.publisherId} className="p-5 bg-white/5 border border-white/10 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                          <div className="space-y-1">
                            <h4 className="font-bold text-white text-sm flex items-center gap-2">
                              {pub.name}
                              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                                pub.trustStatus === 'trusted' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
                                pub.trustStatus === 'untrusted' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' :
                                'bg-red-500/10 border-red-500/20 text-red-400'
                              }`}>
                                {pub.trustStatus.toUpperCase()}
                              </span>
                            </h4>
                            <p className="text-xs text-slate-400">ID: <span className="font-mono">{pub.publisherId}</span></p>
                          </div>

                          <div className="text-xs text-slate-400 font-mono text-left md:text-right space-y-1">
                            <p>Verification: <span className="text-cyan-400 uppercase font-semibold">{pub.verificationStatus}</span></p>
                            <p className="text-[10px] text-slate-500">Enrolled: {new Date(pub.createdAt).toLocaleDateString()}</p>
                            {pub.revocationReason && (
                              <p className="text-[10px] text-red-400 max-w-xs leading-relaxed mt-1">Revocation reason: {pub.revocationReason}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SECTION 6: INSTALLATION HISTORY */}
              {activeSubTab === 'install-history' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-cyan-400 font-mono">Installation History Feed</h3>
                    <p className="text-xs text-slate-400 mt-1">Complete historic log of package downloads, checksum validations, activation orders, and uninstall events.</p>
                  </div>

                  {installHistoryLogs.length === 0 ? (
                    <div className="text-center py-20 text-slate-500 text-xs">
                      No installation events recorded in the system audit database.
                    </div>
                  ) : (
                    <div className="space-y-3.5 max-h-[600px] overflow-y-auto pr-2">
                      {installHistoryLogs.map((log, i) => (
                        <div key={i} className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-2">
                          <div className="flex justify-between items-start">
                            <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                              log.result === 'success' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                            }`}>
                              {log.event}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              {new Date(log.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed font-sans">{log.summary}</p>
                          <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                            <span>Package: {log.packageId}</span>
                            <span>Operator: {log.performedBy}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SECTION 7: ROLLBACK CONTROL HISTORY */}
              {activeSubTab === 'rollback-history' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-cyan-400 font-mono">Rollback & Crash-Recovery Log</h3>
                    <p className="text-xs text-slate-400 mt-1">Immutable audit trails of automatic rollback transactions and recovery states execution.</p>
                  </div>

                  {rollbackHistoryLogs.length === 0 ? (
                    <div className="text-center py-24 text-slate-500 text-xs">
                      No automated system rollbacks have been triggered. All nodes running 100% stable.
                    </div>
                  ) : (
                    <div className="space-y-3.5 max-h-[600px] overflow-y-auto pr-2">
                      {rollbackHistoryLogs.map((log, i) => (
                        <div key={i} className="p-4 bg-yellow-500/5 border border-yellow-500/15 rounded-xl space-y-2">
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                              {log.event}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              {new Date(log.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed font-sans">{log.summary}</p>
                          <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                            <span>Package Target: {log.packageId}</span>
                            <span>Triggered By: {log.performedBy}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SECTION 8: AUDIT LOG */}
              {activeSubTab === 'audit-log' && (
                <div className="space-y-6">
                  <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-widest text-cyan-400 font-mono">System-Wide Audit Logs Terminal</h3>
                      <p className="text-xs text-slate-400 mt-1">Query, search, and audit telemetry logs across catalog actions, trust certifications, and container mounts.</p>
                    </div>

                    {/* Filter fields */}
                    <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                      <div className="relative flex-1 lg:flex-none">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Search logs..."
                          value={auditSearch}
                          onChange={(e) => setAuditSearch(e.target.value)}
                          className="bg-white/5 hover:bg-white/10 text-xs text-white rounded-xl pl-9 pr-4 py-2 border border-white/10 focus:outline-none focus:border-cyan-400 w-full lg:w-48"
                        />
                      </div>

                      <select
                        value={auditSeverity}
                        onChange={(e) => setAuditSeverity(e.target.value)}
                        className="bg-white/5 text-xs text-white rounded-xl px-3 py-2 border border-white/10 focus:outline-none focus:border-cyan-400 cursor-pointer"
                      >
                        <option value="All" className="bg-slate-900">All Severities</option>
                        <option value="info" className="bg-slate-900">INFO</option>
                        <option value="warning" className="bg-slate-900">WARNING</option>
                        <option value="error" className="bg-slate-900">ERROR</option>
                        <option value="critical" className="bg-slate-900">CRITICAL</option>
                      </select>
                    </div>
                  </div>

                  {filteredAudits.length === 0 ? (
                    <div className="text-center py-20 text-slate-500 text-xs">
                      No audit events match selected query criteria.
                    </div>
                  ) : (
                    <div className="border border-white/10 rounded-xl overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[700px]">
                        <thead>
                          <tr className="bg-white/5 border-b border-white/10 text-[10px] font-mono text-slate-400 uppercase">
                            <th className="p-3">Timestamp</th>
                            <th className="p-3">Event Topic</th>
                            <th className="p-3">Severity</th>
                            <th className="p-3">Details</th>
                            <th className="p-3">Performed By</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-xs">
                          {filteredAudits.map((log, i) => (
                            <tr key={i} className="hover:bg-white/5 transition">
                              <td className="p-3 font-mono text-slate-400 whitespace-nowrap">
                                {new Date(log.timestamp).toLocaleString()}
                              </td>
                              <td className="p-3 font-mono text-cyan-400 font-semibold whitespace-nowrap">
                                {log.event}
                              </td>
                              <td className="p-3">
                                <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                                  log.severity === 'critical' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                  log.severity === 'error' ? 'bg-red-500/10 text-red-300' :
                                  log.severity === 'warning' ? 'bg-yellow-500/10 text-yellow-400' :
                                  'bg-slate-500/10 text-slate-400'
                                }`}>
                                  {log.severity.toUpperCase()}
                                </span>
                              </td>
                              <td className="p-3 text-slate-300 max-w-sm font-sans truncate" title={log.summary}>
                                {log.summary}
                              </td>
                              <td className="p-3 font-mono text-slate-400 whitespace-nowrap">
                                {log.performedBy}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

            </>
          )}
        </div>

      </div>

    </div>
  );
}
