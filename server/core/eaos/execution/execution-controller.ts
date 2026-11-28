/**
 * @file execution-controller.ts
 * @description Execution Controller for EAOS v2.
 * Controls running executions with start, pause, resume, cancel, terminate, and state transition commands.
 *
 * @architecture Autonomous AI Execution Layer
 * @cohesion High - Focused on runtime lifecycle control commands, state updates, and command event notifications.
 */

import { EventDispatcher } from '../event-dispatcher';
import { createEnterpriseEvent } from '../event-contract';
import { ExecutionManager } from './execution-manager';

export type ControllerCommand = 'START' | 'PAUSE' | 'RESUME' | 'CANCEL' | 'TERMINATE';

export class ExecutionController {
  private static instance: ExecutionController;
  private eventDispatcher = EventDispatcher.getInstance();
  private executionManager = ExecutionManager.getInstance();

  private constructor() {}

  public static getInstance(): ExecutionController {
    if (!ExecutionController.instance) {
      ExecutionController.instance = new ExecutionController();
    }
    return ExecutionController.instance;
  }

  /**
   * Executes a control command on an active execution.
   */
  public async sendCommand(executionId: string, command: ControllerCommand): Promise<boolean> {
    const exec = this.executionManager.getExecution(executionId);
    if (!exec) return false;

    let eventType = '';
    switch (command) {
      case 'START':
        this.executionManager.updateState(executionId, 'RUNNING');
        eventType = 'execution.started';
        break;
      case 'PAUSE':
        this.executionManager.updateState(executionId, 'PAUSED');
        eventType = 'execution.paused';
        break;
      case 'RESUME':
        this.executionManager.updateState(executionId, 'RUNNING');
        eventType = 'execution.resumed';
        break;
      case 'CANCEL':
      case 'TERMINATE':
        this.executionManager.updateState(executionId, 'FAILED');
        eventType = 'execution.failed';
        break;
    }

    if (eventType) {
      await this.eventDispatcher.publish(
        createEnterpriseEvent({
          type: eventType,
          source: 'execution-controller',
          payload: { executionId, command, newState: exec.state }
        })
      );
    }

    return true;
  }
}
