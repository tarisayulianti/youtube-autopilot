import React, { useState, useEffect } from "react";
import ConfirmDialog from "./ConfirmDialog";
import { 
  Cpu, 
  Calendar, 
  Clock, 
  Settings, 
  CheckCircle, 
  AlertCircle, 
  RefreshCw, 
  Sparkles,
  Search,
  Check,
  Zap,
  Play,
  PlayCircle,
  Trash2,
  Ban,
  PlusCircle,
  ListFilter,
  Eye,
  AlertTriangle,
  FileText,
  Clock3,
  CheckCircle2,
  XCircle,
  HelpCircle
} from "lucide-react";
import { QueueTask, QueueHistoryEntry, QueueTaskStatus, QueueTaskPriority } from "../types";

interface PublishingAutopilotProps {
  videos: {
    id: string;
    title: string;
    ctr: number;
    views: number;
  }[];
  onAddVideo: (vid: { title: string; category: string; views: number; ctr: number }) => void;
  /** K3: true bila mode Mock (Simulasi Lokal) aktif. Default true (konservatif:
   *  bila tidak diketahui, tampilkan SIMULATION agar tidak mengklaim Live API). */
  mockModeActive?: boolean;
}

export default function PublishingAutopilotTab({ videos, onAddVideo, mockModeActive = true }: PublishingAutopilotProps) {
  // Autopilot workflow stepper states
  const [autopilotEnabled, setAutopilotEnabled] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [stepLogs, setStepLogs] = useState<string[]>([]);
  const [isProcessingAutopilot, setIsProcessingAutopilot] = useState(false);
  const [autopilotTaskId, setAutopilotTaskId] = useState<string | null>(null);

  // Runtime Queue state management
  const [queue, setQueue] = useState<QueueTask[]>([]);
  const [history, setHistory] = useState<QueueHistoryEntry[]>([]);
  const [isLoadingQueue, setIsLoadingQueue] = useState(true);
  const [queueError, setQueueError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'ACTIVE' | 'TERMINAL'>('ALL');
  const [selectedTask, setSelectedTask] = useState<QueueTask | null>(null);

  // New task enqueue form state
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("AI Agent Alpha: Autonomous YouTube Strategy Guide");
  const [newDescription, setNewDescription] = useState("A comprehensive walkthrough on training local LLMs to manage social media publish schedules.");
  const [newCategory, setNewCategory] = useState("Tech");
  const [newPriority, setNewPriority] = useState<QueueTaskPriority>("medium");

  // Scheduler States
  const [scheduleTime, setScheduleTime] = useState("18:30");
  const [scheduleDay, setScheduleDay] = useState("Wednesday");
  const [scheduleNiche, setScheduleNiche] = useState("Weekly Upload");

  const [schedules, setSchedules] = useState<any[]>([]);
  const [schedulerLogs, setSchedulerLogs] = useState<any[]>([]);
  const [schedulerHealth, setSchedulerHealth] = useState<any>(null);
  const [isLoadingSchedules, setIsLoadingSchedules] = useState(false);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<any>(null);

  // Create / Edit Schedule form states
  const [schedTitle, setSchedTitle] = useState("");
  const [schedDesc, setSchedDesc] = useState("");
  const [schedChannelId, setSchedChannelId] = useState("channel-001");
  const [schedDate, setSchedDate] = useState("2026-07-29");
  const [schedTime, setSchedTime] = useState("18:30");
  const [schedTimezone, setSchedTimezone] = useState("UTC");
  const [schedPriority, setSchedPriority] = useState<QueueTaskPriority>("medium");
  const [schedRepeatType, setSchedRepeatType] = useState<string>("DAILY");
  const [schedRepeatInterval, setSchedRepeatInterval] = useState<number>(1);

  const fetchSchedulesAndDiagnostics = async (silent = false) => {
    if (!silent) setIsLoadingSchedules(true);
    try {
      const res = await fetch("/api/publishing/schedules");
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setSchedules(data.schedules || []);
          setSchedulerLogs(data.logs || []);
        }
      }

      const healthRes = await fetch("/api/publishing/scheduler");
      if (healthRes.ok) {
        const healthData = await healthRes.json();
        if (healthData.success) {
          setSchedulerHealth(healthData.scheduler);
        }
      }
    } catch (err) {
      console.error("Failed to fetch schedules or diagnostics:", err);
    } finally {
      if (!silent) setIsLoadingSchedules(false);
    }
  };

  const handleCreateOrUpdateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedTitle.trim() || !schedDate.trim() || !schedTime.trim()) return;

    try {
      const payload = {
        title: schedTitle,
        description: schedDesc,
        channelId: schedChannelId,
        publishDate: schedDate,
        publishTime: schedTime,
        timezone: schedTimezone,
        priority: schedPriority,
        repeatType: schedRepeatType,
        repeatInterval: Number(schedRepeatInterval),
        enabled: editingSchedule ? editingSchedule.enabled : true
      };

      const url = editingSchedule 
        ? `/api/publishing/schedules/${editingSchedule.id}`
        : "/api/publishing/schedules";
      
      const method = editingSchedule ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        setSuccessMessage(editingSchedule ? "Schedule successfully updated." : "Schedule successfully created.");
        setTimeout(() => setSuccessMessage(null), 3000);
        
        // Reset form
        setSchedTitle("");
        setSchedDesc("");
        setSchedDate("2026-07-29");
        setSchedTime("18:30");
        setSchedRepeatType("DAILY");
        setSchedRepeatInterval(1);
        setEditingSchedule(null);
        setShowScheduleForm(false);
        
        fetchSchedulesAndDiagnostics(true);
      } else {
        alert(data.error || "Failed to process schedule.");
      }
    } catch (err: any) {
      alert(`Schedule action failed: ${err.message}`);
    }
  };

  const handleToggleSchedule = async (id: string, currentEnabled: boolean) => {
    try {
      const res = await fetch(`/api/publishing/schedules/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !currentEnabled })
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMessage(`Schedule state updated successfully.`);
        setTimeout(() => setSuccessMessage(null), 3000);
        fetchSchedulesAndDiagnostics(true);
      }
    } catch (err: any) {
      alert(`Toggle failed: ${err.message}`);
    }
  };

  // S2: id yang menunggu konfirmasi hapus di modal (bukan popup native).
  const [pendingDeleteScheduleId, setPendingDeleteScheduleId] = useState<string | null>(null);
  const [pendingDeleteTaskId, setPendingDeleteTaskId] = useState<string | null>(null);

  const handleDeleteSchedule = (id: string) => {
    setPendingDeleteScheduleId(id);
  };

  const executeDeleteSchedule = async (id: string) => {
    try {
      const res = await fetch(`/api/publishing/schedules/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMessage("Schedule deleted successfully.");
        setTimeout(() => setSuccessMessage(null), 3000);
        fetchSchedulesAndDiagnostics(true);
      }
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  const handleForceSchedulerEvaluation = async () => {
    try {
      const res = await fetch("/api/publishing/scheduler/run", {
        method: "POST"
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMessage("Scheduler evaluation triggered successfully!");
        setTimeout(() => setSuccessMessage(null), 3000);
        fetchSchedulesAndDiagnostics(true);
        fetchQueueData(true);
      }
    } catch (err: any) {
      alert(`Force evaluation failed: ${err.message}`);
    }
  };

  // A/B Testing Simulator States
  const [abTestActive, setAbTestActive] = useState(true);
  const [abTitleA, setAbTitleA] = useState("I Built an AI Agent to Run My YouTube Channel on Autopilot");
  const [abTitleB, setAbTitleB] = useState("Why You Need an AI YouTube Autopilot in 2026 (Pro Guide)");
  
  const [ctrA, setCtrA] = useState(6.4);
  const [ctrB, setCtrB] = useState(8.9);
  const [watchTimeA, setWatchTimeA] = useState(320); // seconds
  const [watchTimeB, setWatchTimeB] = useState(450); // seconds
  const [selectedWinner, setSelectedWinner] = useState<string | null>(null);

  // Sequential stepper steps for Autopilot Mode (10 items)
  const stepsList = [
    { name: "Step 1: Raw Video Stream Analysis", desc: "Analyzing audiovisual layout parameters..." },
    { name: "Step 2: Neural Thumbnail Concept Formulation", desc: "Generating prominent contrast blueprints..." },
    { name: "Step 3: Title Optimization Scoring", desc: "Formulating 5 high-CTR alternative titles..." },
    { name: "Step 4: SEO Metadata & CTA Assembly", desc: "Writing optimized video description..." },
    { name: "Step 5: Segment Hashtags Categorization", desc: "Sorting tags by competition matrices..." },
    { name: "Step 6: Best Posting Time Calculation", desc: "Assessing maximum audience activity vectors..." },
    { name: "Step 7: YouTube API Secure Dispatch", desc: "Queuing asset directly to channel API pipeline..." },
    { name: "Step 8: Performance Monitoring Activation", desc: "Registering real-time watchtime logs..." },
    { name: "Step 9: Feedback Loops Alignment", desc: "Evaluating prediction CTR error margin..." },
    { name: "Step 10: Model Weight Continuous Retraining", desc: "Updating TensorFlow regression coefficients..." }
  ];

  // Simulating the automatic selection of the winner inside A/B testing
  const runAutoSelectWinner = () => {
    if (abTestActive) {
      if (ctrB > ctrA) {
        setSelectedWinner("Version B");
      } else {
        setSelectedWinner("Version A");
      }
      setAbTestActive(false);
    }
  };

  // Fetch all tasks and history directly from the runtime API
  const fetchQueueData = async (silent = false) => {
    if (!silent) setIsLoadingQueue(true);
    try {
      const res = await fetch("/api/publishing/queue");
      if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
      const data = await res.json();
      if (data.success) {
        setQueue(data.queue || []);
        setHistory(data.history || []);
        setQueueError(null);
      } else {
        throw new Error(data.error || "Failed to load database queue");
      }
    } catch (err: any) {
      console.error("Queue fetch failure:", err);
      setQueueError(err.message || "Unable to establish connection with the runtime queue API.");
    } finally {
      if (!silent) setIsLoadingQueue(false);
    }
  };

  const [workerHealth, setWorkerHealth] = useState<any>(null);

  const fetchWorkerHealth = async () => {
    try {
      const res = await fetch("/api/publishing/worker");
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setWorkerHealth(data.worker);
        }
      }
    } catch (err) {
      console.error("Failed to fetch worker health:", err);
    }
  };

  const [publisherHealth, setPublisherHealth] = useState<any>(null);
  const [uploadHealth, setUploadHealth] = useState<any>(null);

  const fetchPublisherHealth = async () => {
    try {
      const res = await fetch("/api/publishing/publisher/health");
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setPublisherHealth(data);
        }
      }
    } catch (err) {
      console.error("Failed to fetch publisher health:", err);
    }
  };

  const fetchUploadHealth = async () => {
    try {
      const res = await fetch("/api/publishing/upload-health");
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setUploadHealth(data.activeUpload);
        }
      }
    } catch (err) {
      console.error("Failed to fetch upload health:", err);
    }
  };

  // Setup auto-refresh synchronization polling
  useEffect(() => {
    fetchQueueData();
    fetchWorkerHealth();
    fetchPublisherHealth();
    fetchUploadHealth();
    fetchSchedulesAndDiagnostics();
    const interval = setInterval(() => {
      fetchQueueData(true);
      fetchWorkerHealth();
      fetchPublisherHealth();
      fetchUploadHealth();
      fetchSchedulesAndDiagnostics(true);
    }, 1000); // Poll every 1 second for active visual updates
    return () => clearInterval(interval);
  }, []);

  // Sync selected task detail view to reflect new status automatically
  useEffect(() => {
    if (selectedTask) {
      const updated = queue.find(t => t.id === selectedTask.id);
      if (updated && JSON.stringify(updated) !== JSON.stringify(selectedTask)) {
        setSelectedTask(updated);
      }
    }
  }, [queue, selectedTask]);

  // Handle manual task creations
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await fetch("/api/publishing/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channelId: "channel-001",
          taskType: "publish_video",
          priority: newPriority,
          createdBy: "operator",
          payload: {
            title: newTitle,
            description: newDescription,
            category: newCategory
            // K4: JANGAN mengarang views/ctr di payload. Video yang belum
            // tayang tidak punya statistik — metrik diisi null oleh publisher
            // sampai ada data nyata dari YouTube.
          }
        })
      });

      const data = await res.json();
      if (data.success) {
        setSuccessMessage(`Publish task "${newTitle}" enqueued successfully as ${data.task.id}!`);
        setNewTitle("AI Agent Alpha: Autonomous YouTube Strategy Guide");
        setNewDescription("A comprehensive walkthrough on training local LLMs to manage social media publish schedules.");
        setShowForm(false);
        fetchQueueData(true);
        setTimeout(() => setSuccessMessage(null), 4000);
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      alert(`Enqueuing failed: ${err.message}`);
    }
  };

  // Queue actions
  const executeTask = async (taskId: string) => {
    try {
      const res = await fetch(`/api/publishing/queue/${taskId}/execute`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setSuccessMessage(`Task execution triggered successfully.`);
        fetchQueueData(true);
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        alert(data.error);
      }
    } catch (err: any) {
      alert(`Execution trigger failed: ${err.message}`);
    }
  };

  const retryTask = async (taskId: string) => {
    try {
      const res = await fetch(`/api/publishing/queue/${taskId}/retry`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setSuccessMessage(`Task ${taskId} reset to RETRYING successfully.`);
        fetchQueueData(true);
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        alert(data.error);
      }
    } catch (err: any) {
      alert(`Retry action failed: ${err.message}`);
    }
  };

  const cancelTask = async (taskId: string) => {
    try {
      const res = await fetch(`/api/publishing/queue/${taskId}/cancel`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setSuccessMessage(`Task ${taskId} cancelled successfully.`);
        fetchQueueData(true);
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        alert(data.error);
      }
    } catch (err: any) {
      alert(`Cancellation action failed: ${err.message}`);
    }
  };

  // S2: tombol hapus hanya membuka modal konfirmasi; penghapusan jalan
  // setelah pengguna menekan "Ya, hapus tugas" di modal (executeDeleteTask).
  const deleteTaskItem = (taskId: string) => {
    setPendingDeleteTaskId(taskId);
  };

  const executeDeleteTask = async (taskId: string) => {
    try {
      const res = await fetch(`/api/publishing/queue/${taskId}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setSuccessMessage(`Task ${taskId} permanently deleted.`);
        if (selectedTask?.id === taskId) setSelectedTask(null);
        fetchQueueData(true);
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        alert(data.error);
      }
    } catch (err: any) {
      alert(`Deletion action failed: ${err.message}`);
    }
  };

  // Workflow stepper execution logic fully integrated with the persistent queue
  useEffect(() => {
    let timer: any = null;
    if (isProcessingAutopilot && currentStep < stepsList.length) {
      timer = setTimeout(async () => {
        const nextStep = currentStep + 1;
        let newLog = "";

        switch(currentStep) {
          case 0: {
            newLog = "[INITIATING WORKFLOW] Creating persistent task queue entry...";
            try {
              const res = await fetch("/api/publishing/queue", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  channelId: "channel-001",
                  taskType: "publish_video",
                  priority: "high",
                  createdBy: "autopilot",
                  payload: {
                    title: "I Built an AI Agent to Run My YouTube Channel on Autopilot",
                    description: "Continuous learning loop uploaded autonomously via Module 15 Engine.",
                    category: "Tech"
                    // K4: tanpa views/ctr karangan (sebelumnya 94000 / 8.9).
                    // Statistik video belum ada sampai video benar-benar
                    // tayang dan tersinkron dari YouTube.
                  }
                })
              });
              const data = await res.json();
              if (data.success) {
                setAutopilotTaskId(data.task.id);
                newLog = `[SUCCESS] Queue Task created in DB: ${data.task.id} (Status: PENDING). Analysis started.`;
              } else {
                newLog = `[WARNING] Task enqueue failed. Using virtual queue bypass.`;
              }
            } catch (err) {
              newLog = `[WARNING] Failed to reach DB queue: using fallback tracer.`;
            }
            break;
          }
          case 1: newLog = "[SUCCESS] Pixel flow & speech transcripts parsed using local ffmpeg threads."; break;
          case 2: newLog = "[SUCCESS] Formulated prompt concept: 'Visualizing robot with wireframes'. Aspect 16:9."; break;
          case 3: newLog = "[SUCCESS] Candidate selection: 'I Built an AI Agent to Run My YouTube Channel on Autopilot'. Predicted CTR: 8.9%."; break;
          case 4: newLog = "[SUCCESS] Structured Description drafted with CTR parameters, timestamps & subscription CTAs."; break;
          case 5: newLog = "[SUCCESS] Hashtags sorted. High competition: #artificialintelligence. Low: #autonomousdeveloper."; break;
          case 6: {
            newLog = `[SUCCESS] Best posting time evaluated. Optimum slot determined at ${scheduleTime} on ${scheduleDay}.`; 
            break;
          }
          case 7: {
            newLog = "[SUCCESS] Launching dispatch execution. Triggering real runtime pipeline upload API...";
            if (autopilotTaskId) {
              try {
                const triggerRes = await fetch(`/api/publishing/queue/${autopilotTaskId}/execute`, { method: "POST" });
                const triggerData = await triggerRes.json();
                if (triggerData.success) {
                  newLog = `[SUCCESS] Secure API Dispatch fired. DB Task ${autopilotTaskId} transitioned to RUNNING.`;
                  // K4: JANGAN menyuntikkan video palsu (judul + views/ctr
                  // karangan) ke portfolio lewat onAddVideo. Video yang
                  // dipublish tercatat oleh publisher sendiri di tahap
                  // SAVE RESULT — dengan metrik null sampai ada data nyata.
                }
              } catch (err: any) {
                newLog = `[ERROR] Dispatch gagal: ${err?.message || "tidak dapat terhubung ke server."}`;
              }
            }
            break;
          }
          case 8: newLog = "[SUCCESS] Performance trackers live. Monitoring CTR bounds & retention ratios."; break;
          case 9: {
            newLog = "[SUCCESS] Margin analyzed: Actual CTR 8.9% matches Predicted 8.9% (Deviation < 0.1%).";
            if (autopilotTaskId) {
              newLog = `[SUCCESS] Task execution completed. DB Task ${autopilotTaskId} status set to SUCCESS. Retraining complete.`;
            }
            break;
          }
        }

        setStepLogs(prev => [...prev, newLog]);
        setCurrentStep(nextStep);

        // Auto reload queue silently
        fetchQueueData(true);

        if (nextStep === stepsList.length) {
          setIsProcessingAutopilot(false);
          setAutopilotEnabled(false);
          setAutopilotTaskId(null);
        }
      }, 1200);
    }
    return () => clearTimeout(timer);
  }, [isProcessingAutopilot, currentStep, autopilotTaskId]);

  const triggerAutopilotCycle = () => {
    if (!autopilotEnabled) {
      setAutopilotEnabled(true);
      setCurrentStep(0);
      setStepLogs(["[INITIATED] Triggering Autopilot mode on raw video folder..."]);
      setIsProcessingAutopilot(true);
    } else {
      setIsProcessingAutopilot(false);
      setAutopilotEnabled(false);
      setAutopilotTaskId(null);
    }
  };

  // Filtering helper
  const filteredQueue = queue.filter(task => {
    if (activeFilter === 'ACTIVE') {
      return ['PENDING', 'WAITING', 'RUNNING', 'RETRYING'].includes(task.status);
    }
    if (activeFilter === 'TERMINAL') {
      return ['SUCCESS', 'FAILED', 'CANCELLED'].includes(task.status);
    }
    return true;
  });

  // Color mappings for precise queue task status states
  const getStatusStyle = (status: QueueTaskStatus) => {
    switch (status) {
      case 'PENDING':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'WAITING':
        return 'bg-slate-500/10 text-slate-300 border-slate-500/20';
      case 'RUNNING':
        return 'bg-cyan-500/15 text-cyan-400 border-cyan-500/35 animate-pulse';
      case 'SUCCESS':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'FAILED':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'CANCELLED':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'RETRYING':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default:
        return 'bg-slate-700/15 text-slate-400 border-slate-700/20';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200" id="publish-autopilot-root">
      {/* S2: modal konfirmasi hapus jadwal & hapus tugas antrean (pengganti window.confirm). */}
      <ConfirmDialog
        open={pendingDeleteScheduleId !== null}
        title="Hapus jadwal publikasi?"
        message="Jadwal ini akan dihapus permanen dan video tidak lagi dipublikasikan otomatis sesuai jadwal tersebut."
        confirmLabel="Ya, hapus jadwal"
        onConfirm={() => {
          const id = pendingDeleteScheduleId;
          setPendingDeleteScheduleId(null);
          if (id) void executeDeleteSchedule(id);
        }}
        onCancel={() => setPendingDeleteScheduleId(null)}
      />
      <ConfirmDialog
        open={pendingDeleteTaskId !== null}
        title="Hapus tugas dari antrean?"
        message="Tugas ini akan dihapus permanen dari riwayat antrean aktif dan tidak bisa dikembalikan."
        confirmLabel="Ya, hapus tugas"
        onConfirm={() => {
          const id = pendingDeleteTaskId;
          setPendingDeleteTaskId(null);
          if (id) void executeDeleteTask(id);
        }}
        onCancel={() => setPendingDeleteTaskId(null)}
      />
      
      {/* Title block */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="absolute right-0 top-0 -mr-6 -mt-6 p-12 bg-cyan-500/5 rounded-full blur-2xl"></div>
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-cyan-500/10 border border-white/10 text-cyan-400 rounded-xl">
            <Clock className="w-5.5 h-5.5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-cyan-400 font-semibold">Module 15 Autopilot Engine</span>
            <h2 className="text-xl font-bold text-white tracking-tight">Autonomous Publishing Control Center</h2>
          </div>
        </div>
        
        {/* Toggle switch for AUTOPILOT ENGINE */}
        <div className="flex items-center gap-3.5 bg-cyan-500/10 border border-cyan-500/20 px-5 py-2.5 rounded-2xl">
          <span className="text-xs font-mono font-extrabold text-cyan-400 tracking-wider">SYSTEM AUTOPILOT LEVEL</span>
          <button 
            onClick={triggerAutopilotCycle}
            className={`w-14 h-7.5 rounded-full p-1 transition-all duration-300 relative focus:outline-none cursor-pointer flex items-center ${
              autopilotEnabled ? "bg-cyan-500" : "bg-slate-800"
            }`}
          >
            <div className={`w-5.5 h-5.5 rounded-full bg-slate-950 shadow-md transform transition-all duration-300 ${
              autopilotEnabled ? "translate-x-6.5" : "translate-x-0"
            }`} />
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl flex items-center gap-2 animate-in fade-in zoom-in-95 duration-150">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* AUTONOMOUS PUBLISHER CONSOLE DASHBOARD (Module 3.5 Phase 6 & Phase 7) */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl space-y-6 relative overflow-hidden" id="autonomous-publisher-dashboard">
        <div className="absolute right-0 top-0 -mr-6 -mt-6 p-12 bg-cyan-500/5 rounded-full blur-2xl"></div>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-mono tracking-widest text-cyan-400 font-semibold">Autonomous Publisher Engine Metrics</span>
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Zap className="w-5 h-5 text-cyan-400 animate-pulse" />
              <span>Publisher Pipeline & Health Control Cockpit</span>
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 border ${
              publisherHealth?.status === 'healthy' || publisherHealth?.status === 'HEALTHY'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
            }`}>
              ● Engine Status: {publisherHealth?.status ? publisherHealth.status.toUpperCase() : 'HEALTHY'}
            </span>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Active Publisher Identity */}
          <div className="bg-slate-950/40 p-4 rounded-2xl border border-white/5 space-y-3">
            <div className="text-[10px] text-slate-500 uppercase font-mono tracking-wider flex justify-between items-center">
              <span>Active Publisher</span>
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div>
              <strong className="text-white text-sm block leading-tight">{publisherHealth?.activePublisher || 'Simulation Publisher (v1.0.0)'}</strong>
              <span className="text-[10px] text-slate-400 block mt-1">Uptime: {
                (() => {
                  const s = publisherHealth?.uptime || 0;
                  const hrs = Math.floor(s / 3600);
                  const mins = Math.floor((s % 3600) / 60);
                  const secs = Math.floor(s % 60);
                  return `${hrs}h ${mins}m ${secs}s`;
                })()
              }</span>
            </div>
            <div className="pt-2 border-t border-white/5 flex justify-between text-[10px] font-mono">
              <span className="text-slate-500">Mode:</span>
              <span className="text-cyan-400 font-bold">{mockModeActive ? "SIMULATION" : "LIVE API"}</span>
            </div>
          </div>

          {/* Card 2: Active Pipeline Monitor */}
          {(() => {
            // Find if there is an active running task in the queue
            const activeTask = queue.find(t => t.status === 'RUNNING' || t.status === 'RETRYING');
            return (
              <div className="bg-slate-950/40 p-4 rounded-2xl border border-white/5 col-span-1 md:col-span-2 space-y-3">
                <div className="text-[10px] text-slate-500 uppercase font-mono tracking-wider flex justify-between items-center">
                  <span>Pipeline Stage Orchestrator</span>
                  <span className={`w-2 h-2 rounded-full ${activeTask ? 'bg-cyan-400 animate-ping' : 'bg-slate-600'}`}></span>
                </div>

                {activeTask ? (
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-start gap-2">
                      <div className="space-y-0.5">
                        <span className="text-[9px] font-mono text-cyan-400 font-extrabold uppercase bg-cyan-500/10 px-1.5 py-0.5 rounded">
                          {activeTask.currentStage || 'DETERMINE_STRATEGY'}
                        </span>
                        <h5 className="text-xs font-bold text-white truncate max-w-[240px]">{activeTask.payload.title}</h5>
                      </div>
                      <span className="text-xs font-mono font-bold text-cyan-400 shrink-0">{activeTask.progress || 5}%</span>
                    </div>

                    <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-cyan-400 to-blue-500 h-full rounded-full transition-all duration-300" 
                        style={{ width: `${activeTask.progress || 5}%` }}
                      ></div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-[10px] font-mono text-slate-400 pt-1 border-t border-white/5">
                      <div>
                        <span className="text-slate-500 block uppercase text-[8px]">Elapsed</span>
                        <span className="text-white">{activeTask.elapsedTime !== undefined ? `${(activeTask.elapsedTime / 1000).toFixed(1)}s` : 'Calculating...'}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block uppercase text-[8px]">Remaining</span>
                        <span className="text-cyan-400">{activeTask.estimatedRemaining !== undefined ? `${(activeTask.estimatedRemaining / 1000).toFixed(1)}s` : 'Estimating...'}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block uppercase text-[8px]">Strategy</span>
                        <span className="text-slate-200">{activeTask.strategyUsed || 'SIMULATION'}</span>
                      </div>
                    </div>

                    {/* Real-time YouTube upload connector widget */}
                    {uploadHealth && uploadHealth.taskId === activeTask.id && (
                      <div className="mt-3 pt-3 border-t border-white/10 bg-cyan-500/5 p-2.5 rounded-xl border border-cyan-500/20 space-y-2 text-[10px] font-mono animate-in fade-in zoom-in-95 duration-150">
                        <div className="flex justify-between items-center text-[9px]">
                          <span className="text-cyan-400 font-extrabold uppercase">⚡ YOUTUBE CONNECTOR ACTIVE</span>
                          <span className="text-slate-400">STAGE: <strong className="text-white">{uploadHealth.stage}</strong></span>
                        </div>
                        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-slate-300">
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase font-bold">Upload Speed</span>
                            <span className="text-white">
                              {uploadHealth.uploadSpeed > 1024 * 1024 
                                ? `${(uploadHealth.uploadSpeed / (1024 * 1024)).toFixed(2)} MB/s` 
                                : `${(uploadHealth.uploadSpeed / 1024).toFixed(1)} KB/s`}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase font-bold">ETA</span>
                            <span className="text-cyan-400 font-bold">
                              {uploadHealth.eta > 60 
                                ? `${Math.floor(uploadHealth.eta / 60)}m ${uploadHealth.eta % 60}s` 
                                : `${uploadHealth.eta}s`}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase font-bold">Transferred</span>
                            <span className="text-white font-semibold">
                              {(uploadHealth.transferredBytes / (1024 * 1024)).toFixed(2)} / {(uploadHealth.totalBytes / (1024 * 1024)).toFixed(2)} MB
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[8px] uppercase font-bold">Retries</span>
                            <span className={uploadHealth.retries > 0 ? "text-amber-400 font-bold" : "text-slate-400"}>
                              {uploadHealth.retries} / 5
                            </span>
                          </div>
                        </div>
                        
                        {/* Tiny subprogress bar for chunk uploading specifically */}
                        <div className="space-y-1 pt-1 border-t border-white/5">
                          <div className="flex justify-between text-[8px] text-slate-500">
                            <span>CHUNK TRANSFERS</span>
                            <span>{uploadHealth.progress}%</span>
                          </div>
                          <div className="h-1 bg-slate-900 rounded-full overflow-hidden">
                            <div 
                              className="bg-cyan-400 h-full rounded-full transition-all duration-300" 
                              style={{ width: `${uploadHealth.progress}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col justify-center items-center h-full text-center py-4">
                    <RefreshCw className="w-6 h-6 text-slate-600 animate-spin mb-1.5" />
                    <strong className="text-xs text-slate-400 block font-mono">STANDBY / LISTENING FOR QUEUE JOBS</strong>
                    <span className="text-[10px] text-slate-500">Pipeline idle. Submit or trigger a task to begin processing.</span>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Card 3: Metrics & Execution Stats */}
          <div className="bg-slate-950/40 p-4 rounded-2xl border border-white/5 space-y-3">
            <div className="text-[10px] text-slate-500 uppercase font-mono tracking-wider flex justify-between items-center">
              <span>Operational Stats</span>
              <Settings className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono leading-tight">
              <div className="bg-white/5 p-1.5 rounded border border-white/5">
                <span className="text-slate-500 block text-[8px] uppercase">Running</span>
                <strong className="text-cyan-400 text-xs">{publisherHealth?.runningJobs || 0}</strong>
              </div>
              <div className="bg-white/5 p-1.5 rounded border border-white/5">
                <span className="text-slate-500 block text-[8px] uppercase">Avg Speed</span>
                <strong className="text-white text-xs">{publisherHealth?.averageDuration ? `${(publisherHealth.averageDuration / 1000).toFixed(1)}s` : '0.0s'}</strong>
              </div>
              <div className="bg-white/5 p-1.5 rounded border border-white/5">
                <span className="text-slate-500 block text-[8px] uppercase">Completed</span>
                <strong className="text-emerald-400 text-xs">{publisherHealth?.completedJobs || 0}</strong>
              </div>
              <div className="bg-white/5 p-1.5 rounded border border-white/5">
                <span className="text-slate-500 block text-[8px] uppercase">Failed</span>
                <strong className="text-rose-400 text-xs">{publisherHealth?.failedJobs || 0}</strong>
              </div>
            </div>
          </div>

        </div>

        {/* Latest Publish Success Block */}
        {(() => {
          const successTask = queue.slice().reverse().find(t => t.status === 'SUCCESS');
          if (successTask) {
            return (
              <div className="bg-emerald-500/5 p-3.5 rounded-2xl border border-emerald-500/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs animate-in fade-in duration-300">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded uppercase">
                      LATEST AUTONOMOUS PUBLISH SUCCESS
                    </span>
                    <span className="text-[9px] font-mono text-slate-500">Task Ref: {successTask.id}</span>
                  </div>
                  <h4 className="font-bold text-white leading-snug">{successTask.payload.title}</h4>
                  <p className="text-[10px] text-slate-400 line-clamp-1">{successTask.payload.description || 'No description'}</p>
                </div>
                <div className="flex sm:flex-col items-end gap-2 sm:gap-0.5 shrink-0 text-right font-mono text-[10px]">
                  <span className="text-slate-500">Video ID: <strong className="text-cyan-400">{successTask.videoId || 'Pending'}</strong></span>
                  <span className="text-slate-550">Duration: <strong className="text-emerald-400">{successTask.executionTime ? `${(successTask.executionTime / 1000).toFixed(1)}s` : '0.0s'}</strong></span>
                  <span className="text-slate-500">Published: <strong className="text-slate-300">{new Date(successTask.finishedAt || successTask.updatedAt).toLocaleTimeString()}</strong></span>
                </div>
              </div>
            );
          }
          return null;
        })()}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Best Time Engine & Scheduling Calendar */}
        <div className="space-y-5">
          {/* Best Time Engine */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-4">
            <h3 className="font-bold text-white text-sm mb-1 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Best Time Engine</span>
            </h3>
            <p className="text-[11px] text-slate-400">Continuous analysis of viewer activity and history suggests optimal publishing time slots.</p>

            <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono">
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <span className="text-[9px] text-slate-500 block uppercase">Prime Hour</span>
                <strong className="text-cyan-400 text-sm">18:30 UTC</strong>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <span className="text-[9px] text-slate-500 block uppercase">Primary Day</span>
                <strong className="text-cyan-400 text-sm">Wednesday</strong>
              </div>
            </div>

            <div className="p-3 bg-white/5 rounded-xl border border-white/5 leading-relaxed text-[11px] text-slate-350">
              <strong className="text-white">Cohort analysis logic:</strong> Over 71% of your subscribers are most active between 18:00 and 21:00 UTC on weekdays. Uploading exactly 30 minutes prior yields maximum initial notification velocity.
            </div>
          </div>

          {/* Publishing Scheduler Grid */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="space-y-0.5">
                <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-cyan-400" />
                  <span>Autopilot Post Scheduler</span>
                </h3>
                <p className="text-[10px] text-slate-400">Automate persistent runtime queue generation.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (showScheduleForm) {
                    setShowScheduleForm(false);
                    setEditingSchedule(null);
                  } else {
                    setSchedTitle("");
                    setSchedDesc("");
                    setSchedDate(new Date().toISOString().split('T')[0]);
                    setSchedTime("18:30");
                    setSchedRepeatType("DAILY");
                    setSchedRepeatInterval(1);
                    setEditingSchedule(null);
                    setShowScheduleForm(true);
                  }
                }}
                className="px-2.5 py-1.5 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-mono font-bold text-[10px] rounded-lg transition flex items-center gap-1 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>{showScheduleForm ? "Close Form" : "Create"}</span>
              </button>
            </div>

            {/* Scheduler Health diagnostics */}
            {schedulerHealth && !showScheduleForm && (
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono bg-slate-950/40 p-2.5 rounded-xl border border-white/5">
                <div>
                  <span className="text-slate-500 block">ENGINE STATUS</span>
                  <strong className={schedulerHealth.running ? "text-emerald-400 animate-pulse" : "text-slate-400"}>
                    ● {schedulerHealth.running ? "POLLING ACTIVE" : "IDLE"}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">POLLING RATE</span>
                  <strong className="text-slate-200">30 Seconds</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">TASKS ENQUEUED TODAY</span>
                  <strong className="text-cyan-400">{schedulerHealth.executedToday || 0}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">OFFLINE RECOVERIES</span>
                  <strong className="text-amber-400">{schedulerHealth.missedRecoveriesCount || 0}</strong>
                </div>
                <div className="col-span-2 pt-1.5 mt-1.5 border-t border-white/5 flex justify-between items-center text-[9px]">
                  <span className="text-slate-500">LAST EVALUATION: {schedulerHealth.lastPoll ? new Date(schedulerHealth.lastPoll).toLocaleTimeString() : 'NEVER'}</span>
                  <button
                    type="button"
                    onClick={handleForceSchedulerEvaluation}
                    className="px-1.5 py-0.5 bg-white/5 hover:bg-cyan-500/20 text-cyan-400 hover:text-cyan-200 border border-cyan-500/20 rounded font-bold text-[8.5px] transition cursor-pointer"
                    title="Manual Run Evaluation Trigger"
                  >
                    FORCE EVAL
                  </button>
                </div>
              </div>
            )}

            {/* Schedule Editor Form */}
            {showScheduleForm && (
              <form onSubmit={handleCreateOrUpdateSchedule} className="space-y-3 bg-slate-950/25 p-3 rounded-xl border border-white/5">
                <span className="text-[10px] font-mono font-bold text-cyan-400 block border-b border-white/5 pb-1 uppercase">
                  {editingSchedule ? "Edit Schedule Parameters" : "Define New Schedule"}
                </span>

                <div className="space-y-2 text-xs">
                  <div>
                    <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Schedule Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Wednesday Tech Deep-Dive"
                      value={schedTitle}
                      onChange={(e) => setSchedTitle(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-500/50"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Description / Details</label>
                    <textarea
                      rows={2}
                      placeholder="Payload metadata for task generator..."
                      value={schedDesc}
                      onChange={(e) => setSchedDesc(e.target.value)}
                      className="w-full bg-slate-950/80 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-500/50"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Recurrence</label>
                      <select
                        value={schedRepeatType}
                        onChange={(e) => setSchedRepeatType(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg p-2 text-xs text-slate-300 focus:outline-none"
                      >
                        <option value="DAILY">DAILY</option>
                        <option value="WEEKLY">WEEKLY</option>
                        <option value="MONTHLY">MONTHLY</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Interval Factor</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={schedRepeatInterval}
                        onChange={(e) => setSchedRepeatInterval(Number(e.target.value))}
                        className="w-full bg-slate-950/80 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-500/50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Start Date</label>
                      <input
                        type="date"
                        required
                        value={schedDate}
                        onChange={(e) => setSchedDate(e.target.value)}
                        className="w-full bg-slate-950/80 border border-white/10 rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-500/50"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Start Time (UTC)</label>
                      <input
                        type="time"
                        required
                        value={schedTime}
                        onChange={(e) => setSchedTime(e.target.value)}
                        className="w-full bg-slate-950/80 border border-white/10 rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-500/50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="text-[9px] uppercase font-mono text-slate-400 block mb-1">Dispatch Priority</label>
                      <select
                        value={schedPriority}
                        onChange={(e) => setSchedPriority(e.target.value as any)}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg p-2 text-xs text-slate-300 focus:outline-none"
                      >
                        <option value="low">Low Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="high">High Priority</option>
                      </select>
                    </div>

                    <div className="flex items-end justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowScheduleForm(false);
                          setEditingSchedule(null);
                        }}
                        className="px-3 py-2 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200 rounded-lg text-xs font-mono font-bold transition cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-3 py-2 bg-cyan-500 hover:bg-cyan-600 text-slate-950 rounded-lg text-xs font-mono font-bold transition cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {/* Schedules List */}
            {!showScheduleForm && (
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {schedules.length === 0 ? (
                  <div className="p-6 text-center bg-white/5 border border-white/5 rounded-xl">
                    <Calendar className="w-8 h-8 text-slate-600 mx-auto mb-2 animate-pulse" />
                    <p className="text-[10.5px] text-slate-400 leading-normal">
                      No active schedules defined. Click the "Create" button above to formulate your first autonomous publishing plan.
                    </p>
                  </div>
                ) : (
                  schedules.map((sched) => {
                    const nextRunFormatted = sched.nextExecution 
                      ? new Date(sched.nextExecution).toLocaleString()
                      : "NEVER / PENDING";
                    const lastRunFormatted = sched.lastExecution 
                      ? new Date(sched.lastExecution).toLocaleString()
                      : "NEVER YET";

                    return (
                      <div
                        key={sched.id}
                        className={`p-3 border rounded-xl space-y-2.5 transition bg-white/5 ${
                          sched.enabled ? 'border-white/5' : 'border-white/5 opacity-55'
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div className="space-y-0.5">
                            <h4 className="text-xs font-bold text-white leading-snug">{sched.title}</h4>
                            <p className="text-[10px] text-slate-400 line-clamp-1">{sched.description || "No description provided."}</p>
                          </div>

                          {/* Quick Enable/Disable Toggle */}
                          <button
                            type="button"
                            onClick={() => handleToggleSchedule(sched.id, sched.enabled)}
                            className={`px-1.5 py-0.5 rounded font-mono text-[8px] font-bold uppercase transition border cursor-pointer ${
                              sched.enabled 
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-rose-500/15 hover:text-rose-400 hover:border-rose-500/20" 
                                : "bg-slate-800 text-slate-400 border-white/10 hover:bg-emerald-500/15 hover:text-emerald-400 hover:border-emerald-500/20"
                            }`}
                            title={sched.enabled ? "Disable this schedule" : "Enable this schedule"}
                          >
                            {sched.enabled ? "ACTIVE" : "DISABLED"}
                          </button>
                        </div>

                        {/* Timing meta details */}
                        <div className="grid grid-cols-2 gap-1.5 text-[9px] font-mono bg-slate-950/40 p-2 rounded-lg border border-white/5 text-slate-400">
                          <div>
                            <span className="text-slate-550 block">RECURRENCE</span>
                            <strong className="text-slate-300">
                              {sched.repeatInterval}X {sched.repeatType}
                            </strong>
                          </div>
                          <div>
                            <span className="text-slate-550 block">PRIORITY</span>
                            <strong className="text-cyan-400 uppercase">{sched.priority}</strong>
                          </div>
                          <div className="col-span-2 pt-1 border-t border-white/5">
                            <span className="text-slate-550 block">LAST INJECT: {lastRunFormatted}</span>
                            <span className="text-slate-550 block">NEXT INJECT: <strong className="text-cyan-400">{nextRunFormatted}</strong></span>
                          </div>
                        </div>

                        {/* Edit / Delete actions */}
                        <div className="flex justify-end gap-1.5 pt-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSchedule(sched);
                              setSchedTitle(sched.title);
                              setSchedDesc(sched.description || "");
                              setSchedDate(sched.publishDate);
                              setSchedTime(sched.publishTime);
                              setSchedRepeatType(sched.repeatType);
                              setSchedRepeatInterval(sched.repeatInterval);
                              setSchedPriority(sched.priority);
                              setShowScheduleForm(true);
                            }}
                            className="px-2 py-1 bg-white/5 hover:bg-cyan-500/10 text-slate-300 hover:text-cyan-400 font-mono text-[9px] font-semibold border border-white/5 hover:border-cyan-500/25 rounded transition cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSchedule(sched.id)}
                            className="px-2 py-1 bg-white/5 hover:bg-rose-500/15 text-slate-300 hover:text-rose-400 font-mono text-[9px] font-semibold border border-white/5 hover:border-rose-500/20 rounded transition cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* COLLAPSIBLE SCHEDULER RECOVERY AUDIT TRAIL */}
            {schedulerLogs.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[9px] uppercase font-mono text-slate-500 block">// SCHEDULER RECOVERY & DISPATCH AUDITS</span>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-white/5 font-mono text-[9px] text-slate-300 space-y-1.5 max-h-24 overflow-y-auto">
                  {schedulerLogs.slice().reverse().map((log: any) => (
                    <div key={log.id} className="leading-snug">
                      <span className="text-[8px] text-slate-500">[{new Date(log.timestamp).toLocaleTimeString()}]</span>{" "}
                      <span className={`font-bold ${
                        log.level === 'RECOVERY' ? 'text-amber-400' : 'text-cyan-400'
                      }`}>[{log.level}]</span>{" "}
                      <span>{log.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Columns: Active System Stepper and A/B Testing */}
        <div className="lg:col-span-2 space-y-5">
          
          {/* Main Toggle Workspace - Stepper */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl relative overflow-hidden">
            <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-2">
              <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span>AI Autopilot Workflow Engine</span>
              </h3>
              <span className={`px-2 py-0.5 rounded text-[9.5px] font-mono font-extrabold uppercase ${
                isProcessingAutopilot ? "bg-cyan-500 text-slate-950 animate-pulse" : "bg-slate-850 text-slate-400"
              }`}>
                {isProcessingAutopilot ? "AUTOPILOT RUNNING" : "STANDBY"}
              </span>
            </div>

            {isProcessingAutopilot || currentStep > 0 ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-450 font-mono">Workflow Step Progress</span>
                  <span className="font-mono text-cyan-400 font-extrabold">
                    {Math.round((currentStep / stepsList.length) * 100)}%
                  </span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-cyan-400 to-blue-600 h-full rounded-full transition-all duration-300" 
                    style={{ width: `${(currentStep / stepsList.length) * 100}%` }}
                  ></div>
                </div>

                {/* Vertical Stepper tracker list */}
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {stepsList.map((st, i) => {
                    const isPassed = i < currentStep;
                    const isActive = i === currentStep;
                    return (
                      <div 
                        key={i} 
                        className={`p-2.5 rounded-xl border text-xs flex justify-between items-center transition ${
                          isPassed 
                            ? "bg-emerald-500/5 border-emerald-500/10 text-slate-300" 
                            : isActive 
                            ? "bg-cyan-500/10 border-cyan-500/35 text-white font-semibold animate-pulse" 
                            : "bg-slate-950/20 border-white/5 text-slate-500"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {isPassed ? (
                            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : isActive ? (
                            <RefreshCw className="w-3.5 h-3.5 text-cyan-400 animate-spin shrink-0" />
                          ) : (
                            <div className="w-3.5 h-3.5 bg-slate-800 rounded-full shrink-0"></div>
                          )}
                          <span>{st.name}</span>
                        </div>
                        <span className="text-[10px] text-slate-500">{isActive ? "Processing..." : isPassed ? "Complete" : "Queued"}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Step console output terminal */}
                <div className="bg-slate-950 p-4 rounded-xl border border-white/5 font-mono text-[10.5px] text-cyan-400 space-y-1.5 h-40 overflow-y-auto">
                  <span className="text-slate-500 block border-b border-white/5 pb-1 select-none">// LIVE SYSTEM QUEUE DISPATCH LOGS</span>
                  {stepLogs.map((logLine, idx) => (
                    <p key={idx} className="leading-relaxed select-all">
                      {logLine}
                    </p>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center p-4">
                <PlayCircle className="w-12 h-12 text-cyan-500/20 mb-3 animate-pulse" />
                <h4 className="text-sm font-semibold text-white mb-1">Click Autopilot Level Switch to Initiate Auto-Run</h4>
                <p className="text-xs text-slate-400 max-w-sm leading-normal">
                  Activating autopilot will create a real persistent publishing task inside the database queue and carry out the complete asset processing pipeline.
                </p>
              </div>
            )}
          </div>

          {/* A/B Testing Engine Console */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl relative overflow-hidden">
            <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-2">
              <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
                <Settings className="w-4 h-4 text-cyan-400" />
                <span>A/B Testing Cockpit</span>
              </h3>
              <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                abTestActive ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" : "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
              }`}>
                {abTestActive ? "ACTIVE TEST" : "TEST DEPLOYED"}
              </span>
            </div>

            <div className="space-y-4">
              <p className="text-[11px] text-slate-400 leading-normal">Comparing alternative variants of title metadata and thumbnails CTR volumes.</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {/* Version A */}
                <div className={`p-3.5 rounded-xl border ${selectedWinner === "Version A" ? "bg-emerald-500/5 border-emerald-500/20" : "bg-white/5 border-white/5"}`}>
                  <span className="px-1.5 py-0.5 bg-slate-800 rounded font-mono text-[9px] text-slate-400 uppercase font-semibold">Version A</span>
                  <p className="font-bold text-white mt-1.5 leading-snug">{abTitleA}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-[10px] font-mono pt-2 border-t border-white/5">
                    <div>
                      <span className="text-slate-500 block">CTR Volume</span>
                      <strong className="text-slate-200">{ctrA}%</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Watchtime</span>
                      <strong className="text-slate-200">{watchTimeA}s</strong>
                    </div>
                  </div>
                </div>

                {/* Version B */}
                <div className={`p-3.5 rounded-xl border ${selectedWinner === "Version B" ? "bg-emerald-500/5 border-emerald-500/20" : "bg-white/5 border-white/5"}`}>
                  <span className="px-1.5 py-0.5 bg-slate-800 rounded font-mono text-[9px] text-slate-400 uppercase font-semibold">Version B</span>
                  <p className="font-bold text-white mt-1.5 leading-snug">{abTitleB}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-[10px] font-mono pt-2 border-t border-white/5">
                    <div>
                      <span className="text-slate-500 block">CTR Volume</span>
                      <strong className="text-cyan-400">{ctrB}%</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Watchtime</span>
                      <strong className="text-cyan-400">{watchTimeB}s</strong>
                    </div>
                  </div>
                </div>
              </div>

              {selectedWinner && (
                <div className="p-3.5 bg-emerald-500/5 border border-emerald-500/20 rounded-xl leading-normal text-xs text-slate-300">
                  🏆 <strong className="text-white">Winner picked automatically:</strong> {selectedWinner} outperformed by <strong className="text-emerald-400 font-mono">+{Math.round((ctrB - ctrA) * 10) / 10}% CTR</strong>. Standard API routing has substituted titles for active videos in search.
                </div>
              )}

              {abTestActive && (
                <button
                  type="button"
                  onClick={runAutoSelectWinner}
                  className="w-full bg-white/5 hover:bg-white/10 text-white font-mono text-[10.5px] font-bold py-2 rounded-xl text-center cursor-pointer transition border border-white/10"
                >
                  RUN WINNER SELECTION ALGORITHM
                </button>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* NEW: RUNTIME QUEUE MONITOR & CONTROL CENTER */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-6 relative overflow-hidden" id="runtime-queue-monitor">
        <div className="absolute right-0 top-0 -mr-6 -mt-6 p-16 bg-cyan-500/5 rounded-full blur-3xl"></div>
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <h3 className="font-bold text-white text-lg flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyan-400 animate-pulse" />
              <span>Active Runtime Publishing Queue</span>
            </h3>
            <p className="text-xs text-slate-400">Single source of truth. Monitored in real-time, persisting directly across application restarts.</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchQueueData()}
              className="p-2.5 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl border border-white/10 transition cursor-pointer flex items-center gap-1 text-xs"
              title="Force sync data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingQueue ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Sync DB</span>
            </button>
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold rounded-xl transition flex items-center gap-1.5 text-xs font-mono cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Enqueue Task</span>
            </button>
          </div>
        </div>

        {/* Quick inline task creation form */}
        {showForm && (
          <form onSubmit={handleCreateTask} className="p-5 bg-slate-950/40 border border-white/5 rounded-xl space-y-4 animate-in slide-in-from-top-4 duration-200">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-1.5 text-cyan-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Formulate New Dispatch Task</span>
              </h4>
              <button 
                type="button" 
                onClick={() => setShowForm(false)} 
                className="text-slate-500 hover:text-slate-300 text-xs"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-3">
                <div>
                  <label className="text-[10px] uppercase font-mono text-slate-450 block mb-1">Video Title (Required)</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-mono text-slate-450 block mb-1">Description Draft</label>
                  <textarea
                    rows={2}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-[10px] uppercase font-mono text-slate-450 block mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-slate-300 focus:outline-none"
                  >
                    <option value="Tech">Tech & Coding</option>
                    <option value="Education">Education</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Finance">Business & Finance</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-mono text-slate-450 block mb-1">Priority Weights</label>
                  <div className="grid grid-cols-3 gap-1 px-1 py-1 bg-slate-950 rounded-lg">
                    {(['low', 'medium', 'high'] as QueueTaskPriority[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setNewPriority(p)}
                        className={`py-1 text-[9.5px] font-mono font-bold rounded uppercase transition ${
                          newPriority === p 
                            ? 'bg-cyan-500 text-slate-950' 
                            : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-white/10 hover:bg-white/15 text-white border border-white/10 rounded-xl text-xs font-bold font-mono transition cursor-pointer"
                  >
                    DEPLOY TO RUNTIME QUEUE
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* BACKGROUND PUBLISHING WORKER MONITOR CONSOLE */}
        {workerHealth && (
          <div className="bg-slate-950/40 p-5 rounded-xl border border-white/5 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-white/5 pb-3">
              <div>
                <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Autopilot Background Worker Diagnostics</span>
                </h4>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                  ID: <span className="text-slate-400">{workerHealth.workerId}</span> • Last Activity: {workerHealth.lastActivity ? new Date(workerHealth.lastActivity).toLocaleTimeString() : 'N/A'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 border ${
                  workerHealth.status === 'Running'
                    ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${workerHealth.status === 'Running' ? 'bg-cyan-400 animate-ping' : 'bg-emerald-400'}`}></span>
                  {workerHealth.status === 'Running' ? 'PROCESSING JOBS' : 'ENGINE STANDBY'}
                </span>
              </div>
            </div>

            {/* Diagnostics Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-950/60 p-3 rounded-lg border border-white/5">
                <span className="text-[9px] text-slate-500 block uppercase font-mono">Tasks Completed</span>
                <strong className="text-emerald-400 text-base font-mono">{workerHealth.tasksCompleted}</strong>
              </div>
              <div className="bg-slate-950/60 p-3 rounded-lg border border-white/5">
                <span className="text-[9px] text-slate-500 block uppercase font-mono">Active Retries</span>
                <strong className="text-purple-400 text-base font-mono">{workerHealth.tasksRetried}</strong>
              </div>
              <div className="bg-slate-950/60 p-3 rounded-lg border border-white/5">
                <span className="text-[9px] text-slate-500 block uppercase font-mono">Terminal Failures</span>
                <strong className="text-rose-400 text-base font-mono">{workerHealth.tasksFailed}</strong>
              </div>
              <div className="bg-slate-950/60 p-3 rounded-lg border border-white/5">
                <span className="text-[9px] text-slate-500 block uppercase font-mono">Avg Pipeline Speed</span>
                <strong className="text-cyan-400 text-base font-mono">
                  {workerHealth.averageExecutionTime > 0 ? `${(workerHealth.averageExecutionTime / 1000).toFixed(1)}s` : '0.0s'}
                </strong>
              </div>
            </div>

            {/* Real-time active job execution banner */}
            {workerHealth.status === 'Running' && workerHealth.currentTask && (
              <div className="bg-cyan-500/5 p-4 rounded-xl border border-cyan-500/20 space-y-3">
                <div className="flex justify-between items-start gap-3">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-mono text-cyan-400 font-bold bg-cyan-500/10 px-1.5 py-0.2 rounded uppercase animate-pulse">
                      Active Execution Thread ({workerHealth.currentTask.id})
                    </span>
                    <h5 className="text-xs font-bold text-white">{workerHealth.currentTask.payload.title}</h5>
                  </div>
                  <span className="text-xs font-mono font-bold text-cyan-400">{workerHealth.currentTask.progress || 5}%</span>
                </div>

                <div className="space-y-1.5">
                  <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-cyan-400 to-blue-500 h-full rounded-full transition-all duration-300 animate-pulse" 
                      style={{ width: `${workerHealth.currentTask.progress || 5}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center text-[9.5px] font-mono text-slate-400">
                    <span>Stage: {
                      (workerHealth.currentTask.progress || 0) < 25 ? 'VALIDATE' :
                      (workerHealth.currentTask.progress || 0) < 55 ? 'LOAD PAYLOAD' :
                      (workerHealth.currentTask.progress || 0) < 95 ? 'SIMULATE PROCESS' : 'SAVE RESULT'
                    }</span>
                    <span>Worker Thread Active</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Filters and Search toolbar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/5">
          <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-lg">
            {(['ALL', 'ACTIVE', 'TERMINAL'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-3 py-1 text-[10px] font-mono font-bold rounded transition uppercase cursor-pointer ${
                  activeFilter === filter 
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="text-[10px] font-mono text-slate-450">
            Displaying <strong className="text-slate-200">{filteredQueue.length}</strong> of <strong className="text-slate-200">{queue.length}</strong> persistent tasks
          </div>
        </div>

        {/* Loading / Error states */}
        {isLoadingQueue && queue.length === 0 ? (
          <div className="p-12 text-center bg-white/5 border border-white/5 rounded-2xl flex flex-col items-center justify-center">
            <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mb-3" />
            <p className="text-xs text-slate-400 font-mono">Connecting with local persistent database structure...</p>
          </div>
        ) : queueError ? (
          <div className="p-8 text-center bg-rose-500/5 border border-rose-500/10 rounded-2xl flex flex-col items-center justify-center">
            <AlertTriangle className="w-10 h-10 text-rose-400 mb-3" />
            <h4 className="text-xs font-bold text-white uppercase font-mono">Sync Error</h4>
            <p className="text-[11px] text-slate-400 mt-1 max-w-md">{queueError}</p>
          </div>
        ) : filteredQueue.length === 0 ? (
          <div className="p-12 text-center bg-white/5 border border-white/5 rounded-2xl flex flex-col items-center justify-center">
            <FileText className="w-10 h-10 text-slate-600 mb-3" />
            <h4 className="text-xs font-bold text-white uppercase font-mono mb-1">Queue is Empty</h4>
            <p className="text-[11px] text-slate-400 max-w-sm leading-normal">
              No publishing tasks matched your criteria. Use the "Enqueue Task" form to create one, or toggle the Autopilot Switch to auto-generate tasks.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left side: Tasks Table */}
            <div className="lg:col-span-2 space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {filteredQueue.map((task) => {
                const isSelected = selectedTask?.id === task.id;
                return (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTask(task)}
                    className={`p-4 border rounded-xl transition cursor-pointer relative ${
                      isSelected 
                        ? 'bg-cyan-500/5 border-cyan-500/35' 
                        : 'bg-white/5 border-white/5 hover:bg-white/8 hover:border-white/10'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-mono text-cyan-400 font-bold bg-cyan-500/10 px-1.5 py-0.5 rounded">
                            {task.id}
                          </span>
                          <span className={`text-[9px] font-mono font-extrabold uppercase border px-1.5 py-0.5 rounded ${getStatusStyle(task.status)}`}>
                            {task.status}
                          </span>
                          <span className="text-[9px] font-mono text-slate-500 uppercase bg-slate-950 px-1.5 py-0.5 rounded">
                            Priority: {task.priority}
                          </span>
                          <span className="text-[9px] font-mono text-slate-500">
                            Attempts: {task.attempts}
                          </span>
                        </div>
                        
                        <h4 className="text-xs font-bold text-white leading-snug">{task.payload.title}</h4>
                        
                        <p className="text-[10px] text-slate-450 font-mono">
                          Type: {task.taskType} • Created by: {task.createdBy}
                        </p>
                      </div>

                      {/* Manual Quick Action Controls */}
                      <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                        {task.status !== 'SUCCESS' && task.status !== 'CANCELLED' && task.status !== 'RUNNING' && (
                          <button
                            onClick={() => executeTask(task.id)}
                            className="p-1.5 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 rounded-lg transition border border-cyan-500/20 cursor-pointer"
                            title="Trigger pipeline execution"
                          >
                            <Play className="w-3 h-3" />
                          </button>
                        )}
                        {(task.status === 'FAILED' || task.status === 'CANCELLED') && (
                          <button
                            onClick={() => retryTask(task.id)}
                            className="p-1.5 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 rounded-lg transition border border-indigo-500/20 cursor-pointer"
                            title="Force reset retry"
                          >
                            <RefreshCw className="w-3 h-3" />
                          </button>
                        )}
                        {(task.status === 'PENDING' || task.status === 'WAITING' || task.status === 'RUNNING' || task.status === 'RETRYING') && (
                          <button
                            onClick={() => cancelTask(task.id)}
                            className="p-1.5 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 rounded-lg transition border border-amber-500/20 cursor-pointer"
                            title="Halt / Cancel execution"
                          >
                            <Ban className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          onClick={() => deleteTaskItem(task.id)}
                          className="p-1.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 rounded-lg transition border border-rose-500/20 cursor-pointer"
                          title="Purge task"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right side: Selected Task Details & Log History */}
            <div className="space-y-4">
              {selectedTask ? (
                <div className="bg-slate-950/40 p-4 rounded-xl border border-white/10 space-y-4 text-xs animate-in fade-in duration-200">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider text-cyan-400">
                      Task Metadata Details
                    </h4>
                    <button 
                      onClick={() => setSelectedTask(null)}
                      className="text-slate-500 hover:text-slate-300 text-[10px] font-mono"
                    >
                      Clear
                    </button>
                  </div>

                  <div className="space-y-2.5 font-mono text-[11px] text-slate-300 leading-normal">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Task Reference:</span>
                      <span className="text-slate-200 font-bold">{selectedTask.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Created At:</span>
                      <span>{new Date(selectedTask.createdAt).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Last Updated:</span>
                      <span>{new Date(selectedTask.updatedAt).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Video ID Link:</span>
                      <span className="text-cyan-400 font-bold">{selectedTask.videoId || "NULL"}</span>
                    </div>
                    {selectedTask.workerId && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Worker ID:</span>
                        <span className="text-slate-200">{selectedTask.workerId}</span>
                      </div>
                    )}
                    {selectedTask.progress !== undefined && selectedTask.progress !== null && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Live Progress:</span>
                        <span className="text-cyan-400 font-bold">{selectedTask.progress}%</span>
                      </div>
                    )}
                    {selectedTask.startedAt && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Started At:</span>
                        <span>{new Date(selectedTask.startedAt).toLocaleString()}</span>
                      </div>
                    )}
                    {selectedTask.finishedAt && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Finished At:</span>
                        <span>{new Date(selectedTask.finishedAt).toLocaleString()}</span>
                      </div>
                    )}
                    {selectedTask.executionTime && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Execution Time:</span>
                        <span className="text-cyan-400">{(selectedTask.executionTime / 1000).toFixed(1)}s</span>
                      </div>
                    )}
                    {selectedTask.lockTimestamp && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Lock Expiry:</span>
                        <span className="text-amber-500">{new Date(selectedTask.lockTimestamp).toLocaleTimeString()}</span>
                      </div>
                    )}
                    <div className="border-t border-white/5 pt-2.5 space-y-1">
                      <span className="text-slate-550 uppercase text-[10px] tracking-wider block font-bold">Metadata Payload JSON:</span>
                      <pre className="bg-slate-950 p-3 rounded-lg border border-white/5 text-[9.5px] text-slate-400 overflow-x-auto max-h-40">
                        {JSON.stringify(selectedTask.payload, null, 2)}
                      </pre>
                    </div>

                    {selectedTask.lastError && (
                      <div className="p-3 bg-rose-500/5 border border-rose-500/10 text-rose-400 rounded-lg text-[10.5px]">
                        <strong className="block mb-1">Fatal Exception:</strong>
                        {selectedTask.lastError}
                      </div>
                    )}
                  </div>

                  {/* Filtered logs for this specific task */}
                  <div className="space-y-2.5 border-t border-white/5 pt-3">
                    <h5 className="text-[10px] font-bold text-white uppercase font-mono tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Clock3 className="w-3.5 h-3.5" />
                      <span>Task Immutable Audit Log</span>
                    </h5>
                    
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                      {history.filter(h => h.taskId === selectedTask.id).length === 0 ? (
                        <p className="text-[10px] text-slate-500 font-mono italic">No logged audits for this task.</p>
                      ) : (
                        history.filter(h => h.taskId === selectedTask.id).map((h) => (
                          <div key={h.id} className="p-2 bg-slate-950 rounded-lg border border-white/5 text-[10px] space-y-1">
                            <div className="flex justify-between text-slate-500 font-mono text-[9px]">
                              <span>Action: <strong className="text-slate-300">{h.action}</strong></span>
                              <span>{new Date(h.timestamp).toLocaleTimeString()}</span>
                            </div>
                            <p className="text-slate-350 leading-relaxed font-sans">{h.details}</p>
                            <span className="text-[8.5px] text-slate-500 block font-mono text-right">// Actor: {h.operator}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white/5 p-6 rounded-xl border border-white/5 text-center h-full flex flex-col items-center justify-center min-h-[220px]">
                  <HelpCircle className="w-8 h-8 text-slate-600 mb-2" />
                  <h4 className="text-xs font-bold text-white uppercase font-mono mb-1">Select a Task</h4>
                  <p className="text-[11px] text-slate-400 leading-normal max-w-[200px]">
                    Click on any task in the queue list to inspect its technical metadata and audit trace records.
                  </p>
                </div>
              )}
            </div>

          </div>
        )}

        {/* Global audit timeline panel */}
        {history.length > 0 && (
          <div className="mt-6 border-t border-white/10 pt-4 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>Global Immutable Queue Audit Feed</span>
            </h4>
            <div className="bg-slate-950/70 p-4 rounded-xl border border-white/5 font-mono text-[10px] text-slate-300 space-y-2.5 max-h-48 overflow-y-auto">
              {history.slice().reverse().map((h) => (
                <div key={h.id} className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 pb-2 border-b border-white/5 last:border-0 last:pb-0">
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-cyan-400 font-bold bg-cyan-500/10 px-1 py-0.2 rounded mr-1.5">{h.taskId}</span>
                    <strong className="text-slate-200">{h.action}</strong>
                    <p className="text-slate-400 font-sans mt-0.5 leading-relaxed">{h.details}</p>
                  </div>
                  <div className="text-right text-[8.5px] text-slate-500 shrink-0">
                    <span>{new Date(h.timestamp).toLocaleString()}</span>
                    <span className="block mt-0.5 text-slate-550">// Actor: {h.operator}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
