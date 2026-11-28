/**
 * @file simulation-mode.ts
 * @description Additive runtime mode controller for "Mock (Simulasi Lokal)" mode.
 * Ensures zero-cost local simulation without requiring API keys or invoking paid external APIs.
 */

import fs from "fs";
import path from "path";

export type RuntimeExecutionMode = "MOCK_LOCAL" | "LIVE_API";

export interface SimulationModePersistedConfig {
  mode: RuntimeExecutionMode;
  updatedAt: string;
  reason?: string;
}

export interface SimulationModeStatus {
  mode: RuntimeExecutionMode;
  enabled: boolean;
  label: string;
  description: string;
  zeroCost: boolean;
  noApiKeyRequired: boolean;
  forcedByEnv: boolean;
  updatedAt: string;
  envKeysPresent: {
    gemini: boolean;
    elevenLabs: boolean;
    googleOAuth: boolean;
  };
}

const DATA_DIR = path.join(process.cwd(), "data");
const CONFIG_PATH = path.join(DATA_DIR, "simulation_mode.json");

let cachedConfig: SimulationModePersistedConfig | null = null;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function writeConfigFile(config: SimulationModePersistedConfig): void {
  ensureDataDir();
  const tmpPath = `${CONFIG_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(config, null, 2), "utf-8");
  fs.renameSync(tmpPath, CONFIG_PATH);
}

/**
 * K2: nilai yang jelas-jelas placeholder — bukan kunci asli.
 * Diselaraskan dengan pemeriksaan di server/modules/youtube/oauth.ts
 * ("your-", "placeholder") dan placeholder .env.example ("MY_GEMINI_API_KEY").
 */
function isPlaceholderLike(value: string): boolean {
  const v = value.trim().toLowerCase();
  return (
    v === "" ||
    v === "my_gemini_api_key" ||
    v.includes("your-") ||
    v.includes("placeholder")
  );
}

/** K2: true hanya bila GEMINI_API_KEY terisi dengan kunci asli (bukan placeholder). */
export function hasRealGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key) && !isPlaceholderLike(key);
}

/** K2: true hanya bila kredensial Google OAuth terisi dengan nilai asli (bukan placeholder). */
export function hasRealGoogleOAuth(): boolean {
  const id = process.env.GOOGLE_CLIENT_ID || "";
  const secret = process.env.GOOGLE_CLIENT_SECRET || "";
  return !isPlaceholderLike(id) && !isPlaceholderLike(secret);
}

/**
 * K2: alasan yang ditulis SISTEM, bukan pilihan eksplisit user.
 * - "Mock (Simulasi Lokal) aktif secara default..." ditulis readPersistedConfig
 *   saat belum ada config tersimpan.
 * - "Restore Mock (Simulasi Lokal) default" ditulis afterEach test
 *   simulation-mode.test.ts (artefak restore test, bukan toggle user).
 * Alasan lain ("Diaktifkan ke mode Mock..." / "Beralih ke mode Live API..."
 * dari toggle, atau alasan kustom) = pilihan eksplisit user dan TIDAK PERNAH
 * dievaluasi ulang.
 */
const SYSTEM_DEFAULT_REASONS = new Set([
  "Mock (Simulasi Lokal) aktif secara default tanpa biaya & tanpa kunci API.",
  "Restore Mock (Simulasi Lokal) default",
]);

function isSystemDefaultReason(reason: string | undefined): boolean {
  return Boolean(reason) && SYSTEM_DEFAULT_REASONS.has(reason);
}

/**
 * K2: default mode yang cerdas.
 * - Belum ada config tersimpan -> LIVE_API bila kunci asli tersedia
 *   (GEMINI_API_KEY asli ATAU kredensial Google OAuth asli), MOCK_LOCAL bila tidak ada.
 * - Config tersimpan dengan alasan default sistem (bukan pilihan eksplisit user)
 *   -> dievaluasi ulang sekali dengan logika yang sama, lalu hasilnya disimpan
 *   dengan alasan yang jujur.
 * - Pilihan eksplisit user yang tersimpan -> TIDAK PERNAH ditimpa.
 */
function evaluateSmartDefault(): SimulationModePersistedConfig {
  const live = hasRealGeminiKey() || hasRealGoogleOAuth();
  if (live) {
    const sources: string[] = [];
    if (hasRealGeminiKey()) sources.push("GEMINI_API_KEY");
    if (hasRealGoogleOAuth()) sources.push("kredensial Google OAuth");
    return {
      mode: "LIVE_API",
      updatedAt: new Date().toISOString(),
      reason: `Mode awal otomatis: LIVE_API karena kunci API asli tersedia (${sources.join(" + ")}). Toggle manual tersedia bila ingin kembali ke simulasi.`,
    };
  }
  return {
    mode: "MOCK_LOCAL",
    updatedAt: new Date().toISOString(),
    reason: "Mock (Simulasi Lokal) aktif secara default tanpa biaya & tanpa kunci API.",
  };
}

function readPersistedConfig(): SimulationModePersistedConfig {
  if (cachedConfig) {
    return cachedConfig;
  }

  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const raw = fs.readFileSync(CONFIG_PATH, "utf-8");
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.mode === "MOCK_LOCAL" || parsed.mode === "LIVE_API")) {
        const saved: SimulationModePersistedConfig = {
          mode: parsed.mode,
          updatedAt: parsed.updatedAt || new Date().toISOString(),
          reason: parsed.reason,
        };
        // K2: config default sistem (bukan pilihan eksplisit user) dievaluasi ulang.
        if (isSystemDefaultReason(saved.reason)) {
          const evaluated = evaluateSmartDefault();
          if (evaluated.mode !== saved.mode) {
            try {
              writeConfigFile(evaluated);
            } catch {
              // Non-fatal in read-only environments
            }
            cachedConfig = evaluated;
            return evaluated;
          }
        }
        cachedConfig = saved;
        return saved;
      }
    }
  } catch {
    // Fall through to smart default
  }

  // K2: belum ada config tersimpan -> default cerdas berdasarkan kunci yang tersedia.
  const initial = evaluateSmartDefault();

  try {
    writeConfigFile(initial);
  } catch {
    // Non-fatal in read-only environments
  }

  cachedConfig = initial;
  return initial;
}

/**
 * Returns true when Mock (Simulasi Lokal) mode is active.
 * When active, all Gemini, Imagen, ElevenLabs, and external OAuth/YouTube API calls
 * are bypassed and routed to deterministic local simulation engines.
 */
export function isMockSimulationActive(): boolean {
  if (process.env.FORCE_MOCK_MODE === "true") {
    return true;
  }
  const config = readPersistedConfig();
  return config.mode === "MOCK_LOCAL";
}

/**
 * Updates and persists the runtime execution mode between MOCK_LOCAL and LIVE_API.
 */
export function setSimulationMode(enabled: boolean, reason?: string): SimulationModeStatus {
  const mode: RuntimeExecutionMode = enabled ? "MOCK_LOCAL" : "LIVE_API";
  const nextConfig: SimulationModePersistedConfig = {
    mode,
    updatedAt: new Date().toISOString(),
    reason:
      reason ||
      (enabled
        ? "Diaktifkan ke mode Mock (Simulasi Lokal) tanpa biaya & tanpa kunci API."
        : "Beralih ke mode Live API (menggunakan kunci API environment jika tersedia)."),
  };

  ensureDataDir();
  const tmpPath = `${CONFIG_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(nextConfig, null, 2), "utf-8");
  fs.renameSync(tmpPath, CONFIG_PATH);
  cachedConfig = nextConfig;

  return getSimulationModeState();
}

