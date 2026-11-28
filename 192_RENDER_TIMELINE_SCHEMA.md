# RENDER ENGINE TIMELINE SCHEMA

This document details the database representations and unified timeline schemas.

## 1. Timeline Structure
The unified timeline comprises visual, audio, text, and transition tracks:

```typescript
export interface UnifiedTimeline {
  duration: number; // Video length in seconds
  tracks: Array<{
    trackId: string;
    trackType: 'VISUAL' | 'AUDIO' | 'TEXT' | 'EFFECT';
    items: Array<{
      id: string;
      name: string;
      startTime: number; // seconds
      endTime: number;   // seconds
      volume?: number;   // sound tracks only
      opacity?: number;  // visuals only
      position?: { x: number; y: number; z: number };
      scale?: number;
      properties?: Record<string, any>;
    }>;
  }>;
  scenes: Array<{
    sceneId: string;
    startTime: number;
    endTime: number;
    backgroundStyle: string;
    visualElements: string[];
  }>;
}
```

## 2. Sample Render Manifest Payload
```json
{
  "manifestId": "manifest-1719500000-888",
  "schemaRelease": "V2.0.0-PROD",
  "videoSpecs": {
    "resolution": "1280x720",
    "fps": 30,
    "codec": "H.264 / AVC High Profile"
  },
  "layers": [
    {
      "id": "layer-manifest-thumbnail",
      "type": "GRAPHIC_OVERLAY",
      "name": "Thumbnail base vector grid",
      "timeline": { "start": 0, "end": 15 },
      "source": "data:image/svg+xml;utf8,...",
      "renderParams": { "opacity": 1.0, "scale": 1.0 }
    }
  ]
}
```
