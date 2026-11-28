# 405 Billing API Reference

Standard JSON Response Schema:
```json
{
  "success": boolean,
  "data": object | array | null,
  "error": object | null
}
```

## REST API Summary
- `GET /api/billing` - Billing platform overview
- `GET /api/billing/health` - Billing system health status
- `GET /api/subscriptions` - List subscriptions
- `GET /api/subscriptions/:id` - Get subscription by ID
- `POST /api/subscriptions` - Create subscription
- `POST /api/subscriptions/:id/activate` - Activate subscription
- `POST /api/subscriptions/:id/suspend` - Suspend subscription
- `POST /api/subscriptions/:id/resume` - Resume subscription
- `POST /api/subscriptions/:id/cancel` - Cancel subscription
- `POST /api/subscriptions/:id/seats` - Assign seat
- `GET /api/plans` - List plans
- `POST /api/plans` - Create custom plan
- `GET /api/licenses` - List licenses
- `POST /api/licenses` - Issue license
- `POST /api/licenses/validate` - Validate license key
- `GET /api/invoices` - List invoices
- `POST /api/invoices` - Generate invoice
- `GET /api/payments` - List payment transactions
- `POST /api/payments` - Record payment
- `GET /api/billing/usage` - Get usage meter data
- `POST /api/billing/usage/record` - Record usage metrics
- `GET /api/billing/quota` - Get synchronized quota ledger
