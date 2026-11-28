/**
 * @file workflow-validator.ts
 * @description Validator for Workflow Definitions and Execution Parameters.
 */

import { WorkflowDefinition, WorkflowStep } from "./workflow-db";

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class WorkflowValidator {
  private static instance: WorkflowValidator;

  private constructor() {}

  public static getInstance(): WorkflowValidator {
    if (!WorkflowValidator.instance) {
      WorkflowValidator.instance = new WorkflowValidator();
    }
    return WorkflowValidator.instance;
  }

  public validateWorkflow(definition: Partial<WorkflowDefinition>): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!definition.name || definition.name.trim().length === 0) {
      errors.push("Workflow name is required.");
    }

    if (!definition.organizationId) {
      errors.push("Workflow organizationId is required.");
    }

    if (!definition.steps || !Array.isArray(definition.steps) || definition.steps.length === 0) {
      errors.push("Workflow must contain at least one step.");
    } else {
      const stepIds = new Set<string>();
      definition.steps.forEach((step: WorkflowStep, idx: number) => {
        if (!step.stepId) {
          errors.push(`Step at index ${idx} is missing stepId.`);
        } else if (stepIds.has(step.stepId)) {
          errors.push(`Duplicate stepId '${step.stepId}' detected at index ${idx}.`);
        } else {
          stepIds.add(step.stepId);
        }

        if (!step.name) {
          warnings.push(`Step '${step.stepId || idx}' has no descriptive name.`);
        }

        if (!step.type) {
          errors.push(`Step '${step.stepId || idx}' is missing type classification.`);
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}

export const workflowValidator = WorkflowValidator.getInstance();
