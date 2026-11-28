import { getDB, updateDB } from '../../db.js';
import { YouTubeModuleDB, YouTubeAccount, YouTubeSyncJob, YouTubeChannelSnapshot, YouTubeVideoSnapshot } from './types.js';
import {
  encryptStoredToken,
  decryptStoredToken,
  isEncryptedStoredToken,
} from './token-crypto.js';

export function getYouTubeDB(): YouTubeModuleDB {
  const db = getDB() as any;
  
  // Initialize new tables if they are absent, keeping original tables strictly intact
  if (!db.youtube_accounts) {
    db.youtube_accounts = [];
  }
  if (!db.youtube_sync_jobs) {
    db.youtube_sync_jobs = [];
  }
  if (!db.youtube_channel_snapshots) {
    db.youtube_channel_snapshots = [];
  }
  if (!db.youtube_video_snapshots) {
    db.youtube_video_snapshots = [];
  }
  
  return {
    youtube_accounts: db.youtube_accounts,
    youtube_sync_jobs: db.youtube_sync_jobs,
    youtube_channel_snapshots: db.youtube_channel_snapshots,
    youtube_video_snapshots: db.youtube_video_snapshots
  };
}

export function saveYouTubeDB(data: Partial<YouTubeModuleDB>): void {
  // T2: tulis atomik — empat kunci YouTube diganti terhadap state segar di
  // dalam lock, jadi kunci lain (videos, schedules, dsb.) yang berubah
  // bersamaan tidak tertimpa oleh snapshot lama.
  updateDB((db: any) => {
    if (data.youtube_accounts) db.youtube_accounts = data.youtube_accounts;
    if (data.youtube_sync_jobs) db.youtube_sync_jobs = data.youtube_sync_jobs;
    if (data.youtube_channel_snapshots) db.youtube_channel_snapshots = data.youtube_channel_snapshots;
    if (data.youtube_video_snapshots) db.youtube_video_snapshots = data.youtube_video_snapshots;
  });
}

// T2: samakan dengan getYouTubeDB() — inisialisasi keempat tabel bila belum
// ada (perilaku lama: getYouTubeDB menginisialisasi di memori, lalu
// saveYouTubeDB menyimpannya). Dipakai semua helper tulis di bawah.
function ensureYouTubeTables(db: any): void {
  if (!db.youtube_accounts) db.youtube_accounts = [];
  if (!db.youtube_sync_jobs) db.youtube_sync_jobs = [];
  if (!db.youtube_channel_snapshots) db.youtube_channel_snapshots = [];
  if (!db.youtube_video_snapshots) db.youtube_video_snapshots = [];
}

// Table helper actions: youtube_accounts
/**
 * K6: akun yang dikembalikan SELALU membawa token dalam bentuk plaintext
 * untuk pemakaian runtime (panggilan YouTube API). Yang tersimpan di
 * app_db.json adalah envelope `enc:v1:...` (lihat token-crypto.ts) dan
 * dibuka di sini. Bila dekripsi gagal — kunci enkripsi diganti atau
 * data rusak — akun dikembalikan dengan token dikosongkan (BUKAN throw,
 * BUKAN plaintext lama): pemanggil menganggap akun tidak terhubung dan
 * user login ulang lewat OAuth. Salinan dikembalikan supaya pemanggil
 * tidak memutasi baris tersimpan secara tidak sengaja.
 */
export function getAccounts(): YouTubeAccount[] {
  return getYouTubeDB().youtube_accounts.map((stored) => {
    const account: YouTubeAccount = { ...stored };
    if (isEncryptedStoredToken(stored.accessToken)) {
      const opened = decryptStoredToken(stored.accessToken);
      if (opened === null) {
        console.warn(
          `[K6] Token akses tersimpan untuk channel ${stored.id} tidak bisa dibuka ` +
            `(kunci enkripsi berubah/rusak). Akun dianggap tidak terhubung — hubungkan ulang akun Google.`
        );
        account.accessToken = "";
      } else {
        account.accessToken = opened;
      }
    }
    if (isEncryptedStoredToken(stored.refreshToken)) {
      const opened = decryptStoredToken(stored.refreshToken);
      if (opened === null) {
        console.warn(
          `[K6] Token refresh tersimpan untuk channel ${stored.id} tidak bisa dibuka ` +
            `(kunci enkripsi berubah/rusak). Akun dianggap tidak terhubung — hubungkan ulang akun Google.`
        );
        account.refreshToken = undefined;
      } else {
        account.refreshToken = opened;
      }
    }
    return account;
  });
}

