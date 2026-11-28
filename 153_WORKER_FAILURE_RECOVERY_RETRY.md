# Worker Fault Tolerance and Exponential Backoff

## 1. Resilience Philosophy
The background worker is designed for high reliability and 100% fault-tolerance. Code exceptions, external timeouts, or simulated failures never crash the polling loop. Instead, the engine implements a graceful retry policy using incremental attempts and backoff periods.

---

## 2. Exponential Backoff Policy
When a task fails during execution, the worker assesses the current `attempts` count of the task against the maximum threshold of **3 attempts**:

* **Attempt #1**: If execution fails, scheduled backoff is **5 seconds**. Task transitions to `RETRYING`.
* **Attempt #2**: If execution fails, scheduled backoff is **10 seconds**. Task transitions to `RETRYING`.
* **Attempt #3**: If execution fails, the task has exhausted all retries. Task transitions to terminal state `FAILED`. No further backoff is scheduled.

---

## 3. Backoff Eligibility Calculation
To avoid checking and retrying tasks continuously, the worker checks backoff eligibility inside its polling loop:
```typescript
const lastUpdate = new Date(task.updatedAt).getTime();
const backoff = getBackoffTime(task.attempts);
const isEligible = (Date.now() - lastUpdate) >= backoff;
```
If `isEligible` is false, the worker skips the task, leaving it in `RETRYING` until the timer expires.

---

## 4. Audit Trace Log Structure
Every failure or retry writes immutable audit logs:
* On transition to `RETRYING`:
  * Action: `Retry Scheduled`
  * Details: `Task Failed: Attempt #1 failed. Rescheduling for retry in 5 seconds. Error: <error_message>`
* On transition to `FAILED`:
  * Action: `Task Failed`
  * Details: `Task Failed: Executions exhausted after 3 attempts. Aborting queue. Error: <error_message>`
