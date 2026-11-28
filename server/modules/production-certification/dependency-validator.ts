/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Dependency Validator
 *
 * HONESTY: skor dihitung dari pemeriksaan nyata, bukan karangan.
 * Dulu: score 99 + PASS hardcode, klaim "0 circular references di 48
 * modul" dan "ESM/esbuild checks passed" tanpa memeriksa apa pun.
 * Kini: baca package.json, hitung dependensi yang dideklarasikan
 * (dependencies + devDependencies), periksa tiap paket benar-benar ada
 * di node_modules. Skor = paket ditemukan / total * 100.
 * Batas jujur: ini TIDAK memeriksa circular import, versi rentan, atau
 * resolusi ESM — tidak ada alat ukur itu di sini, jadi tidak diklaim.
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { ValidationScore } from "./certification-db";

export const dependencyValidator = {
  validate(): ValidationScore {
    const root = process.cwd();
    let pkg: { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
    try {
      pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
    } catch {
      return {
        score: null,
        status: "NOT_MEASURED",
        details:
          "NOT_MEASURED: package.json tidak bisa dibaca dari direktori kerja proses, jadi dependensi tidak bisa diperiksa.",
        timestamp: new Date().toISOString(),
      };
    }

    const declared = [
      ...Object.keys(pkg.dependencies ?? {}),
      ...Object.keys(pkg.devDependencies ?? {}),
    ];
    if (declared.length === 0) {
      return {
        score: null,
        status: "NOT_MEASURED",
        details: "NOT_MEASURED: package.json tidak mendeklarasikan dependensi apa pun.",
        timestamp: new Date().toISOString(),
      };
    }

    const missing = declared.filter(
      (name) => !fs.existsSync(path.join(root, "node_modules", name))
    );
    const resolved = declared.length - missing.length;
    const score = Math.round((resolved / declared.length) * 100);

    return {
      score,
      status: missing.length === 0 ? "PASS" : "FAIL",
      details:
        `Pemeriksaan nyata: ${resolved}/${declared.length} dependensi terdeklarasi ditemukan di node_modules. ` +
        (missing.length > 0
          ? `Paket hilang: ${missing.join(", ")}.`
          : "Semua dependensi terdeklarasi ada.") +
        ` Tidak diperiksa: circular import, kerentanan versi, resolusi ESM.`,
      timestamp: new Date().toISOString(),
    };
  },
};
