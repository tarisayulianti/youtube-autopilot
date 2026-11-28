# 325 Analytics and Publishing Profiles Specification

## Overview
Defines performance targets and YouTube publishing parameters per channel.

### Analytics Targets (`/server/modules/channels/analytics-profile.ts`)
- **CTR Target**: e.g., 7.5% - 10.0%
- **Retention Target**: e.g., 50.0% - 65.0%
- **RPM Goal**: e.g., $10.00 / 1k views
- **Monthly Revenue Goal**: e.g., $5,000 - $50,000
- **Audience Demographics**: Top Geos, Age Ranges, Gender Ratios

### Publishing Strategy (`/server/modules/channels/publishing-profile.ts`)
- **Upload Cadence**: DAILY, BI_WEEKLY, WEEKLY
- **Shorts vs Long-Form**: Percentage allocation (e.g. 50% Shorts / 50% Long-form)
- **Scheduling Rules**: UTC publishing windows, preferred days of week
- **Retry & Backoff Policies**: Exponential retry parameters for YouTube API uploads
