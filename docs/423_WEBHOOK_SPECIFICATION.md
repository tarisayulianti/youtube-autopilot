# 423 — Master Enterprise Webhook Specification

## Supported Event Catalog

| Event Name | Category | Trigger Condition |
|---|---|---|
| `publishing.completed` | Content Publishing | Triggered when YouTube/Social video publishing completes |
| `rendering.completed` | Media Processing | Triggered when video render pipeline finishes |
| `subscription.updated` | Billing | Triggered on subscription upgrade, downgrade, or cancellation |
| `invoice.paid` | Billing | Triggered when enterprise invoice payment clears |
| `quota.changed` | Resource Management | Triggered when operator modifies tenant resource limits |
| `workspace.created` | Customer Portal | Triggered when new customer workspace is provisioned |
| `channel.connected` | Customer Portal | Triggered when OAuth channel connection completes |
| `experiment.finished` | Analytics | Triggered when A/B thumbnail experiment concludes |
| `research.finished` | Company Brain | Triggered when deep research agent completes topic synthesis |
| `company_brain.decision` | Executive Intelligence | Triggered when Company Brain outputs strategic decision |

## Webhook Payload Schema
```json
{
  "event": "publishing.completed",
  "timestamp": "2026-08-01T04:55:00.000Z",
  "data": {
    "videoId": "vid-12345",
    "channelId": "chan-001",
    "status": "published",
    "url": "https://youtube.com/watch?v=12345"
  }
}
```

## Delivery & Security Rules
- All requests include HMAC signature header `X-CEO-Signature: sha256=...` generated using the webhook secret.
- Automatic retries on HTTP 5xx responses with exponential backoff.