export function upsertAccount(account: YouTubeAccount): void {
  // K6: token nyata DIENKRIPSI sebelum disimpan ke app_db.json.
  // Token mock dilewatkan apa adanya; nilai yang sudah terenkripsi
  // dilewatkan apa adanya (idempotent). TIDAK PERNAH menyimpan token
  // nyata sebagai plaintext.
  const toStore: YouTubeAccount = {
    ...account,
    accessToken: encryptStoredToken(account.accessToken) ?? "",
    refreshToken: encryptStoredToken(account.refreshToken),
  };
  // T2: find/replace/push dilakukan terhadap state segar di dalam lock.
  updateDB((db: any) => {
    ensureYouTubeTables(db);
    const index = db.youtube_accounts.findIndex((a) => a.id === toStore.id);
    if (index >= 0) {
      const existing = db.youtube_accounts[index];
      // Jangan timpa envelope terenkripsi yang masih ada dengan string
      // kosong (mis. akun yang dibaca saat dekripsi gagal): envelope itu
      // mungkin masih bisa dibuka bila kunci dipulihkan, dan tidak ada
      // alur yang sengaja mengosongkan token lewat upsertAccount.
      if (toStore.accessToken === "" && isEncryptedStoredToken(existing.accessToken)) {
        toStore.accessToken = existing.accessToken;
      }
      if (
        (toStore.refreshToken === undefined || toStore.refreshToken === "") &&
        isEncryptedStoredToken(existing.refreshToken)
      ) {
        toStore.refreshToken = existing.refreshToken;
      }
      db.youtube_accounts[index] = { ...existing, ...toStore };
    } else {
      db.youtube_accounts.push(toStore);
    }
  });
}

export function removeAccount(id: string): void {
  // T2: filter atomik terhadap state segar.
  updateDB((db: any) => {
    ensureYouTubeTables(db);
    db.youtube_accounts = db.youtube_accounts.filter((a) => a.id !== id);
    // Also clean up dependent snapshots / jobs
    db.youtube_channel_snapshots = db.youtube_channel_snapshots.filter((s) => s.channelId !== id);
    db.youtube_video_snapshots = db.youtube_video_snapshots.filter((v) => v.channelId !== id);
    db.youtube_sync_jobs = db.youtube_sync_jobs.filter((j) => j.channelId !== id);
  });
}

// Table helper actions: youtube_sync_jobs
export function getSyncJobs(): YouTubeSyncJob[] {
  return getYouTubeDB().youtube_sync_jobs;
}

export function addSyncJob(job: YouTubeSyncJob): void {
  const now = new Date().toISOString();
  // T2: push atomik terhadap state segar.
  updateDB((db: any) => {
    ensureYouTubeTables(db);
    db.youtube_sync_jobs.push({
      ...job,
      updatedAt: job.updatedAt || now
    });
  });
}

export function updateSyncJob(id: string, updates: Partial<YouTubeSyncJob>): void {
  // T2: find + update atomik terhadap state segar.
  updateDB((db: any) => {
    ensureYouTubeTables(db);
    const index = db.youtube_sync_jobs.findIndex((j) => j.id === id);
    if (index >= 0) {
      db.youtube_sync_jobs[index] = {
        ...db.youtube_sync_jobs[index],
        ...updates,
        updatedAt: new Date().toISOString()
      };
    }
  });
}

// Table helper actions: youtube_channel_snapshots
export function getChannelSnapshots(channelId: string): YouTubeChannelSnapshot[] {
  return getYouTubeDB().youtube_channel_snapshots.filter((s) => s.channelId === channelId);
}

export function addChannelSnapshot(snapshot: YouTubeChannelSnapshot): void {
  // T2: push atomik terhadap state segar.
  updateDB((db: any) => {
    ensureYouTubeTables(db);
    db.youtube_channel_snapshots.push(snapshot);
  });
}

// Table helper actions: youtube_video_snapshots
export function getVideoSnapshots(channelId: string): YouTubeVideoSnapshot[] {
  return getYouTubeDB().youtube_video_snapshots.filter((s) => s.channelId === channelId);
}

export function upsertVideoSnapshot(snapshot: YouTubeVideoSnapshot): void {
  // T2: find/replace/push atomik terhadap state segar.
  updateDB((db: any) => {
    ensureYouTubeTables(db);
    const index = db.youtube_video_snapshots.findIndex((v) => v.id === snapshot.id);
    if (index >= 0) {
      db.youtube_video_snapshots[index] = { ...db.youtube_video_snapshots[index], ...snapshot };
    } else {
      db.youtube_video_snapshots.push(snapshot);
    }
  });
}
