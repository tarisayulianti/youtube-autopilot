# 409 — Enterprise Customer Portal Database Schema

## Overview
The Customer Portal schema models self-service organization profiles, workspaces, multi-channel connections, members, RBAC roles, invitations, notifications, and support tickets.

## Primary Models
### CustomerProfile
- `id`: string
- `email`: string
- `fullName`: string
- `role`: string
- `apiTokens`: ApiToken[]

### CustomerOrganizationProfile
- `id`: string
- `organizationId`: string
- `companyName`: string
- `brandName`: string
- `region`: string
- `aiDefaults`: object
- `publishingDefaults`: object
- `securityDefaults`: object

### PortalWorkspace
- `id`: string
- `workspaceId`: string
- `organizationId`: string
- `name`: string
- `status`: 'active' | 'archived'

### PortalChannel
- `id`: string
- `workspaceId`: string
- `name`: string
- `platform`: 'youtube' | 'tiktok' | 'instagram' | 'x' | 'linkedin' | 'facebook'
- `status`: 'connected' | 'disconnected' | 'archived'

### PortalMember
- `id`: string
- `organizationId`: string
- `email`: string
- `role`: 'owner' | 'admin' | 'member' | 'viewer'
- `status`: 'active' | 'suspended'

### PortalInvitation
- `id`: string
- `email`: string
- `token`: string
- `status`: 'pending' | 'accepted' | 'expired' | 'cancelled'
