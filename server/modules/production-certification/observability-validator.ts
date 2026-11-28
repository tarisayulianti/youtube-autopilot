/**
 * SPRINT C9.10 — Enterprise Production Certification Platform
 * Observability Validator
 *
 * HONESTY: skor dihitung dari pemeriksaan nyata plumbing observabilitas
 * internal, bukan karangan. Dulu: score 98 + PASS hardcode, klaim
 * "distributed tracing spans mapped across all API gateway and
 * microservice boundaries with Prometheus/OpenTelemetry exports" tanpa
 * memeriksa apa pun.
 * Kini: 4 pemeriksaan nyata — (1) observability-router.ts ada,
 * (2) server.ts me-mount observabilityRouter, (3) router mendefinisikan
 * route /metrics, (4) trace-engine.ts ada dengan penyimpanan span
 * in-process. Skor = pemeriksaan lolos / 4 * 100.
 * BATAS JUJUR: yang terukur hanya plumbing INTERNAL (endpoint /metrics
 * JSON + span in-process). TIDAK ada SDK OpenTelemetry, TIDAK ada
 * exporter Prometheus, TIDAK ada collector eksternal di package.json —
 * jadi "distributed tracing lintas microservice" TIDAK terverifikasi
 * dan tidak diklaim di sini.
 */

import * as fs from "node:fs";
import * as path from "node:path";
import { ValidationScore } from "./certification-db";

function fileContains(filePath: string, needle: string): boolean {
  try {
    return fs.readFileSync(filePath, "utf8").includes(needle);
  } catch {
    return false;
  }
}

export const observabilityValidator = {
  validate(): ValidationScore {
    const root = process.cwd();
    const routerPath = path.join(root, "server/core/observability/observability-router.ts");
    const tracePath = path.join(root, "server/core/observability/trace-engine.ts");
    const serverPath = path.join(root, "server.ts");

    const routerExists = fs.existsSync(routerPath);
    const mountedInServer =
      fileContains(serverPath, "observabilityRouter") &&
      fileContains(serverPath, "observability-router");
    const metricsRouteDefined = routerExists && fileContains(routerPath, "/metrics");
    const traceSpansStored =
      fs.existsSync(tracePath) &&
      fileContains(tracePath, "spans") &&
      fileContains(tracePath, "Map");

    const checks = [routerExists, mountedInServer, metricsRouteDefined, traceSpansStored];
    const passed = checks.filter(Boolean).length;
    const score = Math.round((passed / checks.length) * 100);

    return {
      score,
      status: passed === checks.length ? "PASS" : "FAIL",
      details:
        `Pemeriksaan nyata: observability-router.ts ${routerExists ? "ada" : "HILANG"}; ` +
        `di-mount di server.ts: ${mountedInServer ? "ya" : "TIDAK"}; ` +
        `route /metrics didefinisikan: ${metricsRouteDefined ? "ya" : "TIDAK"}; ` +
        `trace-engine menyimpan span in-process: ${traceSpansStored ? "ya" : "TIDAK"}. ` +
        `${passed}/4 pemeriksaan lolos. ` +
        `Batas: hanya plumbing internal (JSON /metrics + span in-process). ` +
        `Tidak ada SDK OpenTelemetry / exporter Prometheus / collector eksternal — tracing terdistribusi lintas service TIDAK terverifikasi.`,
      timestamp: new Date().toISOString(),
    };
  },
};
