# 402 Subscription Model Specification

## Supported Subscription Lifecycle Operations
1. **Create:** Provision new subscription linked to plan and organization.
2. **Activate:** Mark subscription active and allocate seats.
3. **Suspend:** Freeze execution access due to non-payment or administrative lock.
4. **Resume:** Re-enable access upon payment or resolution.
5. **Cancel:** Set `cancelAtPeriodEnd` or execute immediate termination.
6. **Expire:** Transition subscription to expired state at period end.
7. **Renew:** Extend `currentPeriodEnd` by billing cycle duration.
8. **Upgrade:** Transition to higher tier plan with instant limits expansion.
9. **Downgrade:** Transition to lower tier plan.
10. **Pause:** Temporarily freeze subscription billing and usage.
11. **Transfer:** Transfer ownership of subscription between organizations.
12. **Clone:** Duplicate subscription parameters into another organization.

## Seat Management
- Maximum Seats vs Used Seats tracking.
- Dynamic user assignment and removal.
