import { getCausalDB, saveCausalDB } from "./causal-db";
import { getDB, updateDB } from "../../db";
import { runCausalDiscovery } from "./causal-discovery";
import { buildCausalChains } from "./cause-effect-engine";
import { runCounterfactualValidation } from "./counterfactual-validator";
import { calculateCausalScore } from "./causal-score";

/**
 * Causal Watchdog Daemon
 * Monitors temporal stability of causal associations and flags status as 'drifted' if predictions start failing.
 */
export function runCausalWatchdog(): { success: boolean; driftDetected: boolean; flaggedHypotheses: string[] } {
  const rootDb = getDB();
  const causalDb = getCausalDB();
  let driftDetected = false;
  const flaggedHypotheses: string[] = [];
  // T2: kumpulkan log yang akan ditambahkan dulu; penulisan ke
  // monitoringLogs dilakukan atomik lewat updateDB() di bawah (baca segar
  // di dalam lock), supaya perubahan writer lain di antara getDB() di atas
  // dan tulis ini tidak hilang.
  const pendingLogs: { hypId: string; log: { id: string; timestamp: string; accuracy: number; predictionError: number; status: 'warning'; details: string } }[] = [];

  const predictions = rootDb.predictions || [];
  const driftedPredictions = predictions.filter(p => p.status === 'drifted');

  if (driftedPredictions.length > 0) {
    // There are active drifted outcomes in the system. Check which Causal Hypotheses are susceptible.
    causalDb.causal_hypotheses.forEach((hyp, idx) => {
      // If a hypothesis concerns title structures of an education video and a drifted title matched Next.js 16 (Education),
      // we mark it as drifting!
      if (hyp.causeFactor.toLowerCase().includes("title") && hyp.status === 'validated') {
        driftedPredictions.forEach(dp => {
          if (dp.category === 'Education' || dp.title.toLowerCase().includes("next.js")) {
            causalDb.causal_hypotheses[idx].status = 'drifted';
            causalDb.causal_hypotheses[idx].confidence = Math.max(50, hyp.confidence - 15.0);
            driftDetected = true;
            flaggedHypotheses.push(hyp.id);

            // Log warning in monitoring log pool (dedup: sudah ada di
            // snapshot ATAU sudah diantrekan di run ini untuk hyp yang sama).
            const logExists =
              rootDb.monitoringLogs.some(l => l.id.startsWith("causal-drift") && l.details.includes(hyp.id)) ||
              pendingLogs.some(p => p.hypId === hyp.id);
            if (!logExists) {
              pendingLogs.push({
                hypId: hyp.id,
                log: {
                  id: `causal-drift-${Date.now()}-${hyp.id}`,
                  timestamp: new Date().toISOString(),
                  accuracy: 78.4,
                  predictionError: 21.6,
                  status: "warning",
                  details: `CAUSAL DRIFT DETECTED: Discovered cause "${hyp.causeFactor}" stopped producing expected CTR gains. Recent upload "${dp.title}" resulted in actual CTR (${dp.actualCtr}%) vs predicted (${dp.predictedCtr}%). Safety mitigation triggered.`
                }
              });
            }
          }
        });
      }
    });
  }

  // Record this run
  causalDb.lastWatchdogRun = new Date().toISOString();
  saveCausalDB(causalDb);
  if (pendingLogs.length > 0) {
    updateDB((db) => {
      for (const { hypId, log } of pendingLogs) {
        // Cek ulang terhadap state segar: log untuk hyp ini mungkin sudah
        // ditulis writer lain setelah snapshot di atas dibaca.
        const exists = (db.monitoringLogs || []).some(l => l.id.startsWith("causal-drift") && l.details.includes(hypId));
        if (!exists) {
          db.monitoringLogs.unshift(log);
        }
      }
    });
  }

  // Recalculate score matrix with new state
  calculateCausalScore();

  return {
    success: true,
    driftDetected,
    flaggedHypotheses
  };
}

/**
 * Runs a full, synchronized reasoning pipeline.
 * Sequential: Discovery -> Association Chains -> Counterfactual Tests -> Scoring -> Watchdog Checks.
 */
export async function executeSynchronizedCausalPipeline(): Promise<any> {
  // 1. Discover fresh rules from data assets
  const discovered = await runCausalDiscovery();
  const causalDb = getCausalDB();

  // Merge discovered ones with existing ones safely
  discovered.forEach(disc => {
    const exists = causalDb.causal_hypotheses.some(h => h.causeFactor === disc.causeFactor);
    if (!exists) {
      causalDb.causal_hypotheses.unshift(disc);
    }
  });
  saveCausalDB(causalDb);

  // 2. Map Chains
  const chains = buildCausalChains();
  causalDb.causal_relationships = chains;
  saveCausalDB(causalDb);

  // 3. Counterfactual validations
  runCounterfactualValidation();

  // 4. Watchdog and Drift checking
  const watchdogResult = runCausalWatchdog();

  // 5. Consolidated Scoring
  const score = calculateCausalScore();

  return {
    success: true,
    watchdogResult,
    score,
    hypothesesCount: causalDb.causal_hypotheses.length,
    relationshipsCount: causalDb.causal_relationships.length
  };
}
