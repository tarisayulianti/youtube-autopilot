import { getDB, saveDB } from '../../db.js';

export interface MediaAsset {
  assetId: string;
  assetType: 'THUMBNAIL' | 'VOICE' | 'SUBTITLE';
  ownerJob: string; // cfjob ID
  generationTimestamp: string;
  storagePath: string;
  provider: string;
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';
  generationTime: number; // ms
  metadata?: {
    resolution?: string;
    duration?: number; // seconds
    voiceProfile?: string;
    language?: string;
    cueCount?: number;
    title?: string;
    topic?: string;
    srtContent?: string;
    vttContent?: string;
    [key: string]: any;
  };
}

/**
 * Retrieves the full list of generated media assets.
 */
export function getMediaAssets(): MediaAsset[] {
  const db = getDB() as any;
  if (!db.mediaAssets) {
    db.mediaAssets = [];
    saveDB(db);
  }
  return db.mediaAssets;
}

/**
 * Saves the media assets collection back to DB.
 */
export function saveMediaAssets(assets: MediaAsset[]): void {
  const db = getDB() as any;
  db.mediaAssets = assets;
  saveDB(db);
}

/**
 * Retrieves an individual asset record.
 */
export function getMediaAssetById(id: string): MediaAsset | undefined {
  return getMediaAssets().find(asset => asset.assetId === id);
}

/**
 * Registers a brand-new media asset.
 */
export function createMediaAsset(asset: Omit<MediaAsset, 'generationTimestamp'>): MediaAsset {
  const assets = getMediaAssets();
  const newAsset: MediaAsset = {
    ...asset,
    generationTimestamp: new Date().toISOString()
  };
  assets.push(newAsset);
  saveMediaAssets(assets);
  return newAsset;
}

/**
 * Updates properties of an existing media asset.
 */
export function updateMediaAsset(id: string, updates: Partial<MediaAsset>): MediaAsset | undefined {
  const assets = getMediaAssets();
  const index = assets.findIndex(a => a.assetId === id);
  if (index < 0) return undefined;
  
  assets[index] = {
    ...assets[index],
    ...updates
  };
  saveMediaAssets(assets);
  return assets[index];
}

/**
 * Purges a media asset record.
 */
export function deleteMediaAsset(id: string): boolean {
  const assets = getMediaAssets();
  const index = assets.findIndex(a => a.assetId === id);
  if (index < 0) return false;
  
  assets.splice(index, 1);
  saveMediaAssets(assets);
  return true;
}
