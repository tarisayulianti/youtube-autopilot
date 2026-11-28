import { Router, Request, Response } from 'express';
import { 
  getQueue, 
  saveQueue,
  getTaskById, 
  enqueueTask, 
  updateTaskStatus, 
  retryTask, 
  cancelTask, 
  deleteTask, 
  getQueueHistory 
} from './queue-db.js';
import { QueueTaskStatus, QueueTaskPriority } from '../../../src/types.js';
import { getDB, saveDB } from '../../db.js';
import {
  validateBody,
  validateParams,
  enqueueTaskSchema,
  updateQueueTaskSchema,
  idParamSchema,
} from '../../validation.js';

const router = Router();

// 1. GET /api/publishing/queue - Retrieve all tasks and full audit history
router.get('/', (req: Request, res: Response) => {
  try {
    const queue = getQueue();
    const history = getQueueHistory();
    res.json({
      success: true,
      queue,
      history
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. GET /api/publishing/queue/:id - Retrieve a specific task by ID
router.get('/:id', validateParams(idParamSchema), (req: Request, res: Response) => {
  try {
    const task = getTaskById(req.params.id);
    if (!task) {
       res.status(404).json({ success: false, error: `Task with ID ${req.params.id} not found` });
       return;
    }
    const history = getQueueHistory().filter(h => h.taskId === req.params.id);
    res.json({
      success: true,
      task,
      history
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. POST /api/publishing/queue - Enqueue a new publishing task
// T7: validasi via zod (menggantikan cek manual di bawah).
router.post('/', validateBody(enqueueTaskSchema), (req: Request, res: Response) => {
  try {
    const { channelId, taskType, priority, createdBy, payload } = req.body;

    const newTask = enqueueTask({
      channelId,
      taskType: taskType || 'publish_video',
      priority,
      createdBy,
      payload
    });

    res.status(201).json({
      success: true,
      message: "Publishing task successfully enqueued",
      task: newTask
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. PUT /api/publishing/queue/:id - Update task parameters or transition status manually
// T7: validasi via zod (menggantikan cek manual status/priority).
router.put('/:id', validateParams(idParamSchema), validateBody(updateQueueTaskSchema), (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const task = getTaskById(id);
    if (!task) {
       res.status(404).json({ success: false, error: `Task with ID ${id} not found` });
       return;
    }

    const { status, priority, payload, lastError } = req.body;

    // Process updates
    const queue = getQueue();
    const idx = queue.findIndex(t => t.id === id);
    
    const oldStatus = task.status;
    let transitionDetails = `Task parameters manually updated.`;

    if (status && status !== oldStatus) {
      transitionDetails = `Status manually transitioned from ${oldStatus} to ${status}.`;
    }

    if (priority) task.priority = priority;
    if (payload) task.payload = { ...task.payload, ...payload };
    if (lastError !== undefined) task.lastError = lastError;

    queue[idx] = task;
    saveQueue(queue);

    if (status && status !== oldStatus) {
      updateTaskStatus(id, status as QueueTaskStatus, transitionDetails, lastError || null, 'operator');
    } else {
      const db = getDB() as any;
      if (!db.publishingQueueHistory) db.publishingQueueHistory = [];
      db.publishingQueueHistory.push({
        id: `qhist-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        taskId: id,
        timestamp: new Date().toISOString(),
        action: 'Queue Updated',
        operator: 'operator',
        details: transitionDetails
      });
      saveDB(db);
    }

    res.json({
      success: true,
      message: "Task successfully updated",
      task: getTaskById(id)
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 5. DELETE /api/publishing/queue/:id - Delete a task from the active queue
router.delete('/:id', validateParams(idParamSchema), (req: Request, res: Response) => {
  try {
    const success = deleteTask(req.params.id);
    if (!success) {
       res.status(404).json({ success: false, error: `Task with ID ${req.params.id} not found` });
       return;
    }
    res.json({
      success: true,
      message: `Task with ID ${req.params.id} successfully removed from queue`
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 6. POST /api/publishing/queue/:id/retry - Force-retry a failed or cancelled task
router.post('/:id/retry', validateParams(idParamSchema), (req: Request, res: Response) => {
  try {
    const task = retryTask(req.params.id, 'operator');
    if (!task) {
       res.status(404).json({ success: false, error: `Task with ID ${req.params.id} not found` });
       return;
    }
    res.json({
      success: true,
      message: "Task transitioned to RETRYING",
      task
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 7. POST /api/publishing/queue/:id/cancel - Force-cancel a running or pending task
router.post('/:id/cancel', validateParams(idParamSchema), (req: Request, res: Response) => {
  try {
    const task = cancelTask(req.params.id, 'operator');
    if (!task) {
       res.status(404).json({ success: false, error: `Task with ID ${req.params.id} not found` });
       return;
    }
    res.json({
      success: true,
      message: "Task transitioned to CANCELLED",
      task
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 8. POST /api/publishing/queue/:id/execute - Minta eksekusi task oleh worker background.
// K3: endpoint ini SEBELUMNYA memalsukan sukses — setelah 1,5 detik ia
// mengarang video (vid-<timestamp>) dan menandai task SUCCESS sambil
// mengklaim "posted to YouTube catalog", padahal tidak ada upload apa pun.
// Sekarang endpoint hanya memasukkan task ke antrean worker background
// (render FFmpeg + upload nyata via Publisher Engine); status akhir
// ditentukan oleh hasil pipeline yang sebenarnya.
router.post('/:id/execute', validateParams(idParamSchema), async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const task = getTaskById(id);
    if (!task) {
       res.status(404).json({ success: false, error: `Task with ID ${id} not found` });
       return;
    }

    if (task.status === 'SUCCESS' || task.status === 'CANCELLED') {
       res.status(400).json({ success: false, error: `Task is already in terminal state: ${task.status}` });
       return;
    }

    if (task.status === 'RUNNING') {
       res.status(400).json({ success: false, error: `Task is already RUNNING in the background worker` });
       return;
    }

    // K3: serahkan ke worker background — worker mengambil task PENDING dan
    // menjalankan pipeline render + upload nyata. Tidak ada video yang dibuat
    // di sini; videoId hanya terisi bila upload benar-benar berhasil.
    updateTaskStatus(
      id,
      'PENDING',
      `Eksekusi manual diminta operator: task dimasukkan ke antrean worker background (render + upload nyata via Publishing Autopilot).`,
      null,
      'operator'
    );

    res.json({
      success: true,
      message: "Task dimasukkan ke antrean worker background. Worker akan menjalankan render + upload nyata; pantau status task di antrean (PENDING → RUNNING → SUCCESS/FAILED).",
      task: getTaskById(id)
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
