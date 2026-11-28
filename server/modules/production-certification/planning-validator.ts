/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Strategic Planning Validator
 *
 * HONESTY: NOT_MEASURED, bukan karangan.
 * Dulu: score 96 + PASS hardcode, klaim "goal discovery cycles,
 * tree-of-thought routing weights, continuous evaluation heuristics
 * matched compliance parameters" — tanpa satu pun siklus atau
 * evaluasi yang tercatat.
 * Kenyataan: direktori kode server/modules/autonomous-planner dan
 * server/modules/planning ada, tetapi tidak ada catatan eksekusi
 * planner, bobot routing, atau evaluasi yang terukur. Engine otonom
 * tidak berjalan, jadi tidak ada perencanaan yang bisa dinilai.
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { ValidationScore } from "./certification-db";

export const planningValidator = {
  validate(): ValidationScore {
    const root = process.cwd();
    const codeExists =
      fs.existsSync(path.join(root, "server/modules/autonomous-planner")) ||
      fs.existsSync(path.join(root, "server/modules/planning"));
    return {
      score: null,
      status: "NOT_MEASURED",
      details:
        "NOT_MEASURED: tidak ada catatan eksekusi planner, bobot routing, atau evaluasi yang terukur. " +
        `Direktori kode planner ${codeExists ? "ada" : "tidak ditemukan"} — keberadaan kode bukan bukti perencanaan berjalan. ` +
        "Skor butuh eksekusi + evaluasi planner yang tercatat — belum ada.",
      timestamp: new Date().toISOString(),
    };
  },
};
