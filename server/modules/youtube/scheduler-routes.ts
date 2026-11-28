import { Router, Request, Response } from 'express';
import { getSchedules, saveSchedules, getSchedulerAuditLogs, addSchedulerAudit } from './scheduler-db.js';
import { pollScheduler, getSchedulerHealth, getScheduleDateTime } from './scheduler.js';
import { PublishSchedule } from '../../../src/types.js';
import { getActiveUploadProgress } from './resumable-uploader.js';

const router = Router();

// GET /api/publishing/schedules - Get all schedules and logs
router.get('/schedules', (req: Request, res: Response) => {
  try {
    const schedules = getSchedules();
    const logs = getSchedulerAuditLogs();
    res.json({
      success: true,
      schedules,
      logs
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Unable to fetch schedules.' });
  }
});

// POST /api/publishing/schedules - Create a new schedule
router.post('/schedules', (req: Request, res: Response) => {
  try {
    const { title, description, channelId, publishDate, publishTime, timezone, priority, enabled, repeatType, repeatInterval } = req.body;

    if (!title || !channelId || !publishDate || !publishTime) {
      res.status(400).json({ success: false, error: 'Missing required fields (title, channelId, publishDate, publishTime)' });
      return;
    }

    const schedules = getSchedules();
    const id = `sched-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    
    // Calculate initial nextExecution ISO timestamp
    const initialDate = getScheduleDateTime(publishDate, publishTime, timezone || 'UTC');
    const nextExecution = initialDate.toISOString();

    const newSchedule: PublishSchedule = {
      id,
      scheduleId: id,
      title,
      description,
      channelId,
      publishDate,
      publishTime,
      timezone: timezone || 'UTC',
      priority: priority || 'medium',
      enabled: enabled !== undefined ? enabled : true,
      repeatType: repeatType || 'NONE',
      repeatInterval: repeatInterval ? Number(repeatInterval) : 1,
      lastExecution: null,
      nextExecution,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    schedules.push(newSchedule);
    saveSchedules(schedules);

    // Write audit logs
    addSchedulerAudit(
      newSchedule.enabled ? 'Schedule Enabled' : 'Schedule Disabled',
      `Schedule "${title}" created. Initial execution scheduled for: ${newSchedule.nextExecution}`,
      newSchedule.id
    );

    addSchedulerAudit(
      'Schedule Loaded',
      `Schedule "${title}" loaded into active scheduler index.`,
      newSchedule.id
    );

    res.status(201).json({ success: true, schedule: newSchedule });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Unable to create schedule.' });
  }
});

// PUT /api/publishing/schedules/:id - Full update
router.put('/schedules/:id', (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const schedules = getSchedules();
    const idx = schedules.findIndex(s => s.id === id || s.scheduleId === id);

    if (idx === -1) {
      res.status(404).json({ success: false, error: 'Schedule not found.' });
      return;
    }

    const schedule = schedules[idx];
    const { title, description, channelId, publishDate, publishTime, timezone, priority, enabled, repeatType, repeatInterval } = req.body;

    if (enabled !== undefined && enabled !== schedule.enabled) {
      addSchedulerAudit(
        enabled ? 'Schedule Enabled' : 'Schedule Disabled',
        `Schedule "${title || schedule.title}" was manually ${enabled ? 'enabled' : 'disabled'} via PUT update.`,
        schedule.id
      );
    }

    schedule.title = title !== undefined ? title : schedule.title;
    schedule.description = description !== undefined ? description : schedule.description;
    schedule.channelId = channelId !== undefined ? channelId : schedule.channelId;
    schedule.publishDate = publishDate !== undefined ? publishDate : schedule.publishDate;
    schedule.publishTime = publishTime !== undefined ? publishTime : schedule.publishTime;
    schedule.timezone = timezone !== undefined ? timezone : schedule.timezone;
    schedule.priority = priority !== undefined ? priority : schedule.priority;
    schedule.enabled = enabled !== undefined ? enabled : schedule.enabled;
    schedule.repeatType = repeatType !== undefined ? repeatType : schedule.repeatType;
    schedule.repeatInterval = repeatInterval !== undefined ? Number(repeatInterval) : schedule.repeatInterval;
    schedule.updatedAt = new Date().toISOString();

    // Recalculate next execution if publishing dates/times altered
    if (publishDate !== undefined || publishTime !== undefined || timezone !== undefined) {
      const initialDate = getScheduleDateTime(schedule.publishDate, schedule.publishTime, schedule.timezone);
      schedule.nextExecution = initialDate.toISOString();
    }

    schedules[idx] = schedule;
    saveSchedules(schedules);

    res.json({ success: true, schedule });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Unable to update schedule.' });
  }
});

// PATCH /api/publishing/schedules/:id - Quick status change (Enable / Disable)
router.patch('/schedules/:id', (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const schedules = getSchedules();
    const idx = schedules.findIndex(s => s.id === id || s.scheduleId === id);

    if (idx === -1) {
      res.status(404).json({ success: false, error: 'Schedule not found.' });
      return;
    }

    const schedule = schedules[idx];
    const { enabled } = req.body;

    if (enabled !== undefined && enabled !== schedule.enabled) {
      schedule.enabled = enabled;
      schedule.updatedAt = new Date().toISOString();
      schedules[idx] = schedule;
      saveSchedules(schedules);

      addSchedulerAudit(
        enabled ? 'Schedule Enabled' : 'Schedule Disabled',
        `Schedule "${schedule.title}" was manually ${enabled ? 'enabled' : 'disabled'}.`,
        schedule.id
      );

      res.json({ success: true, schedule });
    } else {
      res.json({ success: true, schedule, message: 'No enabled state change requested.' });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Unable to toggle schedule status.' });
  }
});

// DELETE /api/publishing/schedules/:id - Delete a schedule
router.delete('/schedules/:id', (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const schedules = getSchedules();
    const idx = schedules.findIndex(s => s.id === id || s.scheduleId === id);

    if (idx === -1) {
      res.status(404).json({ success: false, error: 'Schedule not found.' });
      return;
    }

    const schedule = schedules[idx];
    schedules.splice(idx, 1);
    saveSchedules(schedules);

    addSchedulerAudit(
      'Schedule Skipped',
      `Schedule "${schedule.title}" has been deleted.`,
      id
    );

    res.json({ success: true, message: 'Schedule successfully deleted.' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Unable to delete schedule.' });
  }
});

// GET /api/publishing/upload-health - Retrieve active video upload progress status
router.get('/upload-health', (req: Request, res: Response) => {
  try {
    const activeUpload = getActiveUploadProgress();
    res.json({
      success: true,
      activeUpload
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Unable to retrieve active upload progress statistics.'
    });
  }
});

// GET /api/publishing/scheduler - Health endpoint
router.get('/scheduler', (req: Request, res: Response) => {
  try {
    const health = getSchedulerHealth();
    res.json({
      success: true,
      scheduler: health
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Unable to fetch scheduler diagnostics.' });
  }
});

// POST /api/publishing/scheduler/run - Force manual scheduler evaluation
router.post('/scheduler/run', async (req: Request, res: Response) => {
  try {
    await pollScheduler();
    const health = getSchedulerHealth();
    res.json({
      success: true,
      message: 'Scheduler evaluation cycle triggered successfully.',
      scheduler: health
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Unable to trigger scheduler run.' });
  }
});

export default router;
