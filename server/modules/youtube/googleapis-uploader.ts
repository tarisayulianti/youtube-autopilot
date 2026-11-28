/**
 * @file googleapis-uploader.ts
 * @description K3 — Upload video YouTube sungguhan via googleapis `youtube.videos.insert`.
 *
 * Jalur ini adalah implementasi upload nyata memakai library googleapis
 * (bukan simulasi dan bukan fetch mentah). Upload memakai OAuth2 client
 * yang sudah ada + token user dari flow OAuth yang sudah ada.
 *
 * Batasan jujur yang perlu diketahui:
 * - googleapis versi terinstal di project ini (173.x) HANYA mendukung
 *   media upload `multipart` (satu request, stream) — TIDAK ada dukungan
 *   resumable/chunked upload di library-nya. Karena itu file besar
 *   (> 64 MB) tetap memakai `executeResumableUpload` (fetch resumable
 *   chunked) lewat publisher.ts; file kecil/menengah memakai jalur ini.
 * - Upload nyata TIDAK PERNAH berjalan dalam mode Mock (Simulasi Lokal),
 *   dengan token mock, atau tanpa kredensial OAuth asli. Bila syarat tidak
 *   terpenuhi, fungsi ini melempar error yang jujur — tidak pernah
 *   mengarang videoId atau menampilkan sukses palsu.
 * - Scope OAuth `https://www.googleapis.com/auth/youtube.upload` wajib
 *   ada pada token user. Token lama (hanya readonly) akan ditolak YouTube
 *   dengan 403 — error itu diteruskan apa adanya dengan pesan yang jelas.
 */
import fs from 'fs';
import path from 'path';
import { getYoutubeClient } from './api-connector.js';
import {
  getValidAccessToken,
  setActiveUploadProgress,
  updateUploadProgress,
} from './resumable-uploader.js';
import { getAccounts } from './db.js';
import { getQueue, saveQueue, addHistoryEntry } from './queue-db.js';
import { isMockSimulationActive } from '../../core/runtime/simulation-mode.js';

export interface GoogleApisUploadInput {
  title: string;
  description?: string;
  tags?: string[];
  /** ID kategori YouTube, mis. '22' (People & Blogs). Default '22'. */
  categoryId?: string;
  /** Kode bahasa default, mis. 'id' / 'en'. Default 'en'. */
  language?: string;
  privacyStatus?: 'private' | 'unlisted' | 'public';
  /** ISO 8601 — hanya dipakai bila privacyStatus bukan 'public'. */
  publishAt?: string;
  /** Path lokal file video yang akan diunggah. Wajib ada dan tidak kosong. */
  videoPath: string;
  /** Channel ID akun YouTube yang sudah terhubung via OAuth. */
  channelId: string;
}

/**
 * Bentuk minimal client YouTube yang dibutuhkan uploader ini.
 * Dipakai agar test bisa menyuntikkan client mock tanpa menyentuh
 * googleapis / jaringan. Client asli dari googleapis memenuhi bentuk ini.
 */
export interface YoutubeInsertClient {
  videos: {
    insert: (
      params: Record<string, unknown>,
      options?: Record<string, unknown>
    ) => Promise<{ data: { id?: string | null } }>;
  };
}

export interface GoogleApisUploadOverrides {
  /** Client YouTube pengganti (untuk test). Bila diisi, token tidak dicari dari DB. */
  youtubeClient?: YoutubeInsertClient;
  /** Access token pengganti (untuk test). Bila diisi, akun tidak dicari dari DB. */
  accessToken?: string;
}

const MAX_ATTEMPTS = 3;
const TRANSIENT_HTTP_CODES = new Set([408, 429, 500, 502, 503, 504]);
const TRANSIENT_NETWORK_CODES = new Set([
  'ECONNRESET',
  'ETIMEDOUT',
  'ENOTFOUND',
  'EAI_AGAIN',
  'EPIPE',
  'ECONNABORTED',
]);

const MIME_BY_EXTENSION: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.mkv': 'video/x-matroska',
  '.avi': 'video/x-msvideo',
  '.flv': 'video/x-flv',
  '.wmv': 'video/x-ms-wmv',
  '.mpg': 'video/mpeg',
  '.mpeg': 'video/mpeg',
  '.3gp': 'video/3gpp',
};

const VALID_PRIVACY = new Set(['private', 'unlisted', 'public']);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function isTransientError(err: any): boolean {
  const httpStatus = Number(err?.code ?? err?.response?.status ?? err?.status ?? NaN);
  if (TRANSIENT_HTTP_CODES.has(httpStatus)) return true;
  const networkCode = String(err?.code ?? '');
  if (TRANSIENT_NETWORK_CODES.has(networkCode)) return true;
  const message = String(err?.message ?? '').toLowerCase();
  return (
    message.includes('socket hang up') ||
    message.includes('network') ||
    message.includes('econnreset') ||
    message.includes('etimedout')
  );
}

