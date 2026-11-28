import { StrategicDoctrine, DoctrineConflict } from './strategic-types';

export function detectDoctrineConflicts(doctrines: StrategicDoctrine[]): DoctrineConflict[] {
  const conflicts: DoctrineConflict[] = [];

  // Group by terms
  // Let's create an elegant detection algorithm checking for known design trade-offs:
  // 1. CTR-maximization versus Long-term brand/retention
  // 2. Continuous Rapid release frequency versus cooling delay buffers
  
  for (let i = 0; i < doctrines.length; i++) {
    for (let j = i + 1; j < doctrines.length; j++) {
      const docA = doctrines[i];
      const docB = doctrines[j];

      // Let's inspect combinations of titles/descriptions
      const combined = (docA.title + " " + docA.description + " " + docB.title + " " + docB.description).toLowerCase();
      
      let hasConflict = false;
      let description = "";
      let severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" = "MEDIUM";
      let resolutionRecommendation = "";

      if (combined.includes("clickbait") && combined.includes("viral")) {
        hasConflict = true;
        description = `Potential optimization split between "${docA.title}" and "${docB.title}": Click propensity algorithms might enforce short-term CTR structures that damage long-term user retention.`;
        severity = "HIGH";
        resolutionRecommendation = `Enforce Brand Protection override rules, capping overall title sensationalism index below 40%.`;
      } else if (combined.includes("consistency") && combined.includes("cooling")) {
        hasConflict = true;
        description = `Resource cadence friction between "${docA.title}" and "${docB.title}": High-frequency weekly release pacing conflicts with the 12-hour keyword cooling delays.`;
        severity = "MEDIUM";
        resolutionRecommendation = `Calibrate the scheduler to queue keyword checks async during early development phases to keep pacing targets.`;
      } else if (combined.includes("nomad") && combined.includes("kubernetes")) {
        hasConflict = true;
        description = `Architecture polarization split between "${docA.title}" and "${docB.title}": Competing cloud engines risk resource splitting.`;
        severity = "HIGH";
        resolutionRecommendation = `Standardize on Nomad for scale-to-zero microservices and restrict Kubernetes solely to standard microservice environments.`;
      }

      if (hasConflict) {
        conflicts.push({
          id: `conflict-${docA.id}-${docB.id}`,
          doctrineAId: docA.id,
          doctrineBId: docB.id,
          description,
          severity,
          resolved: false,
          resolutionRecommendation,
          timestamp: Date.now()
        });
      }
    }
  }

  return conflicts;
}
