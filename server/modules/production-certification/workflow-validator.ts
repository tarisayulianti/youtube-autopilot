/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Workflow Engine Validator
 *
 * HONESTY: NOT_MEASURED, bukan karangan.
 * Dulu: score 97 + PASS hardcode, klaim "multi-tier step transitions,
 * automated retry backoffs, and DAG loops check out with 100%
 * execution correctness" — tanpa satu pun eksekusi workflow yang
 * tercatat.
 * Kenyataan: direktori kode server/modules/workflow ada, tetapi tidak
 * ada log eksekusi workflow, transisi state, atau retry yang terukur.
 * Keberadaan kode bukan bukti eksekusi benar.
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { ValidationScore } from "./certification-db";

export const workflowValidator = {
  validate(): ValidationScore {
    const codeExists = fs.existsSync(path.join(process.cwd(), "server/modules/workflow"));
    return {
      score: null,
      status: "NOT_MEASURED",
      details:
        "NOT_MEASURED: tidak ada log eksekusi workflow, transisi state, atau retry yang terukur. " +
        `Direktori kode server/modules/workflow ${codeExists ? "ada" : "tidak ditemukan"} — keberadaan kode bukan bukti eksekusi benar. ` +
        "Klaim 100% correctness dulu tidak punya sumber. Skor butuh log eksekusi nyata — belum ada.",
      timestamp: new Date().toISOString(),
    };
  },
};
