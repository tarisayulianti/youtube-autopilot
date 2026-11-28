/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * REST API Validator
 *
 * HONESTY: skor dihitung dari pemindaian nyata file route, bukan karangan.
 * Dulu: score 97 + PASS hardcode, klaim "JSON contract validation on
 * all routers under /api/*" dan "all modules registered correct health
 * check indicators" tanpa memeriksa satu pun router.
 * Kini: pindai rekursif server/ untuk file *-routes.ts, periksa tiap
 * file benar-benar membuat Express Router ("Router("). Skor = file
 * route yang memakai Router / total file route * 100.
 * Batas jujur: ini TIDAK memvalidasi kontrak JSON, skema respons, atau
 * health indicator tiap router — tidak ada pemeriksa kontrak di sini.
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { ValidationScore } from "./certification-db";

function collectRouteFiles(dir: string, out: string[]): void {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules") continue;
      collectRouteFiles(full, out);
    } else if (entry.isFile() && entry.name.endsWith("-routes.ts")) {
      out.push(full);
    }
  }
}

export const apiValidator = {
  validate(): ValidationScore {
    const routeFiles: string[] = [];
    collectRouteFiles(path.join(process.cwd(), "server"), routeFiles);

    if (routeFiles.length === 0) {
      return {
        score: null,
        status: "NOT_MEASURED",
        details: "NOT_MEASURED: tidak ada file *-routes.ts ditemukan di server/, jadi tidak ada router yang bisa diperiksa.",
        timestamp: new Date().toISOString(),
      };
    }

    const withoutRouter = routeFiles.filter((file) => {
      try {
        return !fs.readFileSync(file, "utf8").includes("Router(");
      } catch {
        return true;
      }
    });
    const withRouter = routeFiles.length - withoutRouter.length;
    const score = Math.round((withRouter / routeFiles.length) * 100);

    return {
      score,
      status: withoutRouter.length === 0 ? "PASS" : "FAIL",
      details:
        `Pemindaian nyata: ${routeFiles.length} file *-routes.ts di server/, ` +
        `${withRouter} di antaranya memanggil Router(). ` +
        (withoutRouter.length > 0
          ? `Tanpa Router(): ${withoutRouter.map((f) => path.relative(process.cwd(), f)).join(", ")}.`
          : "Semua file route memakai Router().") +
        ` Tidak diperiksa: kontrak JSON, skema respons, health indicator.`,
      timestamp: new Date().toISOString(),
    };
  },
};
