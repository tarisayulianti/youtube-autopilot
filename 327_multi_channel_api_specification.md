# 327 Multi Channel API Specification

## Endpoints
- `GET /api/channels`: List all channels in workspace
- `POST /api/channels`: Connect new channel
- `GET /api/channels/:id`: Get channel details
- `PUT /api/channels/:id`: Update channel details
- `DELETE /api/channels/:id`: Archive channel
- `POST /api/channels/:id/archive`: Archive channel
- `POST /api/channels/:id/restore`: Restore archived channel
- `POST /api/channels/:id/connect`: Connect channel
- `POST /api/channels/:id/disconnect`: Disconnect channel
- `POST /api/channels/:id/clone`: Clone channel settings
- `GET /api/channels/:id/export`: Export channel spec JSON
- `POST /api/channels/import`: Import channel spec JSON
- `GET /api/channels/:id/profile`: Get channel profile
- `PUT /api/channels/:id/profile`: Update channel profile
- `GET /api/channels/:id/analytics`: Get analytics profile
- `PUT /api/channels/:id/analytics`: Update analytics profile
- `GET /api/channels/:id/publishing`: Get publishing profile
- `PUT /api/channels/:id/publishing`: Update publishing profile
- `GET /api/channels/health`: Global channel health audit
- `GET /api/channels/:id/health`: Channel-specific health audit
- `POST /api/channels/migration/run`: Trigger zero-downtime primary channel migration
