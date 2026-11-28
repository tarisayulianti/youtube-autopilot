import { StrategicDoctrine } from './strategic-types';

export interface ValidationGrade {
  passed: boolean;
  patternSupportOk: boolean;
  realitySupportOk: boolean;
  causalSupportOk: boolean;
  longevityOk: boolean;
  scores: {
    patternSupport: number;
    realitySupport: number;
    causalSupport: number;
    longevityDays: number;
  };
  reasons: string[];
}

export function validateDoctrine(doctrine: StrategicDoctrine, longevityThresholdDays: number = 30): ValidationGrade {
  const reasons: string[] = [];
  
  // Weights / scores
  const patternSupport = doctrine.confidence; // Pattern support mirrors general confidence level
  const realitySupport = doctrine.realitySupport;
  const causalSupport = doctrine.causalSupport;
  
  // Calculate age
  const ageMs = Date.now() - doctrine.createdAt;
  const longevityDays = Math.round((ageMs / (24 * 60 * 60 * 1000)) * 10) / 10;

  const patternSupportOk = patternSupport >= 80;
  const realitySupportOk = realitySupport >= 85;
  const causalSupportOk = causalSupport >= 85;
  const longevityOk = longevityDays >= longevityThresholdDays;

  if (!patternSupportOk) {
    reasons.push(`Pattern Support is ${patternSupport}%, failing raw threshold of 80%`);
  }
  if (!realitySupportOk) {
    reasons.push(`Reality Support is ${realitySupport}%, failing real-time threshold of 85%`);
  }
  if (!causalSupportOk) {
    reasons.push(`Causal Link Support is ${causalSupport}%, failing logical threshold of 85%`);
  }
  if (!longevityOk) {
    reasons.push(`Longevity period of ${longevityDays} days restricts immediate promotion (Requires ${longevityThresholdDays} days)`);
  }

  const passed = patternSupportOk && realitySupportOk && causalSupportOk && longevityOk;

  if (passed) {
    reasons.push("All strict validation gates (A, B, C, D) successfully satisfied.");
  }

  return {
    passed,
    patternSupportOk,
    realitySupportOk,
    causalSupportOk,
    longevityOk,
    scores: {
      patternSupport,
      realitySupport,
      causalSupport,
      longevityDays
    },
    reasons
  };
}
