# 322 Channel Database Schema

## Data Architecture
The Multi-Channel Database Layer (`/server/modules/channels/channel-db.ts`) maintains central ledgers for channel records, profiles, analytics targets, and publishing profiles.

### Core Tables / Collections
- **Channel Record**: `channelId`, `workspaceId`, `youtubeChannelId`, `title`, `handle`, `status`, `owner`, `timezone`, `locale`, `niche`, `language`, `region`, `createdAt`, `updatedAt`
- **Channel Profile Record**: `channelId`, `brandIdentity`, `contentStyle`, `aiProviderSelection`, `renderDefaults`
- **Analytics Profile Record**: `channelId`, `ctrTargetPct`, `retentionTargetPct`, `rpmTargetUsd`, `monthlyRevenueTargetUsd`, `subscriberTargetCount`, `uploadFrequencyPerWeek`, `publishingWindowUtc`, `audienceProfile`, `competitorProfile`
- **Publishing Profile Record**: `channelId`, `uploadCadence`, `defaultVisibility`, `shortsRatioPct`, `longFormRatioPct`, `abTestingEnabled`, `thumbnailStrategy`, `titleStrategy`, `hashtagStrategy`, `schedulingRules`, `retryPolicy`
