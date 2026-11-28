# 406 Billing Runtime Flow Specification

## Background Daemon Flow
1. **Daemon Startup:** `BillingRuntime.start()` initializes background interval.
2. **Trial Evaluation:** `TrialEngine.checkAndExpireTrials()` identifies expired trials and updates state.
3. **Renewal Processing:** `RenewalEngine.processUpcomingRenewals()` checks subscriptions within 2 days of period end, generates renewal invoices, and extends period.
4. **Quota Synchronization:** `QuotaSyncEngine.syncWorkspaceQuota()` recalculates allocated vs consumed limits across AI tokens, storage, worker hours, and updates workspace engines.
5. **Ledger Audit:** Append-only ledger logs every system action with timestamp and details.
