import React, { useState } from "react";
import { 
  Bell, 
  PlusCircle, 
  CheckCircle2, 
  HelpCircle, 
  Sparkles, 
  Mail, 
  MessageSquare, 
  Send, 
  Zap,
  Info
} from "lucide-react";
import { AlertWebhook } from "../types";

interface AlertsTabProps {
  alerts: AlertWebhook[];
  onSaveAlert: (alert: AlertWebhook) => void;
  onSendTestAlert: (platform: string) => void;
}

export default function AlertsTab({ alerts, onSaveAlert, onSendTestAlert }: AlertsTabProps) {
  const [platform, setPlatform] = useState<'email' | 'discord' | 'slack' | 'telegram'>('discord');
  const [endpoint, setEndpoint] = useState("");
  const [ctrDrop, setCtrDrop] = useState(true);
  const [retentionDrop, setRetentionDrop] = useState(true);
  const [accuracyDrop, setAccuracyDrop] = useState(true);
  const [newTrend, setNewTrend] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!endpoint) return;

    onSaveAlert({
      id: alerts[0]?.id || `alert-${Date.now()}`,
      platform,
      endpoint,
      enabled: true,
      events: {
        ctrDrop,
        retentionDrop,
        accuracyDrop,
        newTrend
      }
    });

    setEndpoint("");
  };

  const activeAlert = alerts[0] || {
    platform: 'discord',
    endpoint: '',
    enabled: false,
    events: { ctrDrop: true, retentionDrop: true, accuracyDrop: true, newTrend: true }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Strategic Header */}
      <div className="bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10 flex items-center gap-3.5">
        <div className="p-2.5 bg-cyan-500/10 border border-white/10 text-cyan-400 rounded-xl">
          <Bell className="w-5.5 h-5.5 animate-pulse" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Broadcast Webhooks & Alerts Engine</h2>
          <p className="text-xs text-slate-400">Configure instant Slack, Discord, Telegram, or Email notifications triggered when views or predictions anomaly occurs.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column: Add/Update Webhook Connection */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl">
          <h3 className="font-bold text-white text-sm mb-4 pb-3 border-b border-white/10">Configure Notification Endpoint</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[10.5px] uppercase font-mono tracking-wider text-slate-400 block mb-1">Target Integration Link</label>
              <select 
                value={platform}
                onChange={e => setPlatform(e.target.value as any)}
                className="w-full bg-white/10 border border-white/10 rounded-xl px-2.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 transition cursor-pointer select-none"
              >
                <option value="discord" className="bg-slate-950 text-white">Discord (JSON Webhook Connection)</option>
                <option value="slack" className="bg-slate-950 text-white">Slack (Incoming Link API)</option>
                <option value="telegram" className="bg-slate-950 text-white">Telegram Bot Endpoint</option>
                <option value="email" className="bg-slate-950 text-white">SMTP Email Routing</option>
              </select>
            </div>

            <div>
              <label className="text-[10.5px] uppercase font-mono tracking-wider text-slate-400 block mb-1">Webhook URL / Endpoint</label>
              <input 
                type="text" 
                value={endpoint}
                onChange={e => setEndpoint(e.target.value)}
                placeholder={platform === 'email' ? 'e.g. alert-recepient@domain.com' : 'e.g. https://discord.com/api/webhooks/...'}
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 transition select-all"
              />
            </div>

            {/* Checkbox Trigger Conditions */}
            <div>
              <span className="text-[10.5px] uppercase font-mono tracking-wider text-slate-400 block mb-2.5">Alert Trigger Conditions</span>
              
              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2.5 text-slate-300 py-1.5 cursor-pointer hover:text-white transition">
                  <input 
                    type="checkbox" 
                    checked={ctrDrop} 
                    onChange={e => setCtrDrop(e.target.checked)}
                    className="rounded text-cyan-400 accent-cyan-400 shrink-0 w-3.5 h-3.5" 
                  />
                  <span>Trigger when CTR drops dramatically (&lt; 4.0% views drift)</span>
                </label>

                <label className="flex items-center gap-2.5 text-slate-300 py-1.5 cursor-pointer hover:text-white transition">
                  <input 
                    type="checkbox" 
                    checked={retentionDrop} 
                    onChange={e => setRetentionDrop(e.target.checked)}
                    className="rounded text-cyan-400 accent-cyan-400 shrink-0 w-3.5 h-3.5" 
                  />
                  <span>Trigger when Retention drops below target audience averages</span>
                </label>

                <label className="flex items-center gap-2.5 text-slate-300 py-1.5 cursor-pointer hover:text-white transition">
                  <input 
                    type="checkbox" 
                    checked={accuracyDrop} 
                    onChange={e => setAccuracyDrop(e.target.checked)}
                    className="rounded text-cyan-400 accent-cyan-400 shrink-0 w-3.5 h-3.5" 
                  />
                  <span>Trigger when predictor accuracy drops below the 85.0% threshold</span>
                </label>

                <label className="flex items-center gap-2.5 text-slate-300 py-1.5 cursor-pointer hover:text-white transition">
                  <input 
                    type="checkbox" 
                    checked={newTrend} 
                    onChange={e => setNewTrend(e.target.checked)}
                    className="rounded text-cyan-400 accent-cyan-400 shrink-0 w-3.5 h-3.5" 
                  />
                  <span>Trigger alerts whenever high-scoring content trends emerge (Phase 4)</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-slate-950 rounded-xl py-2.5 px-4 text-xs font-bold transition active:scale-98 cursor-pointer shadow-md shadow-cyan-500/10"
            >
              SAVE ALERTS WEBHOOK
            </button>
          </form>
        </div>

        {/* Right column: Current Status & Send Webhook Simulator tests */}
        <div className="space-y-4">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl">
            <h3 className="font-bold text-white text-sm mb-4 pb-3 border-b border-white/10">Connected Webhooks Status</h3>
            
            {activeAlert.enabled && activeAlert.endpoint ? (
              <div className="space-y-4 select-text">
                <div className="flex items-center justify-between bg-white/5 p-4.5 rounded-xl border border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-cyan-500/10 text-cyan-400 border border-white/15 rounded-lg">
                      {activeAlert.platform === 'email' ? <Mail className="w-4.5 h-4.5" /> : <MessageSquare className="w-4.5 h-4.5" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-xs uppercase tracking-wide">{activeAlert.platform} Active connection</h4>
                      <p className="text-[10.5px] text-slate-400 truncate mt-0.5 max-w-[200px] select-all">{activeAlert.endpoint}</p>
                    </div>
                  </div>

                  <span className="inline-flex gap-1 items-center bg-emerald-500/10 text-emerald-400 font-mono text-[9px] py-0.5 px-2 rounded-full font-bold border border-emerald-555 border-emerald-500/10">
                    CONNECTED
                  </span>
                </div>

                <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                  <span className="text-[9.5px] uppercase font-mono tracking-wider text-slate-400 block">Trigger Events Active:</span>
                  <div className="grid grid-cols-2 gap-2 text-[10.5px] font-mono text-slate-400 font-medium">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${activeAlert.events.ctrDrop ? 'bg-cyan-453 bg-cyan-400' : 'bg-slate-600'}`}></span>
                      <span>CTR Watch: {activeAlert.events.ctrDrop ? 'Active' : 'Muted'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${activeAlert.events.retentionDrop ? 'bg-cyan-453 bg-cyan-400' : 'bg-slate-600'}`}></span>
                      <span>Retention: {activeAlert.events.retentionDrop ? 'Active' : 'Muted'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${activeAlert.events.accuracyDrop ? 'bg-cyan-453 bg-cyan-400' : 'bg-slate-600'}`}></span>
                      <span>Accuracy Limit: {activeAlert.events.accuracyDrop ? 'Active' : 'Muted'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${activeAlert.events.newTrend ? 'bg-cyan-453 bg-cyan-400' : 'bg-slate-600'}`}></span>
                      <span>Trend Scrape: {activeAlert.events.newTrend ? 'Active' : 'Muted'}</span>
                    </div>
                  </div>
                </div>

                {/* Send Test simulator */}
                <button
                  type="button"
                  onClick={() => onSendTestAlert(activeAlert.platform)}
                  className="w-full bg-white/10 border border-white/5 hover:border-white/20 active:scale-98 text-slate-200 py-2.5 px-4 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 text-cyan-400" />
                  <span>SIMULATE TEST NOTIFICATION BRUSH</span>
                </button>
              </div>
            ) : (
              <div className="text-center py-10 select-none text-slate-400 flex flex-col items-center justify-center">
                <Bell className="w-8 h-8 text-cyan-400 animate-pulse mb-2" />
                <p className="text-xs font-semibold text-white">No Broadcast Webhook Configured Yet.</p>
                <p className="text-[10px] text-slate-500 font-medium max-w-xs mt-1 leading-relaxed">Fill the parameters form to specify an active webhook connection.</p>
              </div>
            )}
          </div>

          <div className="bg-white/5 border border-white/10 p-5 rounded-2xl flex items-start gap-3">
            <Info className="w-4.5 h-4.5 text-cyan-450 text-cyan-400 shrink-0 mt-0.5" />
            <p className="text-[10.5px] text-slate-400 leading-normal">
              <strong>SMTP & Discord API webhooks payload structures:</strong> This application transmits standard HTTP POST payloads containing complete diagnostic arrays (including real views gaps, and training drift triggers) straight to your designated third-party channels for instant team synchronization.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
