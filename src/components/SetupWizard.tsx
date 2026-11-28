import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clapperboard,
  Info,
  KeyRound,
  RefreshCw,
  X,
  Youtube,
} from "lucide-react";

/**
 * S3: Wizard "Panduan Awal" — onboarding untuk pengguna baru.
 *
 * Masalah yang diperbaiki (audit S3): pengguna baru langsung dilempar ke
 * dashboard penuh tanpa panduan — "DRIFT DETECTED" + "BELUM LOGIN" + Mock
 * aktif tanpa penjelasan langkah pertama (hubungkan YouTube → isi kunci →
 * matikan mock). Wizard ini muncul otomatis bila setup belum lengkap, bisa
 * ditutup/dilewati, dan bisa dibuka lagi dari tombol "Panduan Awal" di header.
 *
 * Kejujuran status (pola K4/T9): tiap langkah dibaca dari
 * GET /api/onboarding/status (hanya boolean kehadiran, tanpa nilai kunci)
 * + mode simulasi dari App. Tidak ada checklist yang dicentang hardcode.
 * - Langkah 1: googleConnected = sesi Google aktif + token ada, bukan mode simulasi.
 * - Langkah 2: kunci terisi (bukan placeholder) — diisi lewat env/AI Studio
 *   Secrets, BUKAN diketik di aplikasi.
 * - Langkah 3: mode Live, atau pengguna menekan "Saya paham, lanjut mode simulasi".
 * - Langkah 4: jumlah video BERTAMBAH dari baseline saat wizard pertama
 *   dibuka — video yang sudah ada (termasuk data contoh) tidak dihitung.
 *
 * State dismiss/baseline/mode-ack disimpan di localStorage (preferensi UI
 * per-browser, bukan data aplikasi — data/app_db.json tidak disentuh).
 */

export interface OnboardingStatus {
  googleConnected: boolean;
  googleCredentialsConfigured: boolean;
  geminiKeyConfigured: boolean;
  elevenLabsKeyConfigured: boolean;
  simulationEnabled: boolean;
  videosCount: number;
}

const DISMISSED_KEY = "yt-setup-dismissed";
const MODE_ACK_KEY = "yt-setup-mode-ack";
const BASELINE_KEY = "yt-setup-baseline-videos";

interface SetupWizardProps {
  open: boolean;
  onClose: () => void;
  onRequestOpen: () => void;
  onNavigateToTab: (tabId: string) => void;
  simulationMode: { enabled: boolean; forcedByEnv?: boolean };
  onToggleSimulationMode: () => void;
  onProgress?: (done: number, total: number) => void;
}

function readStored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storeValue(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // localStorage tidak tersedia (mode privat dsb.) — wizard tetap jalan,
    // hanya tidak mengingat pilihan.
  }
}

