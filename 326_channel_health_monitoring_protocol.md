# 326 Channel Health Monitoring Protocol

## Overview
The Channel Health Engine (`/server/modules/channels/channel-health.ts`) provides continuous health auditing across 9 subsystems for each channel:

1. **Publishing**: Upload pipeline status & YouTube API quota availability
2. **Analytics**: CTR/Retention telemetry active
3. **OAuth**: Token validity & refresh state
4. **Render**: Hardware render engine readiness
5. **Decision**: Gemini 3.6 Flash model response state
6. **Learning**: Self-learning feedback loop operational
7. **Memory**: Vector namespace isolation
8. **Business**: Revenue & RPM tracking status
9. **Executive**: Zero-touch autonomous supervisor status

Overall Score (0-100%) determines status: HEALTHY (90-100%), DEGRADED (70-89%), or CRITICAL (<70%).
