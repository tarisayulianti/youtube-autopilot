# 412 — Enterprise Customer Portal Integration Guide

## Integration Strategy
The Enterprise Customer Portal integrates zero-coupling facades with existing SaaS Core (`/server/modules/saas/`) and Billing (`/server/modules/billing/`) modules.

## Key Touchpoints
1. **SaaS Core Integration**: Links organization and workspace IDs with multi-tenant isolation.
2. **Billing Integration**: Reads active subscription tier, license entitlements, quotas, and usage metrics for presentation in the Customer Portal UI.
3. **Company Brain Integration**: Contextual defaults for AI model preferences and brand defaults.
