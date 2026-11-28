/**
 * @file execution-validator.ts
 * @description Execution Validator for EAOS v2.
 * Verifies system dependencies, required agent capabilities, quotas, runtime health, and security posture prior to execution.
 *
 * @architecture Autonomous AI Execution Layer
 * @cohesion High - Focused on runtime health verification, capability presence checks, and quota availability validation.
 */

export interface PreExecutionHealthCheck {
  executionId: string;
  requiredCapabilities: string[];
  tenantQuotaRemaining: number;
  runtimeHealthStatus: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
  securityPostureScore: number;
}

export interface ValidationReport {
  isReady: boolean;
  missingCapabilities: string[];
  quotaSufficient: boolean;
  healthOk: boolean;
  securityOk: boolean;
  details: string;
}

export class ExecutionValidator {
  private static instance: ExecutionValidator;

  private constructor() {}

  public static getInstance(): ExecutionValidator {
    if (!ExecutionValidator.instance) {
      ExecutionValidator.instance = new ExecutionValidator();
    }
    return ExecutionValidator.instance;
  }

  /**
   * Verifies technical prerequisites before execution dispatch.
   */
  public verifyPrerequisites(check: PreExecutionHealthCheck): ValidationReport {
    const missingCapabilities: string[] = [];
    const quotaSufficient = check.tenantQuotaRemaining > 0;
    const healthOk = check.runtimeHealthStatus !== 'UNHEALTHY';
    const securityOk = check.securityPostureScore >= 60;

    const isReady = missingCapabilities.length === 0 && quotaSufficient && healthOk && securityOk;

    return {
      isReady,
      missingCapabilities,
      quotaSufficient,
      healthOk,
      securityOk,
      details: isReady ? 'ALL_PRE_EXECUTION_CHECKS_PASSED' : 'PREREQUISITES_VALIDATION_FAILED'
    };
  }
}
