/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Audit Trail Validator
 *
 * HONESTY (Kelompok 1): dulu validator ini mengembalikan score 100 + PASS
 * dengan narasi karangan ("Audit log registers are append-only and
 * cryptographically signed per event") tanpa memeriksa apa pun. Faktanya:
 *  - server/core/security/audit-trail.ts TIDAK mengandung mekanisme
 *    penandatanganan / verifikasi apa pun (tidak ada crypto, HMAC, hash,
 *    atau sign) — klaim "cryptographically signed" SALAH.
 *  - AuditTrailEngine di file itu hanya menyimpan di memori (array
 *    in-memory, tanpa persistensi file) dan mengisi seed awal
 *    (seedInitialAudits) — bukan ledger append-only yang ditegakkan.
 *  - data/google_audit_logs.json dan data/event_store.json adalah file
 *    JSON/NDJSON biasa yang bisa ditulis ulang siapa saja — tidak ada
 *    hash chain / tamper-evidence.
 *
 * Yang DIUKUR secara nyata (dan dilaporkan di details):
 *  1. data/google_audit_logs.json: ada, bisa di-parse, jumlah entri,
 *     timestamp entri terakhir, daftar aksi yang tercatat.
 *  2. data/event_store.json: ada, jumlah baris (event), timestamp event
 *     terakhir.
 *  3. Buffer audit HTTP runtime: jumlah entri yang ditangkap sejak proses
 *     berjalan, via getRecentHttpAudits() (server/security.ts).
 *  4. Ada/tidaknya mekanisme penandatanganan di audit-trail.ts
 *     (pemeriksaan statis source): tidak ada.
 *
 * Integritas jejak audit (append-only + bertanda tangan) TIDAK BISA
 * diverifikasi dari apa pun di atas, jadi validator ini mengembalikan
 * score null + status NOT_MEASURED. Jumlah entri yang besar bukan bukti
 * integritas — karena itu jumlah TIDAK diubah menjadi skor.
 */

import fs from "node:fs";
import path from "node:path";

import { ValidationScore } from "./certification-db";
import { getRecentHttpAudits } from "../../security";

interface FileFacts {
  present: boolean;
  parseable: boolean;
  count: number | null;
  latestTimestamp: string | null;
  actions: string[];
}

function readGoogleAuditLogs(dataDir: string): FileFacts {
  const facts: FileFacts = {
    present: false,
    parseable: false,
    count: null,
    latestTimestamp: null,
    actions: [],
  };
  try {
    const raw = fs.readFileSync(
      path.join(dataDir, "google_audit_logs.json"),
      "utf8"
    );
    facts.present = true;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      facts.parseable = true;
      facts.count = parsed.length;
      const stamps = parsed
        .map((e) => (e as { timestamp?: unknown }).timestamp)
        .filter((t): t is string => typeof t === "string")
        .sort();
      facts.latestTimestamp =
        stamps.length > 0 ? stamps[stamps.length - 1] : null;
      facts.actions = [
        ...new Set(
          parsed
            .map((e) => (e as { action?: unknown }).action)
            .filter((a): a is string => typeof a === "string")
        ),
      ];
    }
  } catch {
    // file hilang / rusak — dilaporkan di details, bukan dilempar.
  }
  return facts;
}

function readEventStore(dataDir: string): FileFacts {
  const facts: FileFacts = {
    present: false,
    parseable: false,
    count: null,
    latestTimestamp: null,
    actions: [],
  };
  try {
    const raw = fs.readFileSync(path.join(dataDir, "event_store.json"), "utf8");
    facts.present = true;
    const lines = raw.split("\n").filter((l) => l.trim() !== "");
    facts.count = lines.length;
    facts.parseable = true;
    let latest: string | null = null;
    for (let i = lines.length - 1; i >= 0; i--) {
      try {
        const ts = (JSON.parse(lines[i]) as { timestamp?: unknown }).timestamp;
        if (typeof ts === "string") {
          latest = ts;
          break;
        }
      } catch {
        // baris rusak — lanjut ke baris sebelumnya.
      }
    }
    facts.latestTimestamp = latest;
  } catch {
    // file hilang / tidak bisa dibaca — dilaporkan di details.
  }
  return facts;
}

function hasSigningMechanism(): boolean | null {
  // Pemeriksaan statis: apakah audit-trail.ts memakai crypto / HMAC /
  // hash / sign / verify untuk menandatangani entri.
  try {
    const src = fs.readFileSync(
      path.join(process.cwd(), "server", "core", "security", "audit-trail.ts"),
      "utf8"
    );
    return /createHash|createHmac|createSign|createVerify|\.sign\(|\.verify\(|crypto/i.test(
      src
    );
  } catch {
    return null;
  }
}

export const auditValidator = {
  validate(): ValidationScore {
    const dataDir = path.join(process.cwd(), "data");
    const googleLogs = readGoogleAuditLogs(dataDir);
    const eventStore = readEventStore(dataDir);
    const httpAuditCount = getRecentHttpAudits().length;
    const signing = hasSigningMechanism();

    const googlePart = googleLogs.present
      ? googleLogs.parseable
        ? `${googleLogs.count} entri, terakhir ${googleLogs.latestTimestamp ?? "tanpa timestamp"}` +
          (googleLogs.actions.length > 0
            ? `, aksi: ${googleLogs.actions.join(", ")}`
            : "")
        : "ada tapi TIDAK bisa di-parse"
      : "tidak ada";
    const eventPart = eventStore.present
      ? `${eventStore.count} baris event, terakhir ${eventStore.latestTimestamp ?? "tanpa timestamp"}`
      : "tidak ada";
    const signingPart =
      signing === null
        ? "source audit-trail.ts tidak bisa dibaca sehingga mekanisme penandatanganan tidak terverifikasi"
        : signing
          ? "ditemukan mekanisme penandatanganan di audit-trail.ts (perlu verifikasi lanjutan)"
          : "TIDAK ADA mekanisme penandatanganan di server/core/security/audit-trail.ts (tidak ada crypto/HMAC/hash/sign)";

    return {
      score: null,
      status: "NOT_MEASURED",
      details:
        `Jejak audit BELUM TERUKUR: integritas (append-only + bertanda tangan kriptografis) tidak bisa diverifikasi. ` +
        `Fakta terukur: data/google_audit_logs.json ${googlePart}; ` +
        `data/event_store.json ${eventPart}; ` +
        `buffer audit HTTP sejak proses berjalan: ${httpAuditCount} entri (in-memory, hilang saat restart); ` +
        `${signingPart}. ` +
        `AuditTrailEngine (server/core/security/audit-trail.ts) hanya in-memory tanpa persistensi file. ` +
        `File-file log adalah JSON/NDJSON biasa yang bisa ditulis ulang — tidak ada hash chain / tamper-evidence. ` +
        `Jumlah entri bukan bukti integritas, jadi jumlah tidak diubah menjadi skor.`,
      timestamp: new Date().toISOString(),
    };
  },
};
