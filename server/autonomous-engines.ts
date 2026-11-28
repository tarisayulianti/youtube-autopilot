/**
 * @file autonomous-engines.ts
 * @description Kill-switch for all autonomous background engines.
 *
 * OWNER DECISION (29 Nov 2026): the autonomous engine is OFF. The app is
 * not in use yet, and the engine recomputes and writes derived indicators
 * (causal hypotheses, validation scores, planner opportunities, portfolio
 * risks/scores, policy scores) from the "Channel Contoh" sample data on
 * every boot — making empty module DBs refill within seconds of startup.
 *
 * Default is OFF. To re-enable autonomous boot triggers (policy/portfolio
 * watchdogs, causal + planning pipelines, EAOS kernel + its 23 runtimes,
 * portfolio-routes import-time pipeline, goal-discovery ticks), set:
 *   AUTONOMOUS_ENGINES_ENABLED=1   (or "true")
 * in the environment and restart the server.
 *
 * Manual/on-demand endpoints are NOT gated by this flag: calling a
 * watchdog or pipeline explicitly from a route handler still works, because
 * that is a deliberate user action, not an automatic boot-time write.
 */

export function isAutonomousEnginesEnabled(): boolean {
  const v = (process.env.AUTONOMOUS_ENGINES_ENABLED || "").trim().toLowerCase();
  return v === "1" || v === "true";
}
