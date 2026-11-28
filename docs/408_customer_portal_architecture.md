# 408 — Enterprise Customer Portal Architecture

## Executive Summary
The Enterprise Customer Portal (Sprint C9.3) delivers complete self-service governance capabilities for customer organizations, tenants, members, and channels without requiring platform administrator intervention.

## Architectural Layers
1. **Domain Layer**: Customer profiles, organization settings, workspace definitions, channel mappings, RBAC roles, invitations, and support tickets.
2. **Engine Layer**: `CustomerEngine`, `ProfileEngine`, `OrganizationProfileEngine`, `WorkspaceManager`, `ChannelManager`, `MemberManager`, `InvitationEngine`, `NotificationCenter`, `ActivityHistoryEngine`, `SupportEngine`, and `SettingsEngine`.
3. **Runtime Layer**: `CustomerRuntime` background daemon for invitation expiry and automated maintenance.
4. **API Layer**: `/api/customer/*` Express endpoints returning standardized `{ success, data, error }` JSON.
5. **Presentation Layer**: `CustomerPortalDashboard.tsx` tabbed dashboard integrated with the AI CEO Cockpit.

## Component Map
- `/server/modules/customer-portal/portal-db.ts`: In-memory database singleton and seed data.
- `/server/modules/customer-portal/customer-engine.ts`: Master orchestrator.
- `/server/modules/customer-portal/customer-health.ts`: Real-time health diagnostic engine.
- `/server/modules/customer-portal/customer-runtime.ts`: Background runtime daemon.
- `/server/modules/customer-portal/customer-routes.ts`: Standardized REST routes.
