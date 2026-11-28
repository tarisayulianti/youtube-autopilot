/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Backup Integrity Validator
 *
 * HONESTY: skor dihitung dari pemeriksaan nyata file backup, bukan karangan.
 * Dulu: score 100 + PASS hardcode, klaim "snapshot restores verified ...
 * recovery times under 8 seconds" tanpa pernah memeriksa backup apa pun.
 * Kini: 5 pemeriksaan nyata — (1) direktori data/backups ada, (2) ada
 * file backup app_db-*.json, (3) backup terbaru bisa di-parse sebagai
 * JSON, (4) backup terbaru berumur < 7 hari, (5) data/app_db.json ada
 * dan bisa di-parse. Skor = pemeriksaan lolos / 5 * 100.
 * Batas jujur: ini TIDAK menguji restore (tidak ada uji restore yang
 * pernah dijalankan), jadi tidak ada klaim waktu pemulihan/restore.
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { ValidationScore } from "./certification-db";

const MAX_BACKUP_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 hari

function parsesAsJson(filePath: string): boolean {
  try {
    JSON.parse(fs.readFileSync(filePath, "utf8"));
    return true;
  } catch {
    return false;
  }
}

export const backupValidator = {
  validate(): ValidationScore {
    const root = process.cwd();
    const backupsDir = path.join(root, "data/backups");
    const liveDb = path.join(root, "data/app_db.json");

    const dirExists = fs.existsSync(backupsDir);
    let backupFiles: string[] = [];
    if (dirExists) {
      try {
        backupFiles = fs
          .readdirSync(backupsDir)
          .filter((f) => f.startsWith("app_db-") && f.endsWith(".json"))
          .sort();
      } catch {
        backupFiles = [];
      }
    }

    const newest = backupFiles.length > 0 ? backupFiles[backupFiles.length - 1] : null;
    const newestPath = newest ? path.join(backupsDir, newest) : null;
    const newestParses = newestPath ? parsesAsJson(newestPath) : false;
    const newestAgeMs =
      newestPath != null ? Date.now() - fs.statSync(newestPath).mtimeMs : null;
    const newestFresh =
      newestAgeMs != null && newestAgeMs >= 0 && newestAgeMs < MAX_BACKUP_AGE_MS;
    const liveDbParses = fs.existsSync(liveDb) && parsesAsJson(liveDb);

    const checks = [dirExists, backupFiles.length > 0, newestParses, newestFresh, liveDbParses];
    const passed = checks.filter(Boolean).length;
    const score = Math.round((passed / checks.length) * 100);

    return {
      score,
      status: passed === checks.length ? "PASS" : "FAIL",
      details:
        `Pemeriksaan nyata: direktori data/backups ${dirExists ? "ada" : "HILANG"}; ` +
        `${backupFiles.length} file backup app_db-*.json; ` +
        (newest
          ? `terbaru ${newest} (umur ${newestAgeMs != null ? (newestAgeMs / 3600000).toFixed(1) : "?"} jam, ${newestParses ? "JSON valid" : "JSON TIDAK VALID"}, ${newestFresh ? "masih segar < 7 hari" : "sudah lebih dari 7 hari"}); `
          : "tidak ada file backup; ") +
        `data/app_db.json ${liveDbParses ? "ada dan JSON valid" : "HILANG atau JSON tidak valid"}. ` +
        `${passed}/5 pemeriksaan lolos. ` +
        `Tidak diuji: restore/pemulihan — tidak ada uji restore, jadi tidak ada klaim waktu pemulihan.`,
      timestamp: new Date().toISOString(),
    };
  },
};
