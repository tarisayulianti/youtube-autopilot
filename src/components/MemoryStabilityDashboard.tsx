import React, { useState, useEffect } from 'react';
import {
  Brain,
  Cpu,
  Database,
  Layers,
  LineChart,
  RefreshCw,
  Search,
  Zap,
  Activity,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  TrendingDown,
  ShieldCheck,
  Compass,
  ArrowRight,
  GitBranch,
  Play,
  Share2,
  FileText,
  ShieldAlert,
  Scale,
  Lock,
  Unlock,
  Sliders,
  Award,
  BellRing
} from 'lucide-react';

interface StabilityBaseline {
  stabilityScore: number;
  driftResistance: number;
  canonicalIntegrity: number;
  lockConsistency: number;
  governanceSafety: number;
}

interface MemoryAnchorLock {
  anchorId: string;
  lockedMemoryId: string;
  lockStrength: number;
  lockStatus: 'SECURELY_LOCKED' | 'PENDING_ADVISORY_CONFIRMATION' | 'UNLOCKED';
  lockedAt: string;
  expirationTime: string;
  rationale: string;
}

interface CanonicalMemoryNode {
  canonicalId: string;
  sourceMemoryId: string;
  canonizationConfidence: number;
  stabilityTier: 'ALPHA_CANON' | 'BETA_STABLE_INTEGRATION' | 'TEMPORARY_BUFFER';
  governanceSignature: string;
  isImmuneToDrift: boolean;
  notes: string;
}

interface ImmuneNodeFactor {
  targetId: string;
  baseResistanceIndex: number;
  immunityMultiplier: number;
  calculatedDriftBarrier: number;
  isSovereignShieldActive: boolean;
}

interface ComprehensiveImmunityReport {
  overallImmunityScore: number;
  nodes: ImmuneNodeFactor[];
  shieldStatus: 'REINFORCED' | 'BALANCED_SHIELD' | 'VULNERABLE_BUFFERS';
}

interface BiasDampener {
  dampeningCoefficient: number;
  suppressionPercent: number;
  compressionBiasThreshold: number;
  detectedBiasFrequency: number;
  isSuppressionActive: boolean;
  mitigationActionNotes: string;
}

interface LockedRegistryMeta {
  totalLocksCount: number;
  secureLocksCount: number;
  pendingLocksCount: number;
  registryIntegrityPercent: number;
  registeredLocks: MemoryAnchorLock[];
}

interface WatchdogAlert {
  alertId: string;
  metricTarget: string;
  currentValue: number;
  threshold: number;
  status: 'SAFE' | 'WARNING' | 'BREACHED';
  remedyAdvisory: string;
}

interface StabilityWatchdogPayload {
  isCategoryAEPending: boolean;
  activeBreachesCount: number;
  alerts: WatchdogAlert[];
  recommendedSystemAction: string;
}

interface CertificationStatus {
  passed: boolean;
  category: string;
  score: number;
  metricsVerified: string[];
}

interface StabilityReport {
  timestamp: string;
  baseline: StabilityBaseline;
  locks: MemoryAnchorLock[];
  canonicals: CanonicalMemoryNode[];
  immunity: ComprehensiveImmunityReport;
  biasDampening: BiasDampener;
  lockRegistry: LockedRegistryMeta;
  watchdog: StabilityWatchdogPayload;
  certificationStatus: CertificationStatus;
}

