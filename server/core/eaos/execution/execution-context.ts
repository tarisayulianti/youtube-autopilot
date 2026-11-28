/**
 * @file execution-context.ts
 * @description Execution Context Manager for EAOS v2.
 * Constructs, seals, and manages immutable execution contexts capturing tenant, workflow, runtime, agent, mission, security, and approval metadata.
 *
 * @architecture Autonomous AI Execution Layer
 * @cohesion High - Focused on context initialization, context encapsulation, and runtime metadata propagation.
 */

export interface ExecutionContextData {
  executionId: string;
  tenantId: string;
  workflowId: string;
  runtimeId: string;
  agentId: string;
  missionId: string;
  securityToken: string;
  approvalState: 'PENDING' | 'APPROVED' | 'AUTO_APPROVED' | 'REJECTED';
  variables: Record<string, unknown>;
  createdAt: Date;
}

export class ExecutionContext {
  private readonly data: Readonly<ExecutionContextData>;

  constructor(initialData: Omit<ExecutionContextData, 'createdAt'>) {
    this.data = Object.freeze({
      ...initialData,
      createdAt: new Date()
    });
  }

  public get<K extends keyof ExecutionContextData>(key: K): ExecutionContextData[K] {
    return this.data[key];
  }

  public getFullContext(): Readonly<ExecutionContextData> {
    return this.data;
  }

  /**
   * Spawns a child context with overrides while retaining parent lineage.
   */
  public deriveChildContext(overrides: Partial<ExecutionContextData>): ExecutionContext {
    return new ExecutionContext({
      ...this.data,
      ...overrides,
      variables: {
        ...this.data.variables,
        ...(overrides.variables || {})
      }
    });
  }
}
