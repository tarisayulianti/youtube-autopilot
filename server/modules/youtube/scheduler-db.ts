import { getDB, updateDB } from '../../db.js';
import { PublishSchedule, SchedulerAuditLog } from '../../../src/types.js';

/**
 * Safely fetches schedules from the JSON database.
 * If the table does not exist, it initializes it as a clean empty array.
 */
export function getSchedules(): PublishSchedule[] {
  const db = getDB();
  if (!db.schedules) {
    // T2: inisialisasi lewat updateDB (atomik) lalu baca ulang.
    updateDB((d) => {
      if (!d.schedules) d.schedules = [];
    });
    return getDB().schedules ?? [];
  }
  return db.schedules;
}

/**
 * Safely saves the active schedules back to the JSON database.
 */
export function saveSchedules(schedules: PublishSchedule[]): void {
  // T2: tulis atomik — baca segar di dalam lock, jadi perubahan writer
  // lain (watchdog, publishing worker) tidak tertimpa.
  updateDB((db) => {
    db.schedules = schedules;
  });
}

/**
 * Safely fetches the scheduler audit logs.
 * If the table does not exist, it initializes it as a clean empty array.
 */
export function getSchedulerAuditLogs(): SchedulerAuditLog[] {
  const db = getDB();
  if (!db.schedulerAuditLogs) {
    updateDB((d) => {
      if (!d.schedulerAuditLogs) d.schedulerAuditLogs = [];
    });
    return getDB().schedulerAuditLogs ?? [];
  }
  return db.schedulerAuditLogs;
}

/**
 * Appends a new audit log entry for the scheduler engine.
 */
export function addSchedulerAudit(
  event: 'Scheduler Started' | 'Schedule Loaded' | 'Schedule Triggered' | 'Queue Created' | 'Schedule Skipped' | 'Duplicate Prevented' | 'Recovery Executed' | 'Schedule Disabled' | 'Schedule Enabled' | string,
  details: string,
  scheduleId: string | null = null,
  taskId: string | null = null,
  operator: string = 'system'
): SchedulerAuditLog {
  const logEntry: SchedulerAuditLog = {
    id: `sa-log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    event,
    scheduleId,
    taskId,
    operator,
    details
  };

  // T2: append atomik — push + cap dilakukan terhadap state segar di dalam
  // lock, jadi dua pemicu jadwal bersamaan tidak saling menghilangkan log.
  updateDB((db) => {
    if (!db.schedulerAuditLogs) {
      db.schedulerAuditLogs = [];
    }
    db.schedulerAuditLogs.push(logEntry);

    // Cap at 1000 logs to prevent infinite expansion
    if (db.schedulerAuditLogs.length > 1000) {
      db.schedulerAuditLogs.shift();
    }
  });

  return logEntry;
}
