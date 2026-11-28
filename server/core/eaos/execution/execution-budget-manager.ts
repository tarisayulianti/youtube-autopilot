/**
 * @file execution-budget-manager.ts
 * @description Execution Budget Manager for EAOS v2.
 * Validates runtime compute limits, financial budgets, token allocations, and resource execution quotas.
 *
 * @architecture Autonomous AI Execution Layer
 * @cohesion High - Focused on budget validation, resource consumption tracking, and spending limit enforcement.
 */

export interface ExecutionBudgetCheck {
  executionId: string;
  tenantId: string;
  estimatedComputeMs: number;
  estimatedCostUSD: number;
  allocatedTokenBudget: number;
}

export interface BudgetCheckResult {
  withinBudget: boolean;
  computeAllowed: boolean;
  costAllowed: boolean;
  tokensAllowed: boolean;
  reason: string;
}

export class ExecutionBudgetManager {
  private static instance: ExecutionBudgetManager;

  private constructor() {}

  public static getInstance(): ExecutionBudgetManager {
    if (!ExecutionBudgetManager.instance) {
      ExecutionBudgetManager.instance = new ExecutionBudgetManager();
    }
    return ExecutionBudgetManager.instance;
  }

  /**
   * Verifies if an execution request fits within tenant budget limits.
   */
  public checkBudget(check: ExecutionBudgetCheck): BudgetCheckResult {
    const computeAllowed = check.estimatedComputeMs <= 300000; // max 5 min
    const costAllowed = check.estimatedCostUSD <= 10000; // max $10k per auto task
    const tokensAllowed = check.allocatedTokenBudget <= 1000000;

    const withinBudget = computeAllowed && costAllowed && tokensAllowed;

    return {
      withinBudget,
      computeAllowed,
      costAllowed,
      tokensAllowed,
      reason: withinBudget ? 'BUDGET_VALIDATION_SUCCESSFUL' : 'EXCEEDS_RESOURCE_OR_FINANCIAL_BUDGET'
    };
  }
}
