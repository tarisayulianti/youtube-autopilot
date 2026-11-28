/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Architecture Validator
 *
 * HONESTY: skor dihitung dari pemeriksaan nyata di disk, bukan karangan.
 * Dulu: score 98 + PASS hardcode, klaim "48 isolated enterprise SaaS
 * modules" dan "backward compatibility 100%" tanpa memeriksa apa pun.
 * Kini: 6 pemeriksaan keberadaan lapisan + hitung nyata jumlah modul
 * (server/modules) dan komponen (src/components). Skor = pemeriksaan
 * lolos / total * 100. Ini mengukur struktur ada/tidaknya lapisan,
 * bukan kualitas arsitektur — itu batas ukur yang jujur di sini.
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { ValidationScore } from "./certification-db";

export const architectureValidator = {
  validate(): ValidationScore {
    const root = process.cwd();
    const layers = ["server", "src", "server/modules", "src/components"];
    const layerResults = layers.map((l) => ({
      layer: l,
      exists: fs.existsSync(path.join(root, l)),
    }));
    const moduleDirs = (() => {
      try {
        return fs
          .readdirSync(path.join(root, "server/modules"), { withFileTypes: true })
          .filter((d) => d.isDirectory()).length;
      } catch {
        return 0;
      }
    })();
    const componentFiles = (() => {
      try {
        return fs
          .readdirSync(path.join(root, "src/components"), { withFileTypes: true })
          .filter((d) => d.isFile()).length;
      } catch {
        return 0;
      }
    })();

    const checks = [
      ...layerResults.map((r) => r.exists),
      moduleDirs > 0,
      componentFiles > 0,
    ];
    const passed = checks.filter(Boolean).length;
    const score = Math.round((passed / checks.length) * 100);
    const missing = layerResults.filter((r) => !r.exists).map((r) => r.layer);

    return {
      score,
      status: passed === checks.length ? "PASS" : "FAIL",
      details:
        `Pemeriksaan struktur nyata: lapisan ${layerResults.map((r) => `${r.layer}=${r.exists ? "ada" : "HILANG"}`).join(", ")}; ` +
        `${moduleDirs} direktori modul di server/modules; ${componentFiles} file komponen di src/components. ` +
        `${passed}/${checks.length} pemeriksaan lolos.` +
        (missing.length > 0 ? ` Lapisan hilang: ${missing.join(", ")}.` : "") +
        ` Skor ini hanya mengukur keberadaan lapisan, bukan kualitas arsitektur.`,
      timestamp: new Date().toISOString(),
    };
  },
};