export default function SetupWizard({
  open,
  onClose,
  onRequestOpen,
  onNavigateToTab,
  simulationMode,
  onToggleSimulationMode,
  onProgress,
}: SetupWizardProps) {
  const [status, setStatus] = useState<OnboardingStatus | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [modeAck, setModeAck] = useState(() => readStored(MODE_ACK_KEY) === "1");
  const [baseline, setBaseline] = useState<number | null>(() => {
    const raw = readStored(BASELINE_KEY);
    const n = raw === null ? NaN : parseInt(raw, 10);
    return Number.isFinite(n) ? n : null;
  });
  const autoOpenTried = useRef(false);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/onboarding/status", {
        credentials: "same-origin",
      });
      if (!res.ok) {
        // 401 (belum login) atau error lain: status tidak bisa diperiksa.
        // Jujur saja — jangan tampilkan "belum" palsu untuk sesuatu yang
        // sebenarnya tidak diketahui.
        setStatus(null);
        setStatusError(
          res.status === 401
            ? "Login Google dulu untuk memeriksa status."
            : "Status belum bisa diperiksa.",
        );
        return;
      }
      const json = await res.json();
      if (json?.success && json?.data) {
        const data = json.data as OnboardingStatus;
        setStatus(data);
        setStatusError(null);
        // Baseline video pertama kali status berhasil dibaca: video yang
        // sudah ada (termasuk data contoh) TIDAK dihitung sebagai
        // "konten pertama" di langkah 4.
        if (readStored(BASELINE_KEY) === null) {
          storeValue(BASELINE_KEY, String(data.videosCount));
          setBaseline(data.videosCount);
        }
      } else {
        setStatus(null);
        setStatusError("Status belum bisa diperiksa.");
      }
    } catch {
      setStatus(null);
      setStatusError("Status belum bisa diperiksa.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Muat status sekali saat mount (untuk keputusan auto-open di bawah).
  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  // Muat ulang tiap kali wizard dibuka — status bisa berubah (mis. pengguna
  // baru saja login di tab lain).
  useEffect(() => {
    if (open) loadStatus();
  }, [open, loadStatus]);

  // Auto-open: hanya sekali, hanya bila belum pernah ditutup, dan hanya bila
  // setup memang belum lengkap (belum login, atau Google/Gemini belum siap).
  useEffect(() => {
    if (autoOpenTried.current) return;
    if (loading) return; // tunggu hasil fetch pertama
    autoOpenTried.current = true;
    if (readStored(DISMISSED_KEY) === "1") return;
    const needsSetup =
      status === null || !status.googleConnected || !status.geminiKeyConfigured;
    if (needsSetup) onRequestOpen();
  }, [loading, status, onRequestOpen]);

  // --- Status tiap langkah (dihitung dari data nyata, bukan hardcode) ---
  const stepGoogleDone = status?.googleConnected === true;
  const stepKeysDone =
    status !== null && status.geminiKeyConfigured && status.googleCredentialsConfigured;
  const stepModeDone = !simulationMode.enabled || modeAck;
  const stepContentDone =
    status !== null && baseline !== null && status.videosCount > baseline;
  const steps = [stepGoogleDone, stepKeysDone, stepModeDone, stepContentDone];
  const doneCount = steps.filter(Boolean).length;
  const TOTAL_STEPS = 4;

  useEffect(() => {
    onProgress?.(doneCount, TOTAL_STEPS);
  }, [doneCount, onProgress]);

  const dismiss = () => {
    storeValue(DISMISSED_KEY, "1");
    onClose();
  };

  const acknowledgeMode = () => {
    storeValue(MODE_ACK_KEY, "1");
    setModeAck(true);
  };

  const goToTab = (tabId: string) => {
    onNavigateToTab(tabId);
    onClose();
  };

  if (!open) return null;

  const keyRow = (label: string, configured: boolean | null, optional?: boolean) => (
    <div className="flex items-center justify-between gap-2 py-1">
      <span className="text-xs text-slate-300 font-mono">{label}</span>
      <span
        className={`text-[11px] font-bold ${
          configured === null
            ? "text-slate-400"
            : configured
              ? "text-emerald-400"
              : "text-amber-400"
        }`}
      >
        {configured === null
          ? "Belum bisa diperiksa"
          : configured
            ? "Terisi"
            : optional
              ? "Belum diisi (opsional)"
              : "Belum diisi"}
      </span>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Panduan Awal"
      className="fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={dismiss}
    >
      <div
        className="w-full max-w-lg bg-slate-900 border border-white/10 rounded-2xl shadow-2xl max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 p-5 pb-0">
          <div>
            <h2 className="text-base font-bold text-slate-100">
              Panduan Awal — 4 Langkah Pertama
            </h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Ikuti langkah ini supaya dashboard menampilkan data YouTube asli,
              bukan simulasi. Status di bawah dibaca dari server — bukan
              dicentang otomatis.
            </p>
          </div>
          <button
            type="button"
            onClick={dismiss}
            title="Tutup panduan"
            className="shrink-0 p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 pt-4">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
            <span>
              {doneCount} dari {TOTAL_STEPS} langkah selesai
            </span>
            <span>{Math.round((doneCount / TOTAL_STEPS) * 100)}%</span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{ width: `${(doneCount / TOTAL_STEPS) * 100}%` }}
            />
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Langkah 1 — Hubungkan Google / YouTube */}
          <section className="border border-white/10 rounded-xl p-4">
            <div className="flex items-start gap-3">
              {stepGoogleDone ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-slate-100">
                  1. Hubungkan Google / YouTube
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Login dengan akun Google yang punya channel YouTube. Tanpa
                  ini, sinkronisasi channel dan upload tidak bisa jalan.
                </p>
                <p className="text-[11px] font-bold mt-2">
                  Status:{" "}
                  <span className={stepGoogleDone ? "text-emerald-400" : "text-amber-400"}>
                    {status === null
                      ? "Belum bisa diperiksa"
                      : stepGoogleDone
                        ? "Terhubung"
                        : "Belum terhubung"}
                  </span>
                </p>
                {!stepGoogleDone && (
                  <button
                    type="button"
                    onClick={() => goToTab("google-identity")}
                    className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 transition cursor-pointer"
                  >
                    <Youtube className="w-4 h-4" />
                    Buka Google Identity
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Langkah 2 — Kunci API */}
          <section className="border border-white/10 rounded-xl p-4">
            <div className="flex items-start gap-3">
              {stepKeysDone ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-slate-100">
                  2. Isi kunci API
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Kunci diisi lewat environment variable di server (atau
                  Secrets di AI Studio), lalu restart server. Jangan pernah
                  mengetik kunci di kolom chat atau di aplikasi ini — aplikasi
                  tidak punya kolom input kunci.
                </p>
                <div className="mt-2 divide-y divide-white/5">
                  {keyRow(
                    "GEMINI_API_KEY",
                    status === null ? null : status.geminiKeyConfigured,
                  )}
                  {keyRow(
                    "GOOGLE_CLIENT_ID + SECRET",
                    status === null ? null : status.googleCredentialsConfigured,
                  )}
                  {keyRow(
                    "ELEVENLABS_API_KEY",
                    status === null ? null : status.elevenLabsKeyConfigured,
                    true,
                  )}
                </div>
                {statusError && (
                  <p className="text-[11px] text-amber-400 mt-2 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 shrink-0" />
                    {statusError}
                  </p>
                )}
                <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 shrink-0" />
                  Nilai kunci tidak pernah ditampilkan — hanya "Terisi" atau
                  "Belum diisi".
                </p>
              </div>
            </div>
          </section>

          {/* Langkah 3 — Pilih mode */}
          <section className="border border-white/10 rounded-xl p-4">
            <div className="flex items-start gap-3">
              {stepModeDone ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-slate-100">
                  3. Pilih mode: Simulasi atau Live
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  <strong className="text-slate-200">Mode Simulasi</strong>{" "}
                  (gratis, tanpa kunci): semua angka di dashboard adalah data
                  simulasi — bagus untuk mencoba fitur.{" "}
                  <strong className="text-slate-200">Mode Live</strong>: data
                  YouTube asli — butuh langkah 1 dan 2 selesai.
                </p>
                <p className="text-[11px] font-bold mt-2">
                  Saat ini:{" "}
                  <span
                    className={
                      simulationMode.enabled ? "text-amber-400" : "text-emerald-400"
                    }
                  >
                    {simulationMode.enabled ? "Mode Simulasi" : "Mode Live (API Aktif)"}
                  </span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {simulationMode.enabled ? (
                    <>
                      <button
                        type="button"
                        onClick={onToggleSimulationMode}
                        disabled={simulationMode.forcedByEnv}
                        title={
                          simulationMode.forcedByEnv
                            ? "Mode dikunci oleh environment server"
                            : "Matikan mode simulasi"
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold hover:bg-cyan-400 transition cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Matikan Mode Simulasi
                      </button>
                      {!stepModeDone && (
                        <button
                          type="button"
                          onClick={acknowledgeMode}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/15 text-slate-200 text-xs font-bold hover:bg-white/10 transition cursor-pointer"
                        >
                          Saya paham, lanjut mode simulasi
                        </button>
                      )}
                    </>
                  ) : (
                    <span className="text-[11px] text-emerald-400 font-bold">
                      Sudah Live — data yang tampil berasal dari API YouTube.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Langkah 4 — Buat konten pertama */}
          <section className="border border-white/10 rounded-xl p-4">
            <div className="flex items-start gap-3">
              {stepContentDone ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-slate-100">
                  4. Buat konten pertama
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Buka 1-Click Studio, tentukan topik, lalu buat video
                  otomatis pertama Anda. Langkah ini selesai begitu ada video
                  baru di library.
                </p>
                <p className="text-[11px] text-slate-400 mt-2">
                  Video di library:{" "}
                  <span className="text-slate-200 font-bold">
                    {status === null ? "—" : status.videosCount}
                  </span>
                  {baseline !== null && (
                    <>
                      {" "}
                      (saat panduan pertama dibuka:{" "}
                      <span className="text-slate-200 font-bold">{baseline}</span>)
                    </>
                  )}
                </p>
                <p className="text-[11px] font-bold mt-1">
                  Status:{" "}
                  <span className={stepContentDone ? "text-emerald-400" : "text-amber-400"}>
                    {status === null
                      ? "Belum bisa diperiksa"
                      : stepContentDone
                        ? "Sudah ada video baru"
                        : "Belum ada video baru"}
                  </span>
                </p>
                {!stepContentDone && (
                  <button
                    type="button"
                    onClick={() => goToTab("one-click-studio")}
                    className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 transition cursor-pointer"
                  >
                    <Clapperboard className="w-4 h-4" />
                    Buka 1-Click Studio
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>

        <div className="flex items-center justify-between gap-3 px-5 pb-5">
          <button
            type="button"
            onClick={dismiss}
            className="px-3 py-1.5 rounded-xl border border-white/15 text-slate-200 text-xs font-bold hover:bg-white/10 transition cursor-pointer"
          >
            {doneCount === TOTAL_STEPS ? "Selesai — Tutup" : "Lewati dulu"}
          </button>
          {loading && (
            <span className="text-[11px] text-slate-400">Memeriksa status…</span>
          )}
        </div>
      </div>
    </div>
  );
}
