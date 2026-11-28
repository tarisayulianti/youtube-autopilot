# 411 — Enterprise Customer Portal API Reference

## Standard Envelope
All endpoints return JSON:
```json
{
  "success": true,
  "data": { ... },
  "error": null
}
```

## Endpoints
- `GET /api/customer`: Master overview of organization, workspaces, channels, members, notifications, and support tickets.
- `GET /api/customer/profile`: Customer user profile and API tokens.
- `PUT /api/customer/profile`: Update user profile attributes.
- `POST /api/customer/profile/tokens`: Create new API token.
- `DELETE /api/customer/profile/tokens/:tokenId`: Revoke API token.
- `GET /api/customer/workspaces`: List organization workspaces.
- `POST /api/customer/workspaces`: Provision new workspace.
- `POST /api/customer/workspaces/:wsId/archive`: Archive workspace.
- `GET /api/customer/channels`: List connected publishing channels.
- `POST /api/customer/channels`: Connect new social channel.
- `POST /api/customer/channels/:id/disconnect`: Disconnect channel.
- `GET /api/customer/members`: List organization members.
- `POST /api/customer/members`: Add new member.
- `POST /api/customer/members/:id/suspend`: Suspend member.
- `POST /api/customer/members/:id/transfer-ownership`: Transfer organization ownership.
- `GET /api/customer/invitations`: List pending/accepted invitations.
- `POST /api/customer/invitations`: Create member invitation.
- `POST /api/customer/invitations/:id/resend`: Resend invitation.
- `POST /api/customer/invitations/:id/revoke`: Revoke invitation.
- `GET /api/customer/notifications`: List customer notifications.
- `POST /api/customer/notifications/:id/read`: Mark notification as read.
- `GET /api/customer/settings`: Get organization settings.
- `PUT /api/customer/settings`: Update organization security and AI settings.
- `GET /api/customer/support`: List support tickets.
- `POST /api/customer/support`: Submit technical support ticket.
- `GET /api/customer/health`: Module health diagnostic report.
