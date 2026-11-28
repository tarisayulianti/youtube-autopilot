/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Tenant Isolation Validator
 *
 * HONESTY (Kelompok 1): dulu validator ini mengembalikan score 100 + PASS
 * dengan narasi karangan ("Strict row-level partition keys", "file-system
 * directory isolation", "0 data leakage anomalies detected under dense
 * load simulations") tanpa memeriksa apa pun. Faktanya:
 *  - Tidak ada row-level partition key di mana pun di app ini.
 *  - Tidak ada direktori / file data terpartisi per tenant.
 *  - Tidak ada simulasi beban / simulasi kebocoran data.
 *  - App ini dashboard single-user menurut desain (server/auth.ts:
 *    "dashboard single-user"; "Multi-user / RBAC per workspace TIDAK
 *    masuk scope K5").
 *  - Validator tenant-onboarding
 *    (server/modules/tenant-onboarding/tenant-validator.ts) mengembalikan
 *    `true` hardcode untuk ke-17 cek isolasinya tanpa memeriksa apa pun —
 *    jadi TIDAK dipakai sebagai sumber di sini.
 *
 * Yang DIUKUR secara nyata (dan dilaporkan di details):
 *  1. data/tenants_db.json ada, bisa di-parse, dan berisi berapa record.
 *  2. Berapa file data terpartisi per tenant di data/ (selain
 *     tenants_db.json sendiri): 0 — semua modul berbagi file JSON tunggal
 *     (mis. data/app_db.json), bukan penyimpanan per tenant.
 *
 * Karena tidak ada subsistem isolasi multi-tenant yang bisa diuji,
 * validator ini mengembalikan score null + status NOT_MEASURED, bukan
 * PASS karangan dan bukan FAIL yang mengada-ada (tidak ada yang gagal —
 * memang tidak ada yang diisolasi, karena desainnya single-tenant).
 */

import fs from "node:fs";
import path from "node:path";

import { ValidationScore } from "./certification-db";

export const tenantValidator = {
  validate(): ValidationScore {
    const dataDir = path.join(process.cwd(), "data");

    let tenantFilePresent = false;
    let tenantFileParseable = false;
    let tenantCount: number | null = null;
    try {
      const raw = fs.readFileSync(
        path.join(dataDir, "tenants_db.json"),
        "utf8"
      );
      tenantFilePresent = true;
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        tenantFileParseable = true;
        tenantCount = parsed.length;
      }
    } catch {
      // file hilang / rusak — dilaporkan di details, bukan dilempar.
    }

    // File data terpartisi per tenant: file di data/ yang namanya merujuk
    // ke tenant tertentu (selain tenants_db.json itu sendiri).
    let partitionedFiles = 0;
    let dataDirReadable = false;
    try {
      const names = fs.readdirSync(dataDir);
      dataDirReadable = true;
      partitionedFiles = names.filter(
        (n) =>
          n !== "tenants_db.json" &&
          n !== "tenants_db.json.bak" &&
          /^tenant[_-]/i.test(n)
      ).length;
    } catch {
      // direktori tidak bisa dibaca — dilaporkan di details.
    }

    const mainStoreShared = fs.existsSync(path.join(dataDir, "app_db.json"));

    return {
      score: null,
      status: "NOT_MEASURED",
      details:
        `Isolasi tenant BELUM TERUKUR: tidak ada subsistem isolasi multi-tenant yang bisa diperiksa di app ini. ` +
        `Fakta terukur: data/tenants_db.json ${tenantFilePresent ? (tenantFileParseable ? `ada dan bisa di-parse (${tenantCount} record tenant)` : "ada tapi TIDAK bisa di-parse") : "tidak ada"}` +
        `; file data terpartisi per tenant di data/: ${dataDirReadable ? partitionedFiles : "direktori data/ tidak bisa dibaca"}` +
        `; penyimpanan utama ${mainStoreShared ? "data/app_db.json adalah satu file bersama untuk seluruh app (bukan per tenant)" : "data/app_db.json tidak ditemukan"}` +
        `. Desain app ini single-user/single-tenant (server/auth.ts). ` +
        `Klaim lama ("row-level partition keys", "0 data leakage under dense load simulations") tidak berdasar: ` +
        `tidak ada partition key maupun simulasi beban di codebase. ` +
        `Validator tenant-onboarding (server/modules/tenant-onboarding/tenant-validator.ts) mengembalikan true hardcode ` +
        `untuk semua cek tanpa memeriksa apa pun — tidak dipakai sebagai sumber.`,
      timestamp: new Date().toISOString(),
    };
  },
};
