# 335 Notification Model Specification

## Notification Engine (`/server/modules/collaboration/notification-engine.ts`)

### Notification Types
- `APPROVAL_REQUEST`: Alert sent to designated approver when a signoff is requested.
- `PUBLISHING_COMPLETED`: Notification dispatched when a video is published to YouTube.
- `RENDER_COMPLETED`: Notification dispatched when hardware rendering finishes.
- `INCIDENT`: Critical operational incident or API quota error alert.
- `MAINTENANCE`: System maintenance window notification.
- `SECURITY_ALERT`: Compliance or security anomaly alert.
- `BUSINESS_ALERT`: Revenue or RPM milestone alert.
- `EXECUTIVE_ALERT`: AI CEO strategic decision or override alert.

### Notification Lifecycle States
`UNREAD` → `READ` → `ARCHIVED`
