# MEDIA ASSET REGISTRY STORAGE SCHEMA

This document details the persistent storage schema for generated media assets inside the consolidated application database (`app_db.json`).

## 1. Unified Media Registry Structure
All media assets are tracked under the `mediaAssets` root-level collection in the database state:

```typescript
export interface MediaAsset {
  assetId: string;                              // Format: mthumb-*, mvoice-*, msub-*
  assetType: 'THUMBNAIL' | 'VOICE' | 'SUBTITLE'; // Core type discriminant
  ownerJob: string;                             // Linked Content Factory Job ID
  generationTimestamp: string;                  // ISO Date-Time of compilation
  storagePath: string;                          // Data URI (SVG) or Audio URL
  provider: string;                             // Synthesis engine / API vendor name
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED'; // Build state
  generationTime: number;                       // Total compilation time in milliseconds
  metadata?: {                                  // Type-specific telemetry properties
    resolution?: string;                        // Video thumbnail resolution (e.g. "1280x720")
    duration?: number;                          // Audio duration in seconds
    voiceProfile?: string;                      // Name of selected voice voice profile
    language?: string;                          // Speech or timing track language (e.g. "en-US")
    cueCount?: number;                          // Subtitle timeline count
    title?: string;                             // Overlay video title
    topic?: string;                             // Extracted conceptual topic
    srtContent?: string;                        // Synchronized SubRip timing string
    vttContent?: string;                        // WebVTT formatted timing string
  };
}
```

## 2. Typical DB Payload Sample
```json
{
  "mediaAssets": [
    {
      "assetId": "mthumb-1719500000000-4321",
      "assetType": "THUMBNAIL",
      "ownerJob": "cfjob-1719500000000-8888",
      "generationTimestamp": "2026-07-29T12:00:00.000Z",
      "storagePath": "data:image/svg+xml;utf8,...",
      "provider": "Gemini Imagen 3",
      "status": "SUCCESS",
      "generationTime": 810,
      "metadata": {
        "resolution": "1280x720",
        "title": "Why I'm Moving All Databases to Serverless",
        "topic": "Serverless Database Deployments"
      }
    }
  ]
}
```