/**
 * Returns full public-safe status of Simulation Mode (never exposes secret values).
 */
export function getSimulationModeState(): SimulationModeStatus {
  const config = readPersistedConfig();
  const forcedByEnv = process.env.FORCE_MOCK_MODE === "true";
  const enabled = forcedByEnv || config.mode === "MOCK_LOCAL";

  // K2: envKeysPresent memakai pemeriksaan kunci asli yang sama dengan
  // smart default (placeholder tidak dihitung sebagai kunci tersedia).
  const hasGemini = hasRealGeminiKey();
  const hasElevenLabs = Boolean(process.env.ELEVENLABS_API_KEY);
  const hasGoogleOAuth = hasRealGoogleOAuth();

  return {
    mode: enabled ? "MOCK_LOCAL" : "LIVE_API",
    enabled,
    label: enabled ? "Mock (Simulasi Lokal)" : "Live API",
    description: enabled
      ? "Aktif tanpa biaya & tanpa kunci API. Hanya menghasilkan data simulasi."
      : "Menggunakan kunci API eksternal bila tersedia dengan fallback lokal.",
    zeroCost: enabled,
    noApiKeyRequired: enabled,
    forcedByEnv,
    updatedAt: config.updatedAt,
    envKeysPresent: {
      gemini: hasGemini,
      elevenLabs: hasElevenLabs,
      googleOAuth: hasGoogleOAuth,
    },
  };
}