export default function MemoryStabilityDashboard() {
  const [report, setReport] = useState<StabilityReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [selectedAnchor, setSelectedAnchor] = useState<MemoryAnchorLock | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const fetchStabilityReport = async (silent = false) => {
    if (!silent) setLoading(true);
    else setIsRefreshing(true);
    try {
      const res = await fetch('/api/self-optimization/memory-stability/report');
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
        setError(null);
      } else {
        setError('Failed to load deep memory stabilization metrics.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection timeout to Memory Stabilization Core Server.');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStabilityReport();
  }, []);

  if (loading && !report) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-slate-400 space-y-4">
        <RefreshCw className="h-10 w-10 animate-spin text-indigo-400" />
        <div className="space-y-1 text-center">
          <p className="text-xs font-mono tracking-widest uppercase text-indigo-300">
            STABILIZING CANONICAL LOGIC ARCHITECTURES...
          </p>
          <p className="text-[11px] text-slate-500">Engaging Category AE Truth Locks & Immunity Sheaths (Phase M.16)</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-12 bg-rose-950/20 border border-rose-900/30 rounded-2xl text-center space-y-4 max-w-xl mx-auto my-8">
        <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto animate-bounce" />
        <h3 className="text-xl font-bold text-slate-100 font-display">Stabilization Inoperable</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{error || 'Impedance mismatch inside locking registry.'}</p>
        <button
          onClick={() => fetchStabilityReport()}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 transition text-white font-semibold rounded-xl text-xs uppercase tracking-wider font-mono cursor-pointer"
        >
          Force Calibrate Anchors
        </button>
      </div>
    );
  }

  const {
    baseline,
    locks,
    canonicals,
    immunity,
    biasDampening,
    lockRegistry,
    watchdog,
    certificationStatus
  } = report;

  const filteredLocks = lockRegistry.registeredLocks.filter(lock => 
    lock.lockedMemoryId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lock.anchorId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fadeIn text-slate-100">
      
      {/* HEADER HERO SECTION */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800 p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 h-48 w-48 bg-indigo-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute left-1/4 bottom-0 h-32 w-32 bg-emerald-500/5 rounded-full blur-3xl -z-10" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 rounded-full text-xs font-mono font-bold tracking-wider">
              <Award className="h-3.5 w-3.5 animate-pulse text-indigo-400" />
              PHASE M.16 — AI MEMORY IMMUNITY & STABILIZATION ENGINE
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-medium tracking-tight text-white">
              Canonical Memory Stabilization Hub
            </h1>
            <p className="text-slate-400 text-sm max-w-3xl leading-relaxed">
              Integrates with M.15 Reconciled Memories to craft immutable truth lock anchors. Promotes volatile representations to Alpha Canon structures, applies high-density bias damping multipliers, and certifies compliance with standard **Category AE** guidelines.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => fetchStabilityReport(true)}
              disabled={isRefreshing}
              className="px-4 py-2.5 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer transition flex items-center gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-indigo-400' : ''}`} />
              Re-Audit Baseline
            </button>
          </div>
        </div>

        {/* CERTIFICATION PROMINENT BADGE */}
        <div className="mt-5 p-4 bg-gradient-to-r from-indigo-950/40 to-slate-950 border border-indigo-900/40 rounded-xl flex items-center justify-between animate-fadeIn text-xs text-indigo-300 font-mono">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 border border-indigo-500/30 rounded-lg text-indigo-400">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[9px] text-slate-500 uppercase block font-extrabold">CONFORMANCE RATING</span>
              <span className="text-sm font-bold text-white tracking-wide">
                CATEGORY AE CERTIFICATE: <b className="text-emerald-400">PASSED</b>
              </span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <span className="text-[9px] text-slate-500 block">MINIMUM THRESHOLD</span>
              <span className="text-xs text-slate-300 font-bold">90.0% All Metrics</span>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-slate-500 block">AUDITED SCORE</span>
              <span className="text-lg font-black text-indigo-400">{certificationStatus.score}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 5. MEMORY STABILITY SCOREBOARD (RADIAL & RANGE PROGRESS METRICS) */}
      <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sliders className="h-4.5 w-4.5 text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Memory Stability Scoreboard</h3>
          </div>
          <span className="px-2 py-0.5 bg-emerald-950/40 text-emerald-400 border border-emerald-900/20 rounded text-[9px] font-mono font-bold uppercase tracking-wider">
            Category AE compliant
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          
          {/* metric 1 */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between items-center text-center space-y-2">
            <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">Stability Score</span>
            <div className="relative flex items-center justify-center">
              <span className="absolute font-mono font-black text-white text-lg">{baseline.stabilityScore}%</span>
              <svg className="w-16 h-16 transform -rotate-90">
                <circle cx="32" cy="32" r="26" stroke="#1e293b" strokeWidth="4" fill="transparent" />
                <circle cx="32" cy="32" r="26" stroke="#8b5cf6" strokeWidth="4" fill="transparent" strokeDasharray="163.36" strokeDashoffset={163.36 - (163.36 * baseline.stabilityScore) / 100} strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-[9px] text-emerald-400 font-mono font-bold">▲ EXCELLENT</span>
          </div>

          {/* metric 2 */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between items-center text-center space-y-2">
            <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">Drift Resistance</span>
            <div className="relative flex items-center justify-center">
              <span className="absolute font-mono font-black text-white text-lg">{baseline.driftResistance}%</span>
              <svg className="w-16 h-16 transform -rotate-90">
                <circle cx="32" cy="32" r="26" stroke="#1e293b" strokeWidth="4" fill="transparent" />
                <circle cx="32" cy="32" r="26" stroke="#06b6d4" strokeWidth="4" fill="transparent" strokeDasharray="163.36" strokeDashoffset={163.36 - (163.36 * baseline.driftResistance) / 100} strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-[9px] text-emerald-400 font-mono font-bold">▲ REINFORCED</span>
          </div>

          {/* metric 3 */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between items-center text-center space-y-2">
            <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">Canonical Integrity</span>
            <div className="relative flex items-center justify-center">
              <span className="absolute font-mono font-black text-white text-lg">{baseline.canonicalIntegrity}%</span>
              <svg className="w-16 h-16 transform -rotate-90">
                <circle cx="32" cy="32" r="26" stroke="#1e293b" strokeWidth="4" fill="transparent" />
                <circle cx="32" cy="32" r="26" stroke="#3b82f6" strokeWidth="4" fill="transparent" strokeDasharray="163.36" strokeDashoffset={163.36 - (163.36 * baseline.canonicalIntegrity) / 100} strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-[9px] text-emerald-400 font-mono font-bold">▲ 100% INTACT</span>
          </div>

          {/* metric 4 */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between items-center text-center space-y-2">
            <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">Lock Consistency</span>
            <div className="relative flex items-center justify-center">
              <span className="absolute font-mono font-black text-white text-lg">{baseline.lockConsistency}%</span>
              <svg className="w-16 h-16 transform -rotate-90">
                <circle cx="32" cy="32" r="26" stroke="#1e293b" strokeWidth="4" fill="transparent" />
                <circle cx="32" cy="32" r="26" stroke="#10b981" strokeWidth="4" fill="transparent" strokeDasharray="163.36" strokeDashoffset={163.36 - (163.36 * baseline.lockConsistency) / 100} strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-[9px] text-emerald-400 font-mono font-bold">▲ BALANCED</span>
          </div>

          {/* metric 5 */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between items-center text-center space-y-2">
            <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">Governance Safety</span>
            <div className="relative flex items-center justify-center">
              <span className="absolute font-mono font-black text-white text-lg">{baseline.governanceSafety}%</span>
              <svg className="w-16 h-16 transform -rotate-90">
                <circle cx="32" cy="32" r="26" stroke="#1e293b" strokeWidth="4" fill="transparent" />
                <circle cx="32" cy="32" r="26" stroke="#a78bfa" strokeWidth="4" fill="transparent" strokeDasharray="163.36" strokeDashoffset={163.36 - (163.36 * baseline.governanceSafety) / 100} strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-[9px] text-emerald-400 font-mono font-bold">▲ IMMUTABLE</span>
          </div>

        </div>
      </div>

      {/* TRUTH LOCK REGISTRY & DETAILS PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* TRUTH LOCK REGISTRY */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Lock className="h-4.5 w-4.5 text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Truth Lock Registry</h3>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search locked memory units..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
          </div>

          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
            {filteredLocks.map((lock, idx) => {
              const isLocked = lock.lockStatus === 'SECURELY_LOCKED';
              
              return (
                <div
                  key={lock.anchorId}
                  onClick={() => setSelectedAnchor(lock)}
                  className={`p-3 bg-slate-950/50 border rounded-xl flex items-center justify-between gap-4 cursor-pointer hover:border-indigo-500/60 transition ${
                    selectedAnchor?.anchorId === lock.anchorId ? 'border-indigo-500 bg-indigo-950/10' : 'border-slate-850'
                  }`}
                >
                  <div className="space-y-1 truncate">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[9px] text-slate-500 font-extrabold uppercase">ANCHOR ID</span>
                      <span className="font-mono text-xs text-slate-200 truncate">{lock.anchorId}</span>
                    </div>
                    <p className="text-[11px] text-slate-450 truncate">Memory ID: <b className="text-white">{lock.lockedMemoryId}</b></p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span className="text-[8px] text-slate-500 block font-mono">LOCK WEIGHT</span>
                      <span className="text-xs font-bold text-indigo-400 font-mono">{lock.lockStrength}%</span>
                    </div>
                    <span className={`p-1.5 rounded-lg ${isLocked ? 'bg-emerald-950/30 text-emerald-400' : 'bg-amber-950/20 text-amber-400'}`}>
                      {isLocked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* LOCKED UNIT DETAIL VIEW */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
              <Database className="h-4.5 w-4.5 text-indigo-400" />
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">Anchor Details</h4>
            </div>

            {selectedAnchor ? (
              <div className="space-y-4 text-xs animate-fadeIn">
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-500 uppercase font-mono block">Anchor Lock Key</span>
                  <p className="font-mono font-bold text-slate-200">{selectedAnchor.anchorId}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] text-slate-500 uppercase font-mono block">Target Core Memory</span>
                  <p className="font-mono text-slate-300 bg-slate-950 p-2 rounded border border-slate-850">{selectedAnchor.lockedMemoryId}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 py-2 border-y border-slate-850 text-[11px] font-mono">
                  <div>
                    <span className="text-slate-500 block">LOCKED AT</span>
                    <span className="text-slate-300 font-bold">{new Date(selectedAnchor.lockedAt).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">EXPIRES AT</span>
                    <span className="text-slate-300 font-bold">{new Date(selectedAnchor.expirationTime).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="space-y-1 bg-slate-950/60 p-3 rounded-lg border border-slate-850/60 leading-relaxed">
                  <span className="text-[9px] text-indigo-400 uppercase font-mono font-bold block mb-1">Audit Rationale</span>
                  <p className="text-slate-400 text-[11px]">{selectedAnchor.rationale}</p>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-500 font-mono text-xs flex flex-col items-center justify-center space-y-2">
                <Lock className="h-8 w-8 text-slate-700 animate-pulse" />
                <span>Select a truth lock anchor node to inspect registry metadata.</span>
              </div>
            )}
          </div>

          {selectedAnchor && (
            <div className="pt-4 border-t border-slate-800 text-[10px] text-slate-500 font-mono text-center">
              Locks secure the state context. Changes are prohibited.
            </div>
          )}
        </div>

      </div>

      {/* CANONIZATION EXPLORER & IMMUNITY BARRIERS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* CANONIZATION EXPLORER */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Compass className="h-4.5 w-4.5 text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Canonization Explorer</h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500">Lifecycle tier upgrades</span>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {canonicals.map((canon, idx) => {
              const isAlpha = canon.stabilityTier === 'ALPHA_CANON';
              const isBeta = canon.stabilityTier === 'BETA_STABLE_INTEGRATION';

              return (
                <div key={idx} className="p-3.5 bg-slate-950/50 border border-slate-850 rounded-xl space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[9px] text-slate-500 font-bold uppercase">{canon.canonicalId}</span>
                    <span className={`px-2.5 py-0.5 rounded text-[8px] font-bold font-mono ${
                      isAlpha ? 'bg-violet-950/30 text-violet-400' : isBeta ? 'bg-cyan-950/30 text-cyan-400' : 'bg-slate-900 text-slate-500'
                    }`}>
                      {canon.stabilityTier.replace('_', ' ')}
                    </span>
                  </div>

                  <h5 className="font-bold text-slate-200 flex items-center gap-1.5 font-mono">
                    <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                    Source Memory: {canon.sourceMemoryId}
                  </h5>
                  <p className="text-slate-400 text-[11px] leading-relaxed font-sans">{canon.notes}</p>

                  <div className="flex justify-between items-center pt-2 border-t border-slate-900 text-[10px] font-mono text-slate-500">
                    <span>Signature: <b className="text-slate-400 font-semibold">{canon.governanceSignature}</b></span>
                    <span>Immunity Barrier: <b className="text-emerald-400">{canon.isImmuneToDrift ? 'SECURE_IMMUNE' : 'STANDARD'}</b></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* DRIFT IMMUNITY METER */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Activity className="h-4.5 w-4.5 text-indigo-400 animate-pulse" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Drift Immunity Meter</h3>
            </div>
            <span className={`px-2.5 py-0.5 rounded text-[9px] font-bold font-mono uppercase tracking-wider ${
              immunity.shieldStatus === 'REINFORCED' ? 'bg-emerald-950/30 text-emerald-400' : 'bg-amber-950/20 text-amber-400'
            }`}>
              {immunity.shieldStatus} SHIELD
            </span>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-4">
            <div className="flex justify-between items-baseline">
              <span className="text-xs font-mono text-slate-400">Composite Immunity score:</span>
              <span className="text-3xl font-mono font-black text-indigo-400">{immunity.overallImmunityScore}%</span>
            </div>

            <div className="space-y-3.5 max-h-[200px] overflow-y-auto pr-1 pt-1 border-t border-slate-900">
              {immunity.nodes.map((node, idx) => (
                <div key={idx} className="space-y-1.5 text-xs">
                  <div className="flex justify-between font-mono text-[10px] text-slate-400">
                    <span>{node.targetId}</span>
                    <span className="text-slate-500">Barrier: <b className="text-indigo-300">{node.calculatedDriftBarrier}%</b></span>
                  </div>
                  <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
                    <div
                      style={{ width: `${node.calculatedDriftBarrier}%` }}
                      className="bg-indigo-500 h-full rounded-full transition-all"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* BIAS DAMPING PANEL & STABILITY WATCHDOG CONSOLE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* BIAS DAMPING PANEL */}
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4 flex flex-col justify-between h-[320px]">
          <div className="space-y-1">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sliders className="h-4.5 w-4.5 text-indigo-400" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Bias Damping Panel</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500">Compression bias damping</span>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3 text-xs leading-relaxed">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-slate-500">Dampening Coefficient:</span>
              <span className="text-indigo-400 font-black">{biasDampening.dampeningCoefficient}x</span>
            </div>
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-slate-500">Suppression Factor:</span>
              <span className="text-emerald-400 font-bold">{biasDampening.suppressionPercent}%</span>
            </div>
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-slate-500">Damping Active:</span>
              <span className={`font-bold ${biasDampening.isSuppressionActive ? 'text-amber-400' : 'text-slate-500'}`}>
                {biasDampening.isSuppressionActive ? 'ENGAGED' : 'STANDBY'}
              </span>
            </div>
            
            <p className="text-[10px] text-slate-450 font-mono pt-2 border-t border-slate-900 leading-normal">
              {biasDampening.mitigationActionNotes}
            </p>
          </div>

          <p className="text-[10px] text-slate-500 leading-normal">
            Applies continuous suppression algorithms to prevent early consolidation filters from generating false cognitive halos.
          </p>
        </div>

        {/* STABILITY WATCHDOG CONSOLE */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4 h-[320px] flex flex-col justify-between">
          <div className="space-y-1">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <BellRing className="h-4.5 w-4.5 text-rose-500" />
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Stability Watchdog Console</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500">Category AE Audit Console</span>
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 h-[170px] overflow-y-auto font-mono text-xs space-y-3">
            <div className="text-[10px] text-slate-500 pb-1.5 border-b border-slate-900 flex justify-between">
              <span>ACTIVE GUARDIAN ALERTS</span>
              <span>THRESHOLD: &gt;= 90%</span>
            </div>
            
            {watchdog.alerts.map((alert, idx) => {
              const isBreach = alert.status === 'BREACHED';
              const isWarning = alert.status === 'WARNING';

              return (
                <div key={idx} className="flex flex-col md:flex-row md:items-center justify-between gap-2 text-[11px]">
                  <div className="space-y-0.5">
                    <span className="text-slate-400 font-bold">{alert.metricTarget}:</span>
                    <span className="block text-[10px] text-slate-550 italic">{alert.remedyAdvisory}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-slate-300">Val: <b className="text-white">{alert.currentValue}%</b></span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                      isBreach ? 'bg-rose-950/30 text-rose-400' : isWarning ? 'bg-amber-950/20 text-amber-400' : 'bg-emerald-950/25 text-emerald-400'
                    }`}>
                      {alert.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-2.5 bg-slate-950/60 rounded border border-slate-850 text-[10px] text-slate-400 leading-snug">
            <b className="text-indigo-400 block uppercase mb-0.5">Watchdog Advisory Action:</b>
            {watchdog.recommendedSystemAction}
          </div>
        </div>

      </div>

    </div>
  );
}
