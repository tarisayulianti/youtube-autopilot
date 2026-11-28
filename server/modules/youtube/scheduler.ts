import { getSchedules, saveSchedules, getSchedulerAuditLogs, addSchedulerAudit } from './scheduler-db.js';
import { getQueue, enqueueTask } from './queue-db.js';
import { PublishSchedule, RepeatType } from '../../../src/types.js';

let isExecutingTick = false;
let pollingIntervalId: NodeJS.Timeout | null = null;
let lastPollTime: string | null = null;
let schedulerRunning = false;

/**
 * Parses the publish date, time, and timezone into a standard Date object.
 */
export function getScheduleDateTime(publishDate: string, publishTime: string, timezone?: string): Date {
  const dStr = `${publishDate}T${publishTime}:00`;
  if (!timezone || timezone === 'UTC' || timezone === 'Z') {
    return new Date(dStr + 'Z');
  }
  return new Date(dStr);
}

/**
 * Calculates the next execution timestamp based on the last run date and repeat parameters.
 */
export function calculateNextExecution(schedule: {
  repeatType: RepeatType;
  repeatInterval?: number;
}, lastRunDate: Date): Date | null {
  if (schedule.repeatType === 'NONE') {
    return null;
  }

  const interval = schedule.repeatInterval || 1;
  const nextDate = new Date(lastRunDate.getTime());

  if (schedule.repeatType === 'DAILY') {
    nextDate.setDate(nextDate.getDate() + interval);
  } else if (schedule.repeatType === 'WEEKLY') {
    nextDate.setDate(nextDate.getDate() + (7 * interval));
  } else if (schedule.repeatType === 'MONTHLY') {
    nextDate.setMonth(nextDate.getMonth() + interval);
  } else if (schedule.repeatType === 'CUSTOM_INTERVAL') {
    nextDate.setDate(nextDate.getDate() + interval);
  }

  return nextDate;
}

/**
 * Returns dynamic metrics on executed schedules for today.
 */
export function getExecutedTodayCount(): number {
  const logs = getSchedulerAuditLogs();
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  return logs.filter(log => {
    const isToday = new Date(log.timestamp).getTime() >= startOfDay.getTime();
    return isToday && (log.event === 'Schedule Triggered' || log.event === 'Recovery Executed');
  }).length;
}

/**
 * Returns dynamic metrics on enqueued missed recoveries.
 */
export function getMissedRecoveriesCount(): number {
  const logs = getSchedulerAuditLogs();
  return logs.filter(log => log.event === 'Recovery Executed').length;
}

/**
 * Scans schedules and triggers task enqueuing based on matching execution times or offline missed detection.
 */
