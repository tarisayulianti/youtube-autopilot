/**
 * @file evolution-validator.ts
 * @description Validates candidate parameters and verifies thresholds are met before promotion.
 */

import { EvolutionCandidate } from "./evolution-db";

export class EvolutionValidatorService {
  private static CONFIDENCE_THRESHOLD = 70; // Configurable threshold

  public static validate(candidate: EvolutionCandidate): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!candidate.title || candidate.title.length < 5) {
      errors.push("Invalid candidate title length.");
    }

    if (!candidate.originalConfig || Object.keys(candidate.originalConfig).length === 0) {
      errors.push("Missing original configuration context.");
    }

    if (!candidate.mutatedConfig || Object.keys(candidate.mutatedConfig).length === 0) {
      errors.push("Missing mutated configuration context.");
    }

    if (candidate.confidenceScore < this.CONFIDENCE_THRESHOLD) {
      errors.push(`Confidence score (${candidate.confidenceScore}) falls below configurable threshold (${this.CONFIDENCE_THRESHOLD}%).`);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  public static setThreshold(threshold: number) {
    this.CONFIDENCE_THRESHOLD = threshold;
  }

  public static getThreshold(): number {
    return this.CONFIDENCE_THRESHOLD;
  }
}
