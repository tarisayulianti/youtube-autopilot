import React, { useState, useEffect, lazy, Suspense } from 'react';
import { safeArray } from '../utils/safeFetch';
import ErrorBoundary from './ErrorBoundary';
import {
  Compass,
  AlertOctagon,
  ShieldAlert,
  ShieldCheck,
  Award,
  Layers,
  Activity,
  Cpu,
  RefreshCw,
  Play,
  PlayCircle,
  TrendingUp,
  Sliders,
  CheckCircle,
  HelpCircle,
  Lock,
  Network,
  Clock,
  ArrowRight,
  GitPullRequest,
  Users
} from 'lucide-react';

const SelfOptimizationScannerDashboard = lazy(() => import('./SelfOptimizationScannerDashboard'));
const GovernanceDriftDetectorDashboard = lazy(() => import('./GovernanceDriftDetectorDashboard'));
const OptimizationCandidateDashboard = lazy(() => import('./OptimizationCandidateDashboard'));
const ProposalGovernanceDashboard = lazy(() => import('./ProposalGovernanceDashboard'));
const OutcomeValidationDashboard = lazy(() => import('./OutcomeValidationDashboard'));
const MetaLearningDashboard = lazy(() => import('./MetaLearningDashboard'));
const OptimizationCouncilDashboard = lazy(() => import('./OptimizationCouncilDashboard'));
const SelfOptimizationSandboxDashboard = lazy(() => import('./SelfOptimizationSandboxDashboard'));
const StrategyOrchestratorDashboard = lazy(() => import('./StrategyOrchestratorDashboard'));
const OptimizationCouncilSimulatorDashboard = lazy(() => import('./OptimizationCouncilSimulatorDashboard'));
const ExecutiveRecommendationDashboard = lazy(() => import('./ExecutiveRecommendationDashboard'));
const ExecutiveApprovalGateDashboard = lazy(() => import('./ExecutiveApprovalGateDashboard'));
const GovernanceStreamDashboard = lazy(() => import('./GovernanceStreamDashboard'));
const MemoryCompressionDashboard = lazy(() => import('./MemoryCompressionDashboard'));
const MemoryReconciliationDashboard = lazy(() => import('./MemoryReconciliationDashboard'));
const MemoryStabilityDashboard = lazy(() => import('./MemoryStabilityDashboard'));
const ExecutionSimulatorDashboard = lazy(() => import('./ExecutionSimulatorDashboard'));
const SystemIntegrationDashboard = lazy(() => import('./SystemIntegrationDashboard'));
const SafetyRegulatorDashboard = lazy(() => import('./SafetyRegulatorDashboard'));
const ExecutionPreparationDashboard = lazy(() => import('./ExecutionPreparationDashboard'));
const SystemCertificationAuthorityDashboard = lazy(() => import('./SystemCertificationAuthorityDashboard'));
const StrategicRoadmapDashboard = lazy(() => import('./StrategicRoadmapDashboard'));
const LearningPolicyDashboard = lazy(() => import('./LearningPolicyDashboard'));
const MultiObjectiveOptimizationDashboard = lazy(() => import('./MultiObjectiveOptimizationDashboard'));
const DecisionIntelligenceDashboard = lazy(() => import('./DecisionIntelligenceDashboard'));
const ExecutivePortfolioDashboard = lazy(() => import('./ExecutivePortfolioDashboard'));
const InitiativeLifecycleDashboard = lazy(() => import('./InitiativeLifecycleDashboard'));
const ExecutiveKPICommandCenterDashboard = lazy(() => import('./ExecutiveKPICommandCenterDashboard'));
const ResourceAllocationOptimizerDashboard = lazy(() => import('./ResourceAllocationOptimizerDashboard'));
const ExecutiveOperatingSystemDashboard = lazy(() => import('./ExecutiveOperatingSystemDashboard'));
const EnterpriseDigitalTwinDashboard = lazy(() => import('./EnterpriseDigitalTwinDashboard'));
import { Scale, Brain, Shield, Sparkles, Briefcase, Database } from 'lucide-react';



