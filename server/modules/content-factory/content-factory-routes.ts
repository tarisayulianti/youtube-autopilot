import { Router, Request, Response } from 'express';
import { 
  getContentFactoryJobs, 
  getContentFactoryJobById, 
  createContentFactoryJob, 
  updateContentFactoryJob, 
  addJobHistory,
  saveContentFactoryJobs
} from './factory-db.js';
import { executeContentFactoryPipeline } from './content-factory-engine.js';

const router = Router();

// GET /api/content-factory/jobs - Retrieve list of all jobs
router.get('/jobs', (req: Request, res: Response) => {
  try {
    const jobs = getContentFactoryJobs();
    res.json({
      success: true,
      jobs: jobs.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Unable to retrieve content factory job listings.'
    });
  }
});

// POST /api/content-factory/generate - Create and execute new generation job
router.post('/generate', (req: Request, res: Response) => {
  try {
    const { topicHint, targetKeywords, channelId, strategy } = req.body;
    
    if (!channelId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required channelId parameter.'
      });
    }

    // Create persistent job
    const newJob = createContentFactoryJob({
      topicHint,
      targetKeywords,
      channelId,
      strategy
    });

    // Trigger asynchronously
    executeContentFactoryPipeline(newJob.id).catch(err => {
      console.error(`[Background Pipeline Error] for job ${newJob.id}`, err);
    });

    res.json({
      success: true,
      job: newJob
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to dispatch AI content generation workflow.'
    });
  }
});

// GET /api/content-factory/job/:id - Get detailed metrics and results for single job
router.get('/job/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const job = getContentFactoryJobById(id);
    if (!job) {
      return res.status(404).json({
        success: false,
        error: `Content Factory Job with ID "${id}" was not found.`
      });
    }

    res.json({
      success: true,
      job
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Error occurred retrieving job profile.'
    });
  }
});

// POST /api/content-factory/job/:id/retry - Retry failed or stalled generation job
router.post('/job/:id/retry', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const job = getContentFactoryJobById(id);
    if (!job) {
      return res.status(404).json({
        success: false,
        error: `Content Factory Job with ID "${id}" was not found.`
      });
    }

    // Reset status and start
    updateContentFactoryJob(id, {
      status: 'PENDING',
      error: null,
      currentStage: 'PENDING'
    });
    addJobHistory(id, 'RETRY', 'PENDING', 'Job restarted by operator console.');

    executeContentFactoryPipeline(id).catch(err => {
      console.error(`[Background Retry Error] for job ${id}`, err);
    });

    res.json({
      success: true,
      message: 'Job successfully enqueued for reprocessing.',
      job: getContentFactoryJobById(id)
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Error executing retry pipeline.'
    });
  }
});

// POST /api/content-factory/job/:id/cancel - Cancel active job
router.post('/job/:id/cancel', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const job = getContentFactoryJobById(id);
    if (!job) {
      return res.status(404).json({
        success: false,
        error: `Content Factory Job with ID "${id}" was not found.`
      });
    }

    if (job.status === 'RUNNING' || job.status === 'PENDING') {
      updateContentFactoryJob(id, {
        status: 'FAILED',
        error: 'Execution cancelled by manual override.'
      });
      addJobHistory(id, job.currentStage, 'FAILED', 'Pipeline aborted by manual override.');
    }

    res.json({
      success: true,
      message: 'Job execution terminated.',
      job: getContentFactoryJobById(id)
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Error cancelling generation job.'
    });
  }
});

// DELETE /api/content-factory/job/:id - Delete a content factory job from logs
router.delete('/job/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const jobs = getContentFactoryJobs();
    const index = jobs.findIndex(j => j.id === id);
    
    if (index < 0) {
      return res.status(404).json({
        success: false,
        error: `Content Factory Job with ID "${id}" was not found.`
      });
    }

    jobs.splice(index, 1);
    saveContentFactoryJobs(jobs);

    res.json({
      success: true,
      message: 'Job deleted successfully.'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Error deleting job from records.'
    });
  }
});

// GET /api/content-factory/status - Aggregate telemetry dashboard overview metrics
router.get('/status', (req: Request, res: Response) => {
  try {
    const jobs = getContentFactoryJobs();
    const totalJobs = jobs.length;
    const pendingJobs = jobs.filter(j => j.status === 'PENDING').length;
    const runningJobs = jobs.filter(j => j.status === 'RUNNING').length;
    const successJobs = jobs.filter(j => j.status === 'SUCCESS').length;
    const failedJobs = jobs.filter(j => j.status === 'FAILED').length;

    res.json({
      success: true,
      metrics: {
        totalJobs,
        pendingJobs,
        runningJobs,
        successJobs,
        failedJobs,
        activeWorkflow: runningJobs > 0
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Unable to load aggregate telemetry diagnostics.'
    });
  }
});

export default router;
