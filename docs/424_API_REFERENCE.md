# 424 — Master Enterprise Public API Reference

All REST endpoints return standardized JSON:
```json
{
  "success": boolean,
  "data": object | array | null,
  "error": object | null
}
```

## Endpoint Matrix

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/platform` | Returns master developer portal overview aggregator |
| `GET` | `/api/platform/health` | Returns API platform health report |
| `GET` | `/api/platform/developers` | Lists developer accounts |
| `POST` | `/api/platform/developers` | Registers a new developer account |
| `GET` | `/api/platform/apps` | Lists developer applications |
| `POST` | `/api/platform/apps` | Creates a new developer application |
| `POST` | `/api/platform/apps/:id/archive` | Archives a developer application |
| `POST` | `/api/platform/keys` | Generates a scoped API key |
| `POST` | `/api/platform/keys/:id/rotate` | Rotates secret for an API key |
| `POST` | `/api/platform/keys/:id/suspend` | Suspends an API key |
| `POST` | `/api/platform/keys/:id/revoke` | Revokes an API key |
| `POST` | `/api/platform/webhooks` | Registers a webhook subscription |
| `POST` | `/api/platform/webhooks/:id/test` | Sends a test ping to a webhook endpoint |
| `POST` | `/api/platform/webhooks/:id/pause` | Pauses webhook dispatch |
| `POST` | `/api/platform/webhooks/:id/resume` | Resumes webhook dispatch |
| `GET` | `/api/platform/analytics` | Retrieves traffic analytics summary |
| `GET` | `/api/platform/sdk` | Retrieves multi-language SDK architecture specifications |
| `GET` | `/api/platform/docs` | Retrieves interactive API documentation matrix |
