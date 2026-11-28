/**
 * @file forecast-engine.ts
 * @description Provides deterministic forecasting calculations (Moving Average, Linear Regression, Exponential Smoothing) without LLM dependencies.
 */

import { VersionedStateSnapshot } from "../state/enterprise-state";
import { SnapshotStore } from "./snapshot-store";

export interface ForecastPoint {
  timestamp: string;
  value: number;
}

export interface ForecastResult {
  metricKey: string;
  displayName: string;
  methodUsed: "MOVING_AVERAGE" | "LINEAR_REGRESSION" | "EXPONENTIAL_SMOOTHING";
  historicalPoints: { timestamp: string; value: number }[];
  forecastPoints: ForecastPoint[];
  // null = belum terukur: tidak cukup data historis untuk menilai
  // kecocokan model. DULU: 30 karangan saat data kurang.
  confidenceScore: number | null; // 0-100 scale based on model fit / error
  explanation: string;
  rSquared?: number;
  mape?: number; // Mean Absolute Percentage Error
}

export class ForecastEngine {
  /**
   * Generates future forecasts for a key metric using the specified method and projection days.
   */
  public static forecastMetric(
    metricKey: string,
    displayName: string,
    method: "MOVING_AVERAGE" | "LINEAR_REGRESSION" | "EXPONENTIAL_SMOOTHING",
    projectionDays = 30
  ): ForecastResult {
    const snapshots = SnapshotStore.getInstance().getAllSnapshots();
    
    // Convert to chronological order (oldest to newest) for forecast processing
    const chronologicalSnapshots = [...snapshots].reverse();
    
    // Extract history
    // NULLABLE: titik dengan nilai null (belum terukur) DISARING — dulu
    // getNestedValue mengembalikan 0 untuk null sehingga forecast
    // menghitung regresi dari deret 0 dan mengklaim confidence tinggi
    // dari nol data. Tanpa >= 3 titik terukur, jalur "Belum terukur"
    // di bawah yang jalan.
    const historicalPoints = chronologicalSnapshots.map(snap => {
      return {
        timestamp: snap.versionMetadata.timestamp,
        value: ForecastEngine.getNestedValue(snap.state, metricKey)
      };
    }).filter((pt): pt is { timestamp: string; value: number } => pt.value != null && !isNaN(pt.value));

    if (historicalPoints.length < 3) {
      // Not enough data, return flat baseline.
      // HONESTY: confidence TIDAK bisa dinilai dari < 3 titik — null =
      // belum terukur, bukan 30 karangan. Tanpa forecastPoints, tidak ada
      // prediksi yang bisa diklaim.
      return {
        metricKey,
        displayName,
        methodUsed: method,
        historicalPoints,
        forecastPoints: [],
        confidenceScore: null,
        explanation: "Belum terukur: tidak cukup data historis untuk menilai kecocokan model. Minimum 3 snapshot diperlukan; saat ini hanya tersedia " + historicalPoints.length + "."
      };
    }

    const values = historicalPoints.map(p => p.value);
    const lastDate = new Date(historicalPoints[historicalPoints.length - 1].timestamp);
    const forecastPoints: ForecastPoint[] = [];

    let confidenceScore = 80;
    let explanation = "";
    let rSquared: number | undefined;
    let mape: number | undefined;

    // 1. Core Forecasting Methods
    if (method === "LINEAR_REGRESSION") {
      // Fit line: y = mx + b
      const n = values.length;
      let sumX = 0;
      let sumY = 0;
      let sumXY = 0;
      let sumXX = 0;
      
      for (let i = 0; i < n; i++) {
        sumX += i;
        sumY += values[i];
        sumXY += i * values[i];
        sumXX += i * i;
      }

      const denominator = (n * sumXX - sumX * sumX);
      const slope = denominator !== 0 ? (n * sumXY - sumX * sumY) / denominator : 0;
      const intercept = (sumY - slope * sumX) / n;

      // Project future points
      for (let day = 1; day <= projectionDays; day++) {
        const nextDate = new Date(lastDate.getTime() + day * 24 * 60 * 60 * 1000);
        // Linear regression projects using the index (n - 1 + day)
        const projectedVal = slope * (n - 1 + day) + intercept;
        forecastPoints.push({
          timestamp: nextDate.toISOString(),
          value: parseFloat(Math.max(0, projectedVal).toFixed(2))
        });
      }

      // Calculate R^2 (Coefficient of Determination)
      let sumResidualsSq = 0;
      let sumTotalSq = 0;
      const meanY = sumY / n;

      for (let i = 0; i < n; i++) {
        const fittedVal = slope * i + intercept;
        sumResidualsSq += Math.pow(values[i] - fittedVal, 2);
        sumTotalSq += Math.pow(values[i] - meanY, 2);
      }

      rSquared = sumTotalSq !== 0 ? 1 - (sumResidualsSq / sumTotalSq) : 1;
      rSquared = parseFloat(Math.min(1, Math.max(0, rSquared)).toFixed(3));

      // Translate R^2 to confidence
      confidenceScore = Math.round(30 + rSquared * 65);
      explanation = `Least-squares linear regression (R²: ${rSquared}) indicates a stable linear ${slope >= 0 ? 'growth' : 'contraction'} trend of ${slope.toFixed(1)} units per interval.`;

    } else if (method === "EXPONENTIAL_SMOOTHING") {
      // Single Exponential Smoothing: S_t = alpha * Y_t + (1 - alpha) * S_t-1
      const alpha = 0.35; // Smoothing constant
      let smoothed = values[0];
      const n = values.length;
      
      // Calculate historical smoothed trace
      let totalPctError = 0;
      for (let i = 1; i < n; i++) {
        const prediction = smoothed;
        const actual = values[i];
        if (actual !== 0) {
          totalPctError += Math.abs((actual - prediction) / actual);
        }
        smoothed = alpha * actual + (1 - alpha) * smoothed;
      }

      mape = n > 1 ? (totalPctError / (n - 1)) * 100 : 0;
      mape = parseFloat(mape.toFixed(2));

      // Project flat out with exponential decay weighting
      for (let day = 1; day <= projectionDays; day++) {
        const nextDate = new Date(lastDate.getTime() + day * 24 * 60 * 60 * 1000);
        forecastPoints.push({
          timestamp: nextDate.toISOString(),
          value: parseFloat(smoothed.toFixed(2))
        });
      }

      confidenceScore = Math.round(Math.max(10, 100 - (mape || 0)));
      explanation = `Single Exponential Smoothing (MAPE: ${mape}%) weights recent snapshots exponentially with smoothing coefficient alpha = ${alpha}. Projections settle flat.`;

    } else {
      // MOVING AVERAGE
      const period = Math.min(7, values.length);
      let sum = 0;
      for (let i = values.length - period; i < values.length; i++) {
        sum += values[i];
      }
      const movingAvg = sum / period;

      // Project constant moving average level
      for (let day = 1; day <= projectionDays; day++) {
        const nextDate = new Date(lastDate.getTime() + day * 24 * 60 * 60 * 1000);
        forecastPoints.push({
          timestamp: nextDate.toISOString(),
          value: parseFloat(movingAvg.toFixed(2))
        });
      }

      // Compute standard deviation of historical points relative to moving average as an error margin
      let varianceSum = 0;
      for (let i = values.length - period; i < values.length; i++) {
        varianceSum += Math.pow(values[i] - movingAvg, 2);
      }
      const stdDev = Math.sqrt(varianceSum / period);
      const coeffOfVariation = movingAvg !== 0 ? stdDev / movingAvg : 0;

      confidenceScore = Math.round(Math.max(20, 95 - coeffOfVariation * 100));
      explanation = `Trailing Moving Average (Period: ${period}) projects the simple arithmetic mean of the last ${period} periods. Best suited for high-volatility parameters.`;
    }

    return {
      metricKey,
      displayName,
      methodUsed: method,
      historicalPoints,
      forecastPoints,
      confidenceScore,
      explanation,
      rSquared,
      mape
    };
  }

  /**
   * Helper utility to safely retrieve nested property values from an object via dotted path string.
   * Returns null when the path is missing, null, or not numeric — null means
   * "unmeasured", never 0 (0 would fabricate a historical data point).
   */
  public static getNestedValue(obj: any, path: string): number | null {
    if (!obj || !path) return null;
    const parts = path.split(".");
    let current = obj;
    for (const part of parts) {
      if (current === null || current === undefined) return null;
      current = current[part];
    }
    if (typeof current === "number") return current;
    const parsed = parseFloat(String(current));
    return isNaN(parsed) ? null : parsed;
  }
}
export default ForecastEngine;
