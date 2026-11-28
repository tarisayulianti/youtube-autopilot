import { Router } from 'express';
import { 
  getMediaAssets, 
  getMediaAssetById, 
  deleteMediaAsset 
} from './asset-storage.js';
import { 
  generateMediaAssetsForJob, 
  generateCustomMediaAsset 
} from './asset-engine.js';

const router = Router();

/**
 * GET /api/media-assets
 * Retrieve the full array of registered media assets
 */
router.get(['/', '/assets'], (req, res) => {
  try {
    const assets = getMediaAssets();
    res.json({ success: true, assets });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/media-assets/status & /api/media-assets/health
 * Get aggregate media metrics and status summaries
 */
router.get(['/status', '/health'], (req, res) => {
  try {
    const assets = getMediaAssets();
    
    const thumbnailCount = assets.filter(a => a.assetType === 'THUMBNAIL').length;
    const voiceCount = assets.filter(a => a.assetType === 'VOICE').length;
    const subtitleCount = assets.filter(a => a.assetType === 'SUBTITLE').length;
    const totalGenerationTime = assets.reduce((sum, a) => sum + (a.generationTime || 0), 0);

    res.json({
      success: true,
      status: 'HEALTHY',
      metrics: {
        totalAssets: assets.length,
        thumbnailCount,
        voiceCount,
        subtitleCount,
        totalGenerationTime,
        activeQueueCount: 0,
        averageTimeMs: assets.length > 0 ? Math.round(totalGenerationTime / assets.length) : 0
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/media-assets/:id
 * Retrieve details for a single media asset
 */
router.get('/:id', (req, res) => {
  try {
    const asset = getMediaAssetById(req.params.id);
    if (!asset) {
      return res.status(404).json({ success: false, error: 'Asset not found' });
    }
    res.json({ success: true, asset });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/media-assets/generate
 * Trigger compilation of media assets. Can target either a Content Factory Job
 * or run on custom parameter payloads.
 */
router.post('/generate', async (req, res) => {
  try {
    const { jobId, assetType, prompt, title, content, provider, voiceProfile, language } = req.body;

    if (jobId) {
      // Compile full media suite for a finished Content Factory run
      const result = await generateMediaAssetsForJob(jobId);
      return res.json({ 
        success: true, 
        message: 'Pipeline media assets successfully generated for job.',
        result 
      });
    }

    if (assetType) {
      // Direct custom asset render trigger
      const asset = await generateCustomMediaAsset({
        assetType,
        prompt,
        title,
        content,
        provider,
        voiceProfile,
        language
      });
      return res.json({
        success: true,
        message: 'Custom media asset compiled and registered.',
        asset
      });
    }

    return res.status(400).json({ 
      success: false, 
      error: 'Invalid payload. Must provide either "jobId" or "assetType" parameter.' 
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * DELETE /api/media-assets/:id
 * Purge a registered asset record
 */
router.delete('/:id', (req, res) => {
  try {
    const deleted = deleteMediaAsset(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Asset not found or already deleted.' });
    }
    res.json({ success: true, message: 'Media asset deleted successfully.' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