function isPermissionError(err: any): boolean {
  const httpStatus = Number(err?.code ?? err?.response?.status ?? err?.status ?? NaN);
  const message = String(err?.message ?? '').toLowerCase();
  return (
    httpStatus === 403 ||
    message.includes('insufficientpermissions') ||
    message.includes('insufficient permission') ||
    message.includes('forbidden')
  );
}

function describeUploadError(err: any): string {
  const detail = String(err?.message ?? err ?? 'Unknown error');
  if (isPermissionError(err)) {
    return (
      'YouTube menolak upload (izin tidak cukup / 403): token akun ini belum ' +
      'memiliki scope upload YouTube. Hubungkan ulang akun YouTube agar izin ' +
      `upload diberikan, lalu coba lagi. Detail API: ${detail}`
    );
  }
  const httpStatus = Number(err?.code ?? err?.response?.status ?? err?.status ?? NaN);
  if (httpStatus === 401) {
    return (
      'Token akses YouTube ditolak (401): token kedaluwarsa atau dicabut. ' +
      `Hubungkan ulang akun YouTube, lalu coba lagi. Detail API: ${detail}`
    );
  }
  return `Upload YouTube gagal: ${detail}`;
}

/** Menulis progress upload ke antrean agar terlihat di UI Publishing Autopilot. */
function reportQueueProgress(taskId: string, progressPercent: number, stage: string): void {
  try {
    const q = getQueue();
    const qIdx = q.findIndex((t) => t.id === taskId);
    if (qIdx >= 0) {
      // Sisakan 5% untuk finalisasi (konsisten dengan resumable-uploader).
      q[qIdx].progress = Math.min(95, Math.round(5 + progressPercent * 0.85));
      q[qIdx].currentStage = stage;
      q[qIdx].updatedAt = new Date().toISOString();
      saveQueue(q);
    }
  } catch {
    // Progress UI tidak boleh menggagalkan upload.
  }
}

/**
 * Upload satu video ke YouTube via `youtube.videos.insert` (googleapis).
 *
 * Mengembalikan videoId YouTube asli dari respons API.
 * Melempar Error yang jujur bila upload tidak bisa dilakukan — pemanggil
 * (publisher) wajib mencatatnya sebagai FAILED, bukan SUCCESS.
 */
