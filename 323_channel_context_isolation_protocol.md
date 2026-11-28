# 323 Channel Context Isolation Protocol

## Context Resolution Protocol
The Channel Context Resolver (`/server/modules/channels/channel-context.ts`) intercepts inbound requests and binds an immutable `ChannelContext` to `req.channelContext`.

### Resolution Sequence
1. Inspect `X-Channel-ID` header, `channelId` query string parameter, or request body.
2. Verify existence in `channelDb`. Fall back to `chan-master-001` if omitted or invalid.
3. Attach `workspaceId`, `channelId`, `organizationId`, `language`, `region`, `timezone`, `profile`, `analyticsProfile`, and `publishingProfile` to execution context.
4. Enforce strict isolation: no AI engine or database query may bleed memory or analytics across distinct `channelId` boundaries.