export async function pollScheduler(): Promise<void> {
  if (isExecutingTick || !schedulerRunning) return;
  isExecutingTick = true;
  lastPollTime = new Date().toISOString();

  try {
    const schedules = getSchedules();
    const queue = getQueue();
    const now = new Date();

    for (const schedule of schedules) {
      if (!schedule.enabled) continue;

      // Initialize nextExecution if missing
      if (!schedule.nextExecution) {
        const initialDate = getScheduleDateTime(schedule.publishDate, schedule.publishTime, schedule.timezone);
        schedule.nextExecution = initialDate.toISOString();
        schedule.updatedAt = new Date().toISOString();
        saveSchedules(schedules);
      }

      const nextExecTime = new Date(schedule.nextExecution).getTime();
      const nowTime = now.getTime();
      const diffMs = nowTime - nextExecTime;

      // DUPLICATE PROTECTION: Verify no identical task exists for the schedule and target execution time
      const alreadyEnqueued = queue.some(t => {
        return t.payload && 
               t.payload.scheduleId === schedule.id && 
               t.payload.scheduleExecutionTime === schedule.nextExecution &&
               t.status !== 'CANCELLED';
      });

      if (alreadyEnqueued) {
        // If it's already enqueued but nextExecution is in the past, advance to next recurrence
        if (diffMs > 30000) {
          const oldNextExec = schedule.nextExecution;
          const nextDate = calculateNextExecution(schedule, new Date(schedule.nextExecution));
          
          schedule.lastExecution = oldNextExec;
          schedule.nextExecution = nextDate ? nextDate.toISOString() : null;
          schedule.updatedAt = new Date().toISOString();
          saveSchedules(schedules);

          addSchedulerAudit(
            'Schedule Skipped',
            `Skipped evaluation of schedule "${schedule.title}" because a queue task already exists for execution timestamp ${oldNextExec}. Next run shifted to: ${schedule.nextExecution || 'NONE'}.`,
            schedule.id
          );
        }
        continue;
      }

      // Time Validation: Execution window (±30 seconds)
      const isWithinWindow = Math.abs(diffMs) <= 30000;
      // Missed Execution: older than 30 seconds ago
      const isMissed = diffMs > 30000;

      if (isWithinWindow) {
        // NORMAL TRIGGER
        try {
          const task = enqueueTask({
            channelId: schedule.channelId,
            taskType: 'publish_video',
            priority: schedule.priority,
            createdBy: 'scheduler',
            payload: {
              title: schedule.title,
              description: schedule.description || 'Uploaded autonomously via Scheduler Engine.',
              scheduleId: schedule.id,
              scheduleExecutionTime: schedule.nextExecution,
              category: 'Tech'
            }
          });

          // Logs
          addSchedulerAudit(
            'Schedule Triggered',
            `Schedule "${schedule.title}" triggered at scheduled time.`,
            schedule.id,
            task.id
          );
          addSchedulerAudit(
            'Queue Created',
            `Task successfully enqueued for Schedule "${schedule.title}". Task ID: ${task.id}`,
            schedule.id,
            task.id
          );

          // Update execution timestamps
          const oldNextExec = schedule.nextExecution;
          const nextDate = calculateNextExecution(schedule, new Date(schedule.nextExecution));
          
          schedule.lastExecution = oldNextExec;
          schedule.nextExecution = nextDate ? nextDate.toISOString() : null;
          schedule.updatedAt = new Date().toISOString();
          saveSchedules(schedules);

        } catch (err: any) {
          addSchedulerAudit(
            'Schedule Skipped',
            `Failed to trigger schedule "${schedule.title}": ${err.message}`,
            schedule.id
          );
        }
      } else if (isMissed) {
        // MISSED EXECUTION RECOVERY
        try {
          const task = enqueueTask({
            channelId: schedule.channelId,
            taskType: 'publish_video',
            priority: schedule.priority,
            createdBy: 'scheduler',
            payload: {
              title: schedule.title,
              description: schedule.description || 'Uploaded autonomously via Scheduler Engine (Offline Recovery).',
              scheduleId: schedule.id,
              scheduleExecutionTime: schedule.nextExecution,
              category: 'Tech'
            }
          });

          addSchedulerAudit(
            'Recovery Executed',
            `Offline Recovery: Missed execution detected for "${schedule.title}" (Scheduled: ${new Date(schedule.nextExecution).toLocaleString()}). Missed task has been enqueued immediately.`,
            schedule.id,
            task.id
          );
          addSchedulerAudit(
            'Queue Created',
            `Offline recovery queue task successfully enqueued. Task ID: ${task.id}`,
            schedule.id,
            task.id
          );

          // Update execution timestamps
          const oldNextExec = schedule.nextExecution;
          const nextDate = calculateNextExecution(schedule, new Date(schedule.nextExecution));
          
          schedule.lastExecution = oldNextExec;
          schedule.nextExecution = nextDate ? nextDate.toISOString() : null;
          schedule.updatedAt = new Date().toISOString();
          saveSchedules(schedules);

        } catch (err: any) {
          addSchedulerAudit(
            'Schedule Skipped',
            `Failed to recover missed schedule "${schedule.title}": ${err.message}`,
            schedule.id
          );
        }
      }
    }
  } catch (err: any) {
    console.error('Scheduler main loop exception:', err);
  } finally {
    isExecutingTick = false;
  }
}

/**
 * Starts the automatic Scheduler polling loop.
 */
export function startSchedulerEngine(): void {
  if (pollingIntervalId) {
    console.warn('Scheduler engine is already running.');
    return;
  }

  schedulerRunning = true;
  console.log('[SCHEDULER STARTUP] Initializing deterministic Scheduler Engine (30-second loop)');
  
  // Register startup audit log
  addSchedulerAudit('Scheduler Started', 'Scheduler Engine initialized and polling started.');

  // Run initial poll instantly
  pollScheduler().catch(err => console.error('Initial scheduler poll error:', err));

  // Set interval loop of exactly 30 seconds
  pollingIntervalId = setInterval(() => {
    pollScheduler().catch(err => {
      console.error('Fatal: Scheduler polling tick failure:', err);
    });
  }, 30000);
}

/**
 * Gracefully shuts down the Scheduler Engine.
 */
export function stopSchedulerEngine(): void {
  console.log('[SCHEDULER SHUTDOWN] Terminating Scheduler Engine...');
  schedulerRunning = false;
  if (pollingIntervalId) {
    clearInterval(pollingIntervalId);
    pollingIntervalId = null;
  }
  console.log('[SCHEDULER SHUTDOWN] Scheduler Engine stopped gracefully.');
}

/**
 * Returns the current live health diagnostics of the Scheduler.
 */
export function getSchedulerHealth() {
  const schedules = getSchedules();
  const enabledCount = schedules.filter(s => s.enabled).length;
  const disabledCount = schedules.filter(s => !s.enabled).length;

  // Find next upcoming schedule
  let nextSchedule: PublishSchedule | null = null;
  const enabledSchedules = schedules.filter(s => s.enabled && s.nextExecution);
  if (enabledSchedules.length > 0) {
    enabledSchedules.sort((a, b) => {
      return new Date(a.nextExecution!).getTime() - new Date(b.nextExecution!).getTime();
    });
    nextSchedule = enabledSchedules[0];
  }

  return {
    running: schedulerRunning,
    currentTime: new Date().toISOString(),
    schedulesLoaded: schedules.length,
    enabled: enabledCount,
    disabled: disabledCount,
    nextSchedule: nextSchedule ? {
      scheduleId: nextSchedule.id,
      title: nextSchedule.title,
      nextExecution: nextSchedule.nextExecution
    } : null,
    executedToday: getExecutedTodayCount(),
    missedRecoveries: getMissedRecoveriesCount(),
    lastPoll: lastPollTime
  };
}