export async function uploadVideoWithGoogleApis(
  taskId: string,
  input: GoogleApisUploadInput,
  workerId: string,
  overrides?: GoogleApisUploadOverrides
): Promise<string> {
  const title = (input.title || '').trim();
  if (!title) {
    throw new Error('Upload dibatalkan: judul video wajib diisi.');
  }
  if (title.length > 100) {
    throw new Error(
      `Upload dibatalkan: judul video ${title.length} karakter, melebihi batas YouTube (100 karakter).`
    );
  }
  const privacyStatus = input.privacyStatus || 'private';
  if (!VALID_PRIVACY.has(privacyStatus)) {
    throw new Error(
      `Upload dibatalkan: privacyStatus "${privacyStatus}" tidak valid (harus private, unlisted, atau public).`
    );
  }

  // K3: gate mock — TIDAK PERNAH di-bypass. Upload nyata butuh mode Live API.
  if (isMockSimulationActive()) {
    throw new Error(
      'Upload nyata tidak tersedia dalam mode Mock (Simulasi Lokal). Matikan mode Mock dan hubungkan akun YouTube dengan token asli untuk mengunggah video sungguhan.'
    );
  }

  // Resolve kredensial nyata (atau override test).
  let youtube: YoutubeInsertClient | null = null;
  if (overrides?.youtubeClient && overrides?.accessToken) {
    youtube = overrides.youtubeClient;
  } else {
    const account = getAccounts().find((a) => a.id === input.channelId);
    if (!account) {
      throw new Error(
        `Upload dibatalkan: akun YouTube dengan channelId "${input.channelId}" belum terhubung. Hubungkan akun YouTube terlebih dahulu.`
      );
    }
    if (
      !account.accessToken ||
      account.accessToken.startsWith('mock_') ||
      !account.refreshToken
    ) {
      throw new Error(
        'Upload dibatalkan: akun YouTube ini hanya memiliki token simulasi (mock), bukan token OAuth asli. Hubungkan ulang akun YouTube untuk mengunggah video sungguhan.'
      );
    }
    const accessToken = await getValidAccessToken(input.channelId);
    const client = getYoutubeClient(accessToken, account.refreshToken);
    if (!client) {
      throw new Error(
        'Upload dibatalkan: kredensial Google OAuth (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET) belum terisi dengan nilai asli. Isi kredensial di environment, lalu coba lagi.'
      );
    }
    youtube = client as unknown as YoutubeInsertClient;
  }

  // Validasi file video — file wajib ada; tidak ada file = gagal jujur.
  const videoPath = input.videoPath;
  let fileSize = -1;
  try {
    const stat = fs.statSync(videoPath);
    if (!stat.isFile()) {
      throw new Error(`Path bukan file: ${videoPath}`);
    }
    fileSize = stat.size;
  } catch (err: any) {
    if (err?.message?.startsWith('Path bukan file')) throw err;
    throw new Error(
      `Upload dibatalkan: file video tidak ditemukan: ${videoPath}. Pastikan file hasil render tersedia sebelum mengunggah.`
    );
  }
  if (fileSize <= 0) {
    throw new Error(
      `Upload dibatalkan: file video kosong (0 byte): ${videoPath}.`
    );
  }
  const mimeType =
    MIME_BY_EXTENSION[path.extname(videoPath).toLowerCase()] || 'video/mp4';

  const uploadStartTime = Date.now();
  setActiveUploadProgress({
    taskId,
    title,
    totalBytes: fileSize,
    transferredBytes: 0,
    progress: 0,
    uploadSpeed: 0,
    eta: 0,
    retries: 0,
    stage: 'INITIATING_SESSION',
    workerId,
  });
  addHistoryEntry(
    taskId,
    'Upload Started',
    `Memulai upload nyata ke YouTube via googleapis videos.insert (${(fileSize / (1024 * 1024)).toFixed(2)} MB, ${mimeType}).`,
    'publisher'
  );

  const requestBody = {
    snippet: {
      title,
      description:
        input.description || 'Uploaded via Publishing Autopilot.',
      tags: input.tags || [],
      categoryId: input.categoryId || '22',
      defaultLanguage: input.language || 'en',
    },
    status: {
      privacyStatus,
      ...(input.publishAt && privacyStatus !== 'public'
        ? { publishAt: new Date(input.publishAt).toISOString() }
        : {}),
    },
  };

  let lastError: any = null;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    // Stream baru di setiap percobaan — stream yang sudah terpakai tidak bisa dipakai ulang.
    const mediaStream = fs.createReadStream(videoPath);
    updateUploadProgress({ stage: 'UPLOADING_CHUNKS', retries: attempt - 1 });
    try {
      const response = await youtube.videos.insert(
        {
          part: ['snippet', 'status'],
          requestBody,
          media: { mimeType, body: mediaStream },
        },
        {
          onUploadProgress: (evt: { bytesRead: number }) => {
            const bytesRead = Math.min(fileSize, Number(evt?.bytesRead || 0));
            const elapsedSec = Math.max(
              0.001,
              (Date.now() - uploadStartTime) / 1000
            );
            const speed = Math.round(bytesRead / elapsedSec);
            const progressPercent = Math.round((bytesRead / fileSize) * 100);
            updateUploadProgress({
              transferredBytes: bytesRead,
              progress: progressPercent,
              uploadSpeed: speed,
              eta:
                speed > 0 ? Math.round((fileSize - bytesRead) / speed) : 0,
              stage: 'UPLOADING_CHUNKS',
            });
            reportQueueProgress(taskId, progressPercent, 'EXECUTE PUBLISH');
          },
        }
      );

      const videoId = response?.data?.id;
      if (!videoId) {
        throw new Error(
          'YouTube API merespons sukses tetapi tidak mengembalikan video ID.'
        );
      }

      updateUploadProgress({
        transferredBytes: fileSize,
        progress: 100,
        stage: 'FINALIZING_VIDEO',
      });
      reportQueueProgress(taskId, 100, 'EXECUTE PUBLISH');

      // Catat videoId asli ke task agar UI/antrean menampilkan ID YouTube yang benar.
      try {
        const q = getQueue();
        const qIdx = q.findIndex((t) => t.id === taskId);
        if (qIdx >= 0) {
          q[qIdx].videoId = videoId;
          saveQueue(q);
        }
      } catch {
        // Non-fatal: publisher juga mencatat videoId di SAVE RESULT.
      }
      addHistoryEntry(
        taskId,
        'Upload Completed',
        `Video berhasil diunggah ke YouTube. Video ID asli: ${videoId} (https://www.youtube.com/watch?v=${videoId}).`,
        'publisher'
      );
      setActiveUploadProgress(null);
      return videoId;
    } catch (err: any) {
      lastError = err;
      // Hancurkan stream yang gagal agar tidak menggantung.
      try {
        mediaStream.destroy();
      } catch {
        // Abaikan.
      }
      if (isPermissionError(err) || !isTransientError(err)) {
        break;
      }
      if (attempt < MAX_ATTEMPTS) {
        const backoff = Math.pow(2, attempt) * 1000;
        console.warn(
          `[GOOGLEAPIS_UPLOADER] Upload gagal (percobaan ${attempt}/${MAX_ATTEMPTS}): ${err?.message}. Retry dalam ${backoff}ms...`
        );
        updateUploadProgress({ stage: 'RETRYING_CONNECTION' });
        addHistoryEntry(
          taskId,
          'Upload Retry',
          `Upload gagal sementara (${err?.message}). Mencoba lagi (${attempt + 1}/${MAX_ATTEMPTS}) setelah ${backoff}ms.`,
          'publisher'
        );
        await sleep(backoff);
      }
    }
  }

  setActiveUploadProgress(null);
  const honestError = describeUploadError(lastError);
  addHistoryEntry(taskId, 'Upload Failed', honestError, 'publisher');
  throw new Error(honestError);
}
