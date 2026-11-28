/**
 * @file workflow-scheduler.ts
 * @description EAOS v2 Workflow Scheduler.
 * Facilitates immediate, delayed, recurring, event-triggered, and manual execution of workflows,
 * fully integrated with the EventScheduler and EventSubscriberManager.
 *
 * @architecture Enterprise Autonomous Workflow Engine
 * @cohesion High - Strictly coordinates scheduling configurations, timers, and trigger events.
 * @coupling Low - Interfaces with EventScheduler, EventSubscriberManager, and WorkflowEngine.
 */

import { EventScheduler } from '../event-scheduler';
import { EventSubscriberManager } from '../event-subscriber';
import { WorkflowEngine } from './workflow-engine';
import { createEnterpriseEvent, EnterpriseEvent } from '../event-contract';

export interface WorkflowScheduleRecord {
  scheduleId: string;
  workflowId: string;
  type: 'immediate' | 'delayed' | 'cron' | 'event_triggered' | 'manual';
  triggerAt?: string;
  cronExpression?: string; // Standard cron expression representation or interval representation
  eventTopicPattern?: string; // For event-triggered execution
  variables: Record<string, any>;
  status: 'active' | 'inactive';
  createdAt: string;
}

export class WorkflowScheduler {
  private static instance: WorkflowScheduler;
  private eventScheduler: EventScheduler;
  private subscriberManager: EventSubscriberManager;
  private workflowEngine: WorkflowEngine;
  private schedules: Map<string, WorkflowScheduleRecord> = new Map();
  private activeTimers: Map<string, NodeJS.Timeout | string> = new Map();

  constructor(
    eventScheduler: EventScheduler = EventScheduler.getInstance(),
    subscriberManager: EventSubscriberManager = EventSubscriberManager.getInstance(),
    workflowEngine: WorkflowEngine = WorkflowEngine.getInstance()
  ) {
    this.eventScheduler = eventScheduler;
    this.subscriberManager = subscriberManager;
    this.workflowEngine = workflowEngine;
    this.initializeEventTriggerListener();
  }

  public static getInstance(): WorkflowScheduler {
    if (!WorkflowScheduler.instance) {
      WorkflowScheduler.instance = new WorkflowScheduler();
    }
    return WorkflowScheduler.instance;
  }

  /**
   * Schedules immediate execution of a workflow
   */
  public async scheduleImmediate(workflowId: string, variables: Record<string, any> = {}): Promise<string> {
    const scheduleId = `sched_wf_imm_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
    const record: WorkflowScheduleRecord = {
      scheduleId,
      workflowId,
      type: 'immediate',
      variables,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    this.schedules.set(scheduleId, record);

    // Run instantly
    setImmediate(() => this.workflowEngine.startWorkflow(workflowId, variables));
    return scheduleId;
  }

  /**
   * Schedules delayed execution at a specific Date/Time
   */
  public async scheduleDelayed(workflowId: string, triggerAt: Date, variables: Record<string, any> = {}): Promise<string> {
    const scheduleId = `sched_wf_del_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
    const record: WorkflowScheduleRecord = {
      scheduleId,
      workflowId,
      type: 'delayed',
      triggerAt: triggerAt.toISOString(),
      variables,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    this.schedules.set(scheduleId, record);

    // Create a deferred event to run through the system EventScheduler
    const triggerEvent = createEnterpriseEvent({
      type: 'workflow.schedule.triggered',
      source: 'workflow-scheduler',
      payload: { scheduleId, workflowId, variables }
    });

    const innerSchedId = this.eventScheduler.scheduleDeferred(triggerEvent, triggerAt);
    this.activeTimers.set(scheduleId, innerSchedId);

    return scheduleId;
  }

  /**
   * Schedules repeating executions using cron-like interval definitions
   */
  public async scheduleCron(workflowId: string, intervalMs: number, variables: Record<string, any> = {}): Promise<string> {
    const scheduleId = `sched_wf_cro_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
    const record: WorkflowScheduleRecord = {
      scheduleId,
      workflowId,
      type: 'cron',
      cronExpression: `*/${Math.round(intervalMs / 1000)}s`, // Represent interval mathematically
      variables,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    this.schedules.set(scheduleId, record);

    const triggerEvent = createEnterpriseEvent({
      type: 'workflow.schedule.triggered',
      source: 'workflow-scheduler',
      payload: { scheduleId, workflowId, variables }
    });

    const innerSchedId = this.eventScheduler.scheduleRecurring(triggerEvent, intervalMs);
    this.activeTimers.set(scheduleId, innerSchedId);

    return scheduleId;
  }

  /**
   * Sets up event-triggered execution subscribing to specific topic patterns
   */
  public async scheduleEventTriggered(workflowId: string, topicPattern: string, variables: Record<string, any> = {}): Promise<string> {
    const scheduleId = `sched_wf_evt_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
    const record: WorkflowScheduleRecord = {
      scheduleId,
      workflowId,
      type: 'event_triggered',
      eventTopicPattern: topicPattern,
      variables,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    this.schedules.set(scheduleId, record);

    // Register subscription
    const subId = this.subscriberManager.register(topicPattern, async (event) => {
      if (record.status === 'active') {
        await this.workflowEngine.startWorkflow(workflowId, { ...variables, triggeringEvent: event });
      }
    });

    this.activeTimers.set(scheduleId, subId);
    return scheduleId;
  }

  /**
   * Manually executes a workflow with an execution override context
   */
  public async executeManual(workflowId: string, variables: Record<string, any> = {}): Promise<string> {
    return this.scheduleImmediate(workflowId, { ...variables, manualExecution: true });
  }

  /**
   * Deactivates / Cancels a workflow schedule
   */
  public async cancelSchedule(scheduleId: string): Promise<boolean> {
    const record = this.schedules.get(scheduleId);
    if (!record) return false;

    record.status = 'inactive';
    const ref = this.activeTimers.get(scheduleId);

    if (ref) {
      if (typeof ref === 'string') {
        if (ref.startsWith('sched_')) {
          this.eventScheduler.cancel(ref);
        } else if (ref.startsWith('sub_')) {
          this.subscriberManager.remove(ref);
        }
      }
      this.activeTimers.delete(scheduleId);
    }

    return true;
  }

  /**
   * Fetches active schedules list
   */
  public async listSchedules(): Promise<WorkflowScheduleRecord[]> {
    return Array.from(this.schedules.values());
  }

  private initializeEventTriggerListener(): void {
    // Intercept deferred schedule trigger events fired by EventScheduler
    this.subscriberManager.register('workflow.schedule.triggered', async (event: EnterpriseEvent) => {
      const { scheduleId, workflowId, variables } = event.payload;
      const record = this.schedules.get(scheduleId);
      
      if (record && record.status === 'active') {
        await this.workflowEngine.startWorkflow(workflowId, variables);
      }
    });
  }
}
