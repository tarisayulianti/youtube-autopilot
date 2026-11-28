/**
 * @file observability-policy-manager.ts
 * @description Observability Policy Manager for EAOS v2.
 * Enforces sampling strategies, PII payload redaction privacy rules, export throttling, and telemetry governance policies.
 *
 * @architecture Enterprise Observability & Intelligence Layer
 * @cohesion High - Focused on telemetry privacy compliance, sampling enforcement, and payload redaction rules.
 */

export interface TelemetryPolicy {
  enablePiiRedaction: boolean;
  globalSamplingRate: number; // 0.0 to 1.0
  maxPayloadBytes: number;
  allowSensitiveTraceExport: boolean;
}

export class ObservabilityPolicyManager {
  private static instance: ObservabilityPolicyManager;
  private policy: TelemetryPolicy = {
    enablePiiRedaction: true,
    globalSamplingRate: 1.0,
    maxPayloadBytes: 1048576, // 1MB
    allowSensitiveTraceExport: false
  };

  private constructor() {}

  public static getInstance(): ObservabilityPolicyManager {
    if (!ObservabilityPolicyManager.instance) {
      ObservabilityPolicyManager.instance = new ObservabilityPolicyManager();
    }
    return ObservabilityPolicyManager.instance;
  }

  public getPolicy(): TelemetryPolicy {
    return this.policy;
  }

  /**
   * Sanitizes payload stripping sensitive PII fields if redaction policy is active.
   */
  public sanitizePayload(payload: Record<string, any>): Record<string, any> {
    if (!this.policy.enablePiiRedaction) return payload;

    const sanitized = { ...payload };
    const piiFields = ['password', 'ssn', 'creditCard', 'secret', 'token', 'authorization'];

    for (const key of Object.keys(sanitized)) {
      if (piiFields.some(field => key.toLowerCase().includes(field))) {
        sanitized[key] = '[REDACTED_BY_OBSERVABILITY_POLICY]';
      }
    }

    return sanitized;
  }
}