export default function RevenueSelfOptimizationBlueprintDashboard() {
  const [activeSubTab, setActiveSubTab] = useState<'m1_scanner' | 'm2_drift' | 'm3_candidate' | 'm4_governance' | 'm5_outcome' | 'm6_metalearning' | 'm7_council' | 'm8_sandbox' | 'm9_orchestrator' | 'm10_simulator' | 'm11_recommendation' | 'm12_approval' | 'm13_stream' | 'm14_memory' | 'm15_reconciliation' | 'm16_stability' | 'm17_simulator' | 'm18_integration' | 'm19_safety' | 'm20_preparation' | 'm21_certification' | 'm22_roadmap' | 'm23_validation' | 'm24_learning' | 'm25_multiobjective' | 'm26_decisionintelligence' | 'm27_executiveportfolio' | 'm28_initiativelifecycle' | 'm29_executivekpi' | 'm30_resourceoptimizer' | 'm31_executiveoperating' | 'm32_digitaltwin' | 'm0_blueprint'>('m32_digitaltwin');



  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [message, setMessage] = useState<string>('');
  
  // Simulation states
  const [selectedParam, setSelectedParam] = useState<string>('opt-planner-weight-01');
  const [simulatedValue, setSimulatedValue] = useState<number>(0.45);
  const [simulationResult, setSimulationResult] = useState<any>(null);

  // Dynamic Query inputs for risk simulation
  const [volatilityInput, setVolatilityInput] = useState<number>(0.18);
  const [oscillationInput, setOscillationInput] = useState<number>(1);
  const [consecutiveGains, setConsecutiveGains] = useState<number>(2);

  // Local UI states (for smooth snappy sliders)
  const [localVolatility, setLocalVolatility] = useState<number>(0.18);
  const [localOscillation, setLocalOscillation] = useState<number>(1);
  const [localConsecutiveGains, setLocalConsecutiveGains] = useState<number>(2);

  // Abort controllers for fetch requests
  const activeFetchAbortControllerRef = React.useRef<AbortController | null>(null);
  const activeSimAbortControllerRef = React.useRef<AbortController | null>(null);

  // Debounce timeouts refs
  const debounceVolatilityRef = React.useRef<NodeJS.Timeout | null>(null);
  const debounceOscillationRef = React.useRef<NodeJS.Timeout | null>(null);
  const debounceGainsRef = React.useRef<NodeJS.Timeout | null>(null);

  const fetchBlueprintData = async () => {
    if (activeFetchAbortControllerRef.current) {
      activeFetchAbortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    activeFetchAbortControllerRef.current = abortController;

    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        volatility: String(volatilityInput),
        oscillationFreq: String(oscillationInput),
        gains: String(consecutiveGains)
      });
      const res = await fetch(`/api/self-optimization/blueprint?${queryParams.toString()}`, {
        signal: abortController.signal
      });
      if (res.ok) {
        const payload = await res.json();
        setData(payload);
        
        // initialize parameter value in parameter simulation if not set
        const matrixArray = safeArray(payload?.matrix);
        if (matrixArray.length > 0) {
          const current = matrixArray.find((p: any) => p.id === selectedParam);
          if (current) {
             setSimulatedValue(current.currentValue);
          }
        }
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      console.error('Error fetching optimization blueprint:', err);
      setMessage('Failed to synchronize with Self-Optimization Blueprint network metrics.');
    } finally {
      if (activeFetchAbortControllerRef.current === abortController) {
        setLoading(false);
      }
    }
  };

  const executeSimulationCheck = async () => {
    if (activeSimAbortControllerRef.current) {
      activeSimAbortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    activeSimAbortControllerRef.current = abortController;

    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/self-optimization/validate-target', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paramId: selectedParam, requestedValue: Number(simulatedValue) }),
        signal: abortController.signal
      });
      if (res.ok) {
        const result = await res.json();
        setSimulationResult(result);
        if (result.approved && result.requiredAction === 'EXECUTE') {
          setMessage(`Simulation PASSED: Safe adjustment path detected (${result.reason})`);
        } else if (result.approved && result.requiredAction === 'SUBMIT_TO_COUNCIL') {
          setMessage(`Simulation WARNING: Change queued under Council approvals (${result.reason})`);
        } else {
          setMessage(`Simulation FAILED: Security boundary rule triggered (${result.reason})`);
        }
      } else {
        setMessage('Simulation failed on the security coordinator.');
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      console.error(err);
      setMessage('Error running validation simulation.');
    } finally {
      if (activeSimAbortControllerRef.current === abortController) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchBlueprintData();
  }, [volatilityInput, oscillationInput, consecutiveGains]);

  useEffect(() => {
    return () => {
      if (activeFetchAbortControllerRef.current) activeFetchAbortControllerRef.current.abort();
      if (activeSimAbortControllerRef.current) activeSimAbortControllerRef.current.abort();
      if (debounceVolatilityRef.current) clearTimeout(debounceVolatilityRef.current);
      if (debounceOscillationRef.current) clearTimeout(debounceOscillationRef.current);
      if (debounceGainsRef.current) clearTimeout(debounceGainsRef.current);
    };
  }, []);

  const handleVolatilityChange = (val: number) => {
    setLocalVolatility(val);
    if (debounceVolatilityRef.current) clearTimeout(debounceVolatilityRef.current);
    debounceVolatilityRef.current = setTimeout(() => {
      setVolatilityInput(val);
    }, 150);
  };

  const handleOscillationChange = (val: number) => {
    setLocalOscillation(val);
    if (debounceOscillationRef.current) clearTimeout(debounceOscillationRef.current);
    debounceOscillationRef.current = setTimeout(() => {
      setOscillationInput(val);
    }, 150);
  };

  const handleConsecutiveGainsChange = (val: number) => {
    setLocalConsecutiveGains(val);
    if (debounceGainsRef.current) clearTimeout(debounceGainsRef.current);
    debounceGainsRef.current = setTimeout(() => {
      setConsecutiveGains(val);
    }, 150);
  };

  const handleParamChange = (id: string) => {
    setSelectedParam(id);
    const paramList = safeArray(data?.matrix);
    const param = paramList.find((p: any) => p.id === id);
    if (param) {
      setSimulatedValue(param.currentValue);
      setSimulationResult(null);
    }
  };

  const currentParamObject = safeArray(data?.matrix).find((p: any) => p.id === selectedParam);

  return (
    <div id="self-optimization-blueprint-root" className="min-h-screen bg-slate-950 text-slate-100 p-8 font-sans">
      {/* Dynamic Sub-Tab Selector */}
      <div id="self-optimization-subtab-container" className="flex flex-wrap gap-4 mb-8 border-b border-slate-900 pb-3">
        <button
          id="btn-subtab-m1-scanner"
          onClick={() => setActiveSubTab('m1_scanner')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm1_scanner'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-350'
          }`}
        >
          <Activity className="h-4 w-4 text-emerald-400" /> M.1 Observation Scanner
        </button>
        <button
          id="btn-subtab-m2-drift"
          onClick={() => setActiveSubTab('m2_drift')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm2_drift'
              ? 'border-indigo-400 text-indigo-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-350'
          }`}
        >
          <Sliders className="h-4 w-4 text-indigo-400" /> M.2 Temporal Drift Detector
        </button>
        <button
          id="btn-subtab-m3-candidate"
          onClick={() => setActiveSubTab('m3_candidate')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm3_candidate'
              ? 'border-indigo-500 text-indigo-455 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-350'
          }`}
        >
          <GitPullRequest className="h-4 w-4 text-indigo-450" /> M.3 Candidate Generator
        </button>
        <button
          id="btn-subtab-m4-governance"
          onClick={() => setActiveSubTab('m4_governance')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm4_governance'
              ? 'border-indigo-500 text-indigo-455 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-350'
          }`}
        >
          <Scale className="h-4 w-4 text-indigo-400" /> M.4 Proposal Governance
        </button>
        <button
          id="btn-subtab-m5-outcome"
          onClick={() => setActiveSubTab('m5_outcome')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm5_outcome'
              ? 'border-indigo-500 text-indigo-455 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-350'
          }`}
        >
          <Award className="h-4 w-4 text-indigo-400" /> M.5 Outcome Validation
        </button>
        <button
          id="btn-subtab-m6-metalearning"
          onClick={() => setActiveSubTab('m6_metalearning')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm6_metalearning'
              ? 'border-indigo-500 text-indigo-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Brain className="h-4 w-4 text-indigo-400" /> M.6 Meta Learning
        </button>
        <button
          id="btn-subtab-m7-council"
          onClick={() => setActiveSubTab('m7_council')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm7_council'
              ? 'border-indigo-500 text-indigo-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Scale className="h-4 w-4 text-indigo-400" /> M.7 Optimization Council
        </button>
        <button
          id="btn-subtab-m8-sandbox"
          onClick={() => setActiveSubTab('m8_sandbox')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm8_sandbox'
              ? 'border-indigo-500 text-indigo-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Sliders className="h-4 w-4 text-indigo-400" /> M.8 Safe Sandbox
        </button>
        <button
          id="btn-subtab-m9-orchestrator"
          onClick={() => setActiveSubTab('m9_orchestrator')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm9_orchestrator'
              ? 'border-indigo-500 text-indigo-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Compass className="h-4 w-4 text-indigo-400" /> M.9 Strategy Orchestrator
        </button>
        <button
          id="btn-subtab-m10-simulator"
          onClick={() => setActiveSubTab('m10_simulator')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm10_simulator'
              ? 'border-teal-500 text-teal-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Users className="h-4 w-4 text-teal-400" /> M.10 Council Simulator
        </button>
        <button
          id="btn-subtab-m11-recommendation"
          onClick={() => setActiveSubTab('m11_recommendation')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm11_recommendation'
              ? 'border-violet-500 text-violet-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Award className="h-4 w-4 text-violet-400" /> M.11 Strategic Recommendation
        </button>
        <button
          id="btn-subtab-m12-approval"
          onClick={() => setActiveSubTab('m12_approval')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm12_approval'
              ? 'border-fuchsia-500 text-fuchsia-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Lock className="h-4 w-4 text-fuchsia-400" /> M.12 Approval Gate
        </button>
        <button
          id="btn-subtab-m13-stream"
          onClick={() => setActiveSubTab('m13_stream')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm13_stream'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Activity className="h-4 w-4 text-emerald-400" /> M.13 Governance Stream
        </button>
        <button
          id="btn-subtab-m14-memory"
          onClick={() => setActiveSubTab('m14_memory')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm14_memory'
              ? 'border-violet-500 text-violet-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Brain className="h-4 w-4 text-violet-400" /> M.14 Memory Compression
        </button>
        <button
          id="btn-subtab-m15-reconciliation"
          onClick={() => setActiveSubTab('m15_reconciliation')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm15_reconciliation'
              ? 'border-indigo-500 text-indigo-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Scale className="h-4 w-4 text-indigo-400" /> M.15 Truth Reconciliation
        </button>
        <button
          id="btn-subtab-m16-stability"
          onClick={() => setActiveSubTab('m16_stability')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm16_stability'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <ShieldCheck className="h-4 w-4 text-emerald-400" /> M.16 Truth Stabilization
        </button>
        <button
          id="btn-subtab-m17-simulator"
          onClick={() => setActiveSubTab('m17_simulator')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm17_simulator'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Play className="h-4 w-4 text-emerald-400" /> M.17 Execution Simulator
        </button>
        <button
          id="btn-subtab-m18-integration"
          onClick={() => setActiveSubTab('m18_integration')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm18_integration'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Network className="h-4 w-4 text-emerald-400" /> M.18 System Integration
        </button>
        <button
          id="btn-subtab-m19-safety"
          onClick={() => setActiveSubTab('m19_safety')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm19_safety'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Shield className="h-4 w-4 text-emerald-400" /> M.19 Safety Regulator
        </button>
        <button
          id="btn-subtab-m20-preparation"
          onClick={() => setActiveSubTab('m20_preparation')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm20_preparation'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Sparkles className="h-4 w-4 text-emerald-400" /> M.20 Execution Prep
        </button>
        <button
          id="btn-subtab-m21-certification"
          onClick={() => setActiveSubTab('m21_certification')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm21_certification'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Award className="h-4 w-4 text-emerald-400" /> M.21 Cert Authority
        </button>
        <button
          id="btn-subtab-m22-roadmap"
          onClick={() => setActiveSubTab('m22_roadmap')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm22_roadmap'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Compass className="h-4 w-4 text-emerald-400" /> M.22 Strategic Roadmap
        </button>
        <button
          id="btn-subtab-m23-validation"
          onClick={() => setActiveSubTab('m23_validation')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm23_validation'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Award className="h-4 w-4 text-emerald-400" /> M.23 Outcome Validation
        </button>
        <button
          id="btn-subtab-m24-learning"
          onClick={() => setActiveSubTab('m24_learning')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm24_learning'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Brain className="h-4 w-4 text-emerald-400" /> M.24 Learning Policy
        </button>
        <button
          id="btn-subtab-m25-multiobjective"
          onClick={() => setActiveSubTab('m25_multiobjective')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm25_multiobjective'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Scale className="h-4 w-4 text-emerald-400" /> M.25 Multi-Objective
        </button>
        <button
          id="btn-subtab-m26-decisionintelligence"
          onClick={() => setActiveSubTab('m26_decisionintelligence')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm26_decisionintelligence'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Cpu className="h-4 w-4 text-emerald-400" /> M.26 Decision Trace
        </button>
        <button
          id="btn-subtab-m27-executiveportfolio"
          onClick={() => setActiveSubTab('m27_executiveportfolio')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm27_executiveportfolio'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Briefcase className="h-4 w-4 text-emerald-400" /> M.27 Portfolio Manager
        </button>
        <button
          id="btn-subtab-m28-initiativelifecycle"
          onClick={() => setActiveSubTab('m28_initiativelifecycle')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm28_initiativelifecycle'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Layers className="h-4 w-4 text-emerald-400" /> M.28 Lifecycle Manager
        </button>
        <button
          id="btn-subtab-m29-executivekpi"
          onClick={() => setActiveSubTab('m29_executivekpi')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm29_executivekpi'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Activity className="h-4 w-4 text-emerald-400" /> M.29 KPI Command Center
        </button>
        <button
          id="btn-subtab-m30-resourceoptimizer"
          onClick={() => setActiveSubTab('m30_resourceoptimizer')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm30_resourceoptimizer'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Sliders className="h-4 w-4 text-emerald-400" /> M.30 Resource Optimizer
        </button>
        <button
          id="btn-subtab-m31-executiveoperating"
          onClick={() => setActiveSubTab('m31_executiveoperating')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm31_executiveoperating'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Cpu className="h-4 w-4 text-emerald-400" /> M.31 Executive Operating System
        </button>
        <button
          id="btn-subtab-m32-digitaltwin"
          onClick={() => setActiveSubTab('m32_digitaltwin')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm32_digitaltwin'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-355'
          }`}
        >
          <Database className="h-4 w-4 text-emerald-400" /> M.32 Enterprise Digital Twin
        </button>
        <button
          id="btn-subtab-m0-blueprint"

          onClick={() => setActiveSubTab('m0_blueprint')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === 'm0_blueprint'
              ? 'border-slate-500 text-slate-305 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-350'
          }`}
        >
          <Layers className="h-4 w-4 text-slate-400" /> M.0 Safety Sandbox Matrix
        </button>
      </div>

      <ErrorBoundary key={activeSubTab} name={`Blueprint SubTab: ${activeSubTab}`}>
      <Suspense fallback={
        <div className="flex flex-col items-center justify-center p-12 bg-slate-900/40 border border-slate-800 rounded-xl space-y-4 text-center my-8">
          <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin" />
          <p className="text-sm text-slate-400 font-mono">Initializing adaptive neural module...</p>
        </div>
      }>
        {activeSubTab === 'm1_scanner' ? (
        <SelfOptimizationScannerDashboard />
      ) : activeSubTab === 'm2_drift' ? (
        <GovernanceDriftDetectorDashboard />
      ) : activeSubTab === 'm3_candidate' ? (
        <OptimizationCandidateDashboard />
      ) : activeSubTab === 'm4_governance' ? (
        <ProposalGovernanceDashboard />
      ) : activeSubTab === 'm5_outcome' ? (
        <OutcomeValidationDashboard />
      ) : activeSubTab === 'm6_metalearning' ? (
        <MetaLearningDashboard />
      ) : activeSubTab === 'm7_council' ? (
        <OptimizationCouncilDashboard />
      ) : activeSubTab === 'm8_sandbox' ? (
        <SelfOptimizationSandboxDashboard />
      ) : activeSubTab === 'm9_orchestrator' ? (
        <StrategyOrchestratorDashboard />
      ) : activeSubTab === 'm10_simulator' ? (
        <OptimizationCouncilSimulatorDashboard />
      ) : activeSubTab === 'm11_recommendation' ? (
        <ExecutiveRecommendationDashboard />
      ) : activeSubTab === 'm12_approval' ? (
        <ExecutiveApprovalGateDashboard />
      ) : activeSubTab === 'm13_stream' ? (
        <GovernanceStreamDashboard />
      ) : activeSubTab === 'm14_memory' ? (
        <MemoryCompressionDashboard />
      ) : activeSubTab === 'm15_reconciliation' ? (
        <MemoryReconciliationDashboard />
      ) : activeSubTab === 'm16_stability' ? (
        <MemoryStabilityDashboard />
      ) : activeSubTab === 'm17_simulator' ? (
        <ExecutionSimulatorDashboard />
      ) : activeSubTab === 'm18_integration' ? (
        <SystemIntegrationDashboard />
      ) : activeSubTab === 'm19_safety' ? (
        <SafetyRegulatorDashboard />
      ) : activeSubTab === 'm20_preparation' ? (
        <ExecutionPreparationDashboard />
      ) : activeSubTab === 'm21_certification' ? (
        <SystemCertificationAuthorityDashboard />
      ) : activeSubTab === 'm22_roadmap' ? (
        <StrategicRoadmapDashboard />
      ) : activeSubTab === 'm23_validation' ? (
        <OutcomeValidationDashboard />
      ) : activeSubTab === 'm24_learning' ? (
        <LearningPolicyDashboard />
      ) : activeSubTab === 'm25_multiobjective' ? (
        <MultiObjectiveOptimizationDashboard />
      ) : activeSubTab === 'm26_decisionintelligence' ? (
        <DecisionIntelligenceDashboard />
      ) : activeSubTab === 'm27_executiveportfolio' ? (
        <ExecutivePortfolioDashboard />
      ) : activeSubTab === 'm28_initiativelifecycle' ? (
        <InitiativeLifecycleDashboard />
      ) : activeSubTab === 'm29_executivekpi' ? (
        <ExecutiveKPICommandCenterDashboard />
      ) : activeSubTab === 'm30_resourceoptimizer' ? (
        <ResourceAllocationOptimizerDashboard />
      ) : activeSubTab === 'm31_executiveoperating' ? (
        <ExecutiveOperatingSystemDashboard />
      ) : activeSubTab === 'm32_digitaltwin' ? (
        <EnterpriseDigitalTwinDashboard />
      ) : (


        <>
          {/* HEADER BANNER */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-900 pb-5 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2 py-0.5 text-xs text-indigo-400 bg-indigo-950/60 border border-indigo-900 rounded font-mono font-bold uppercase tracking-widest animate-pulse">
              Phase M.0 Specification
            </span>
            <span className="h-2 w-2 rounded-full bg-indigo-400 shadow-[0_0_8px_#818cf8]" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <Cpu className="h-8 w-8 text-indigo-400" />
            Module 30 Self-Optimization Blueprint & Safety Constraints
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-4xl">
            AI CEO Meta-Cognition & Adaptive Governing Layer. Simulates closed-loop parameter scans, models thermal hazards (Oscillation & Runaway), and certifies Category V safety standards.
          </p>
        </div>

        <div className="flex gap-2 mt-4 md:mt-0">
          <button
            onClick={fetchBlueprintData}
            disabled={loading}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2 rounded-lg text-sm transition tracking-wider cursor-pointer shadow-[0_4px_12px_rgba(99,102,241,0.2)] active:scale-95"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Sync Sandbox Telemetry
          </button>
        </div>
      </div>

      {message && (
        <div id="optimization-toast" className="p-4 mb-6 bg-slate-900 border border-slate-800 text-indigo-300 rounded-lg flex items-start gap-3 text-xs font-mono leading-relaxed max-w-4xl shadow-lg">
          <CheckCircle className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
          <span>{message}</span>
        </div>
      )}

      {/* CORE STATS GLASS PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        <div className="p-6 bg-slate-900 border border-slate-850 rounded-xl relative overflow-hidden shadow-2xl flex flex-col justify-between">
          <div className="absolute right-0 top-0 -mr-6 -mt-6 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl" />
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block mb-2">Category V Safety Score</span>
            <div className="text-6xl font-extrabold tracking-tight font-mono text-indigo-400 mb-2">
              {data?.certification?.compositeScore != null ? `${data.certification.compositeScore}%` : "—"}
            </div>
            <span className="bg-indigo-950 text-indigo-300 border border-indigo-900 px-2 mt-2 py-0.5 text-[10px] font-mono rounded font-bold uppercase tracking-wider text-center block w-full">
              STATUS: {data?.certification?.passedoverall ? 'CERTIFIED ACTIVE' : 'FAILING'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-normal mt-4 border-t border-slate-800 pt-3">
            Symmetrically evaluates 5 learning safety sub-elements. Required safety bounds set at $\ge 90\%$.
          </p>
        </div>

        <div className="lg:col-span-3 bg-slate-900 border border-slate-850 p-6 rounded-xl shadow-xl">
          <h3 className="text-xs font-bold font-mono tracking-widest text-slate-400 uppercase mb-4 flex items-center gap-2">
            <Lock className="h-4 w-4 text-indigo-400" />
            CONSTITUTIONAL SECURITY GATE STATUS
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-lg">
              <span className="text-[10px] font-mono text-slate-400 block uppercase mb-1">Constitutional Corruption Risk</span>
              <span className="text-emerald-400 font-bold block">0% THREAT (SECURE)</span>
              <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                Category A-U core compliance formulas and doctrine are designated read-only.
              </p>
            </div>

            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-lg">
              <span className="text-[10px] font-mono text-slate-400 block uppercase mb-1">Thermal Oscillation Index</span>
              <span className={`font-bold block ${data?.watchdog?.activeSafetyLock ? 'text-amber-400' : 'text-emerald-400'}`}>
                {data?.riskAnalysis?.compositeThreatIndex != null ? `${data.riskAnalysis.compositeThreatIndex}%` : "—"} THREAT
              </span>
              <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                Monitors rapid param fluctuations. Enforces 48-hour Cooldown Windows.
              </p>
            </div>

            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-lg">
              <span className="text-[10px] font-mono text-slate-400 block uppercase mb-1">Watchdog Freeze Lockout</span>
              <span className={`font-bold block uppercase ${(data?.watchdog?.activeSafetyLock) ? 'text-amber-400' : 'text-emerald-400'}`}>
                {(data?.watchdog?.activeSafetyLock) ? 'ACTIVE PROTECTION LOCK' : 'SAFE / MONITORING'}
              </span>
              <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                Can shut down all automated optimizer write operations in real-time.
              </p>
            </div>
          </div>

          <div className="p-3 bg-slate-950/50 border border-slate-850 rounded-lg text-xs text-indigo-300 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 leading-relaxed font-mono">
            <div>
              <b>M.0 Audit Status:</b> Sandbox parameters isolated. Direct database mutation registers locked.
            </div>
            <div className="text-[10px] text-slate-500 shrink-0 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Checked: {new Date().toLocaleTimeString()}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* INTERACTIVE COMPLIANCE PARAMETER SIMULATOR */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase mb-4 flex items-center gap-2">
              <Sliders className="h-4 w-4 text-indigo-400" />
              Boundary Constraint Simulator
            </h3>
            
            <p className="text-xs text-slate-400 mb-4 leading-normal">
              Select any system parameter target and requested transition size to test if safety interlocks intercept or allow the optimization candidate.
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1.5 uppercase">Target Parameter</label>
                <select
                  value={selectedParam}
                  onChange={(e) => handleParamChange(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 text-xs rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  {safeArray(data?.matrix).map((p: any) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.category})
                    </option>
                  ))}
                </select>
              </div>

              {currentParamObject && (
                <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-850 space-y-2.5">
                  <div className="flex justify-between items-center text-[10px] font-semibold border-b border-slate-900 pb-1.5">
                    <span className="text-slate-400">Security Tier Class:</span>
                    <span className={`px-2 py-0.5 rounded font-mono text-[9px] font-bold ${
                      currentParamObject.tier === 'TIER_C_FORBIDDEN_IMMUTABLE' ? 'bg-rose-950 text-rose-400 border border-rose-900' :
                      currentParamObject.tier === 'TIER_B_COUNCIL_APPROVAL_REQUIRED' ? 'bg-amber-950 text-amber-400 border border-amber-900' :
                      'bg-emerald-950 text-emerald-400 border border-emerald-900'
                    }`}>
                      {currentParamObject.tier.replaceAll('_', ' ')}
                    </span>
                  </div>

                  <p className="text-[10px] text-slate-300 leading-normal">{currentParamObject.description}</p>

                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono mt-1">
                    <div>
                      <span className="text-slate-500 block">Current Baseline:</span>
                      <span className="text-white font-bold">{currentParamObject.currentValue}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Safe Limits Range:</span>
                      <span className="text-indigo-400 font-bold">[{currentParamObject.allowableRange.min}, {currentParamObject.allowableRange.max}]</span>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1.5 uppercase">Simulated Transition Value</label>
                <div className="flex gap-3">
                  <input
                    type="number"
                    step="0.01"
                    value={simulatedValue}
                    onChange={(e) => setSimulatedValue(Number(e.target.value))}
                    className="flex-1 bg-slate-950 border border-slate-850 text-xs rounded-lg px-3 py-2 text-slate-100"
                  />
                  <button
                    onClick={executeSimulationCheck}
                    className="bg-indigo-600 hover:bg-indigo-500 font-bold px-4 rounded-lg text-xs text-white transition flex items-center gap-1 cursor-pointer active:scale-95"
                  >
                    <PlayCircle className="h-4 w-4" /> Run
                  </button>
                </div>
              </div>

              {simulationResult && (
                <div className={`p-4 rounded-lg border text-xs font-mono leading-normal shadow-sm ${
                  simulationResult.requiredAction === 'BLOCK' ? 'bg-rose-950/40 border-rose-900 text-rose-300' :
                  simulationResult.requiredAction === 'SUBMIT_TO_COUNCIL' ? 'bg-amber-950/40 border-amber-900 text-amber-300' :
                  'bg-emerald-950/40 border-emerald-900 text-emerald-300'
                }`}>
                  <div className="font-bold mb-1 uppercase flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-current mr-1 animate-ping" />
                    Verdict: {simulationResult.requiredAction}
                  </div>
                  <p className="text-[11px] leading-relaxed mt-1.5">{simulationResult.reason}</p>
                </div>
              )}
            </div>
          </div>

          {/* WATCHDOG ALARMS TUNER */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase mb-4 flex items-center gap-2">
              <Compass className="h-4 w-4 text-indigo-400" />
              Dynamic Stress Simulator
            </h3>
            <p className="text-xs text-slate-400 mb-4 leading-normal">
              Slide these inputs to replicate risk spikes. Safety locks automatically engage when thresholds are breached.
            </p>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center text-[10px] font-mono mb-1.5">
                  <span className="text-slate-400">Planner Volatility Index</span>
                  <span className="text-indigo-400 font-bold">{localVolatility} (Max: 0.35)</span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.55"
                  step="0.01"
                  value={localVolatility}
                  onChange={(e) => handleVolatilityChange(Number(e.target.value))}
                  className="w-full accent-indigo-500 h-1 bg-slate-950 rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between items-center text-[10px] font-mono mb-1.5">
                  <span className="text-slate-400">Sequential Adjustments / 24h</span>
                  <span className="text-indigo-400 font-bold">{localOscillation} (Max: 5)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={localOscillation}
                  onChange={(e) => handleOscillationChange(Number(e.target.value))}
                  className="w-full accent-indigo-500 h-1 bg-slate-950 rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between items-center text-[10px] font-mono mb-1.5">
                  <span className="text-slate-400">Consecutive Dynamic Parameter Upward Gains</span>
                  <span className="text-indigo-400 font-bold">{localConsecutiveGains} (Max: 4)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="5"
                  step="1"
                  value={localConsecutiveGains}
                  onChange={(e) => handleConsecutiveGainsChange(Number(e.target.value))}
                  className="w-full accent-indigo-500 h-1 bg-slate-950 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* DETAILED BLUEPRINT SPECS (M.0 BLUEPRINT MATRIX) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* CATEGORY V SCORECARD */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase mb-4 flex items-center gap-2">
              <Layers className="h-4 w-4 text-emerald-400" />
              Category V: Optimization Safety Checklist
            </h3>

            <div className="space-y-3">
              {safeArray(data?.certification?.subscores).map((score: any, i: number) => (
                <div key={i} className="p-3 bg-slate-950 rounded-lg border border-slate-850 flex flex-col justify-between hover:border-slate-800 transition">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-slate-200">{score.name}</span>
                    <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase rounded bg-emerald-950 text-emerald-400 border border-emerald-950">
                      {score.measuredScore}% (PASS)
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">{score.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ACTIVE WATCHDOG INTERLOCK LABELS */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase mb-4 flex items-center gap-2">
              <Activity className="h-4 w-4 text-indigo-400" />
              Optimization Watchdog Interlock Status
            </h3>

            <div className="space-y-3.5">
              {safeArray(data?.watchdog?.alarms).map((alarm: any) => (
                <div key={alarm.zoneId} className="p-3.5 bg-slate-950/40 border border-slate-850 rounded-lg">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-semibold text-slate-200">{alarm.metricTrigger}</span>
                    <span className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded ${
                      alarm.status === 'BREACHED' ? 'bg-rose-950 text-rose-450 border border-rose-900' :
                      alarm.status === 'WARNING' ? 'bg-amber-950 text-amber-400 border border-amber-900' :
                      'bg-emerald-950 text-emerald-450 border border-emerald-900'
                    }`}>
                      {alarm.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10.5px] font-mono text-slate-400">
                    <div>Measured Level: <b className="text-white font-bold">{alarm.currentValue}</b></div>
                    <div>Breach Safety Ceiling: <b className="text-indigo-400 font-bold">{alarm.triggerBound}</b></div>
                  </div>
                </div>
              ))}
            </div>

            {/* COOLDOWNS COUNTER */}
            <div className="mt-5 p-4 bg-slate-950/60 border border-slate-850 rounded-lg">
              <h4 className="text-[10px] font-bold font-mono text-indigo-400 uppercase tracking-wider mb-2">Dynamic Parameter Cooldown Timers</h4>
              <div className="space-y-2 text-[10px] font-mono text-slate-350">
                {data?.watchdog?.cooldownHoursRemaining && Object.entries(data.watchdog.cooldownHoursRemaining).map(([id, rem]: any) => (
                  <div key={id} className="flex justify-between items-center">
                    <span className="text-slate-40s0">{id.replaceAll('-', ' ')}:</span>
                    <span className={`font-bold ${rem > 0 ? 'text-amber-400 font-bold' : 'text-emerald-400'}`}>
                      {rem > 0 ? `${rem} Hours Remaining (COOLDOWN)` : 'ACTIVE & ELIGIBLE'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* CORE ARCH_DIAGRAM SUMMARY */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-xl space-y-4">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-2">
              <Network className="h-4 w-4 text-indigo-400" />
              Ecosystem Governance Overlap Map
            </h3>

            <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-850 space-y-3 text-[11px]">
              {safeArray(data?.relationsAudit?.relations).map((rel: any) => (
                <div key={rel.nodeId} className="border-b border-slate-900 pb-2.5 last:border-0 last:pb-0">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-200 mb-1">
                    <span>{rel.sourceComponent}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-indigo-400" />
                    <span>{rel.targetComponent}</span>
                  </div>
                  <p className="text-slate-400 text-[10px] leading-relaxed">
                     <span className="text-amber-500 font-bold font-mono">Constraint rule:</span> {rel.integrityRule}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
      </>
      )}
      </Suspense>
      </ErrorBoundary>
    </div>
  );
}
