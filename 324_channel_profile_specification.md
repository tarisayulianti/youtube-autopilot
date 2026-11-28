# 324 Channel Profile Specification

## Overview
Channel Profiles (`/server/modules/channels/channel-profile.ts`) configure visual identity, AI models, voice synthesizers, and render parameters independently per channel.

### Profile Components
- **Brand Identity**: Logo, banner, tagline, brand color palette.
- **Content Style**: Pacing (AGGRESSIVE, BALANCED, SLOW_RELAXED), Tone (ENTHUSIASTIC, PROFESSIONAL, DRAMATIC), Target Audience profile.
- **AI Model Selections**:
  - Text Generator (e.g. Gemini 3.6 Flash)
  - Image Generator (e.g. Imagen 3.1 Neural)
  - Voice Provider (e.g. ElevenLabs Neural TTS)
- **Render Defaults**: Resolution (1080p, 4K), FPS (30, 60), Video Codec (h264, hevc, av1).
