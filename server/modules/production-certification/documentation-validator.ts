/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Documentation Validator
 *
 * HONESTY: NOT_MEASURED, bukan karangan.
 * Dulu: score 96 + PASS hardcode, klaim "checked all production
 * architecture layouts, deployment manuals, go-live checklists, and
 * REST schemas" — tanpa memeriksa satu pun dokumen.
 * Kenyataan yang bisa diperiksa: README.md ada dan direktori docs/
 * berisi file .md (jumlah dihitung nyata di bawah). Tetapi jumlah file
 * BUKAN skor kepatuhan — tidak ada standar cakupan dokumen yang
 * didefinisikan (dokumen apa wajib ada, seberapa mutakhir, apakah
 * skema REST cocok dengan router nyata). Tanpa standar itu, angka
 * apa pun adalah karangan, jadi NOT_MEASURED.
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { ValidationScore } from "./certification-db";

export const documentationValidator = {
  validate(): ValidationScore {
    const root = process.cwd();
    const readmeExists = fs.existsSync(path.join(root, "README.md"));
    let docsMdCount = 0;
    try {
      docsMdCount = fs
        .readdirSync(path.join(root, "docs"), { withFileTypes: true })
        .filter((d) => d.isFile() && d.name.endsWith(".md")).length;
    } catch {
      docsMdCount = 0;
    }

    return {
      score: null,
      status: "NOT_MEASURED",
      details:
        "NOT_MEASURED: tidak ada standar cakupan dokumen, jadi jumlah file bukan skor. " +
        `Observasi nyata: README.md ${readmeExists ? "ada" : "HILANG"}; docs/ berisi ${docsMdCount} file .md. ` +
        "Menilai dokumentasi butuh daftar dokumen wajib + pemeriksaan kemutakhiran/kesesuaian dengan kode — belum ada.",
      timestamp: new Date().toISOString(),
    };
  },
};
