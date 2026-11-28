# 377 Research Runtime Flow Specification

The active background daemon operates continually on a 10-second ticker interval.

## Loop Action Sequence

```
         [Wake Ticker (10s)]
                  │
                  ▼
         [Is Queue Empty?]
         ┌────────┴────────┐
     (No)│            (Yes)│
         ▼                 ▼
[Process Task]    [Increment Sweep Count]
         │                 │
         │          (Count >= 3?)
         │        ┌────────┴────────┐
         │    (No)│            (Yes)│
         ▼        ▼                 ▼
  [Update DB]  [Idle]     [Trigger Random Discovery]
         │                          │
         ▼                          ▼
[Re-index Metrics]          [Queue Discovery Task]
```

1. **Active State**: If a task exists in the queue, it processes immediately, pulling the search term and executing crawlers.
2. **Idle State**: If the queue is clear, the system increments a sweep counter. Every 3 cycles (30 seconds), the scheduler auto-queues a preconfigured trend target (e.g. YouTube algorithm changes) to ensure the system is continuously capturing market updates.
